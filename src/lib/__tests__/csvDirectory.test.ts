import { describe, expect, it } from 'vitest';
import {
  buildPlacesFromParsedRows,
  mergeDynamicCategoriesFromPlaces,
  parseCsvTable,
  parseDirectoryCsv,
  resolveOrCreateCategoryFromMainName,
} from '../csvDirectory';
import {
  applyCategoryFilterSelection,
  deriveDefaultCategoryFilters,
  shouldShowCategoryFilterBar,
} from '../categoryFilters';
import { SEED_CATEGORIES } from '../../data/seedData';
import type { Place } from '../../types';

describe('Unified CSV Directory Parser & Dynamic Category Routing', () => {
  it('parses UTF-8 BOM, quoted commas, and multiline fields cleanly', () => {
    const csv =
      '\uFEFFاسم المحل / المكان,القسم الرئيسي,النوع / التخصص,العنوان التفصيلي,رقم التليفون,رابط جوجل ماب,مواعيد العمل,التقييم,رابط صورة المحل\n' +
      '"عيادة د. أحمد، للأطفال",عيادات وأطباء,أطفال وحديثي الولادة,"شارع بورسعيد،\nأمام المسجد الكبير",01012345678,"https://maps.google.com/?q=31.1012,30.3123",يومياً 5م - 10م,٤٫٨,https://example.com/pic.jpg\n';

    const { headers, rows } = parseCsvTable(csv);
    expect(headers).toHaveLength(9);
    expect(rows).toHaveLength(1);
    expect(rows[0][0]).toBe('عيادة د. أحمد، للأطفال');
    expect(rows[0][3]).toContain('شارع بورسعيد');

    const parsed = parseDirectoryCsv(csv, SEED_CATEGORIES);
    expect(parsed.detectedUnifiedSchema).toBe(true);
    expect(parsed.validRows).toHaveLength(1);
    const row = parsed.validRows[0];
    expect(row.category.slug).toBe('medical');
    expect(row.subCategory).toBe('أطفال وحديثي الولادة');
    expect(row.rating).toBe(4.8);
    expect(row.lat).toBeCloseTo(31.1012, 4);
    expect(row.lng).toBeCloseTo(30.3123, 4);
    expect(row.imageUrl).toBe('https://example.com/pic.jpg');
  });

  it('routes existing categories and auto-creates cards for missing categories without losing rows', () => {
    const csv = [
      'اسم المحل / المكان,القسم الرئيسي,النوع / التخصص,العنوان التفصيلي,رقم التليفون,رابط جوجل ماب,مواعيد العمل,التقييم,رابط صورة المحل',
      'مطعم البرنس,مطاعم وكافيهات,مشويات,شارع المحطة,01011112222,,يومياً 12ظ - 1ص,4.7,',
      'أزياء النخبة,ملابس وأزياء,ملابس رجالي,شارع الجمهورية,01122223333,,,,',
      'معرض الرواد للأثاث,المنزل والأثاث,أثاث مودرن,الطريق الزراعي,,,,,',
      'سنتر لمسة للجمال,تجميل وعطور,ميكب وعرائس,ميدان المحطة,01233334444,,,,',
      'مكتبة الأمل,مكتبات وهدايا,قرطاسية وهدايا,شارع بورسعيد,,,,,',
      'معمل الدقة,خدمات طبية ومعامل,تحاليل طبية,شارع المستشفى,01555556666,,,,',
      'نادي الأبطال,رياضة وجيم,جيم رجالي,بندر أبوحمص,,,,,',
      'قسم مستقبلي جديد,خدمات طاقة شمسية,ألواح شمسية,بندر أبوحمص,,,,,',
    ].join('\n');

    const parsed = parseDirectoryCsv(csv, SEED_CATEGORIES);
    expect(parsed.validRows).toHaveLength(8);
    expect(parsed.invalidRows).toHaveLength(0);

    // Existing categories routed directly (including alias ملابس وأزياء -> fashion)
    expect(parsed.validRows[0].category.slug).toBe('restaurants');
    expect(parsed.validRows[1].category.slug).toBe('fashion');

    // Newly discovered categories auto-created with valid ASCII slugs, icons, and colors
    const newSlugs = parsed.newCategories.map((c) => c.slug);
    expect(newSlugs).toContain('home-furniture');
    expect(newSlugs).toContain('beauty-perfumes');
    expect(newSlugs).toContain('bookstores-gifts');
    expect(newSlugs).toContain('medical-labs');
    expect(newSlugs).toContain('sports-gym');

    const futureCat = parsed.validRows[7].category;
    expect(futureCat.name).toBe('خدمات طاقة شمسية');
    expect(futureCat.slug).toMatch(/^[a-z0-9-]+$/);
    expect(futureCat.iconKey.length).toBeGreaterThan(0);
    expect(futureCat.active).toBe(true);
  });

  it('handles empty rating, working hours, phone, and image gracefully without dropping rows', () => {
    const csv = [
      'اسم المحل / المكان,القسم الرئيسي,النوع / التخصص,العنوان التفصيلي,رقم التليفون,رابط جوجل ماب,مواعيد العمل,التقييم,رابط صورة المحل',
      'صيدلية النور,صيدليات,صيدلية,شارع بورسعيد,,,,,',
    ].join('\n');

    const parsed = parseDirectoryCsv(csv, SEED_CATEGORIES);
    expect(parsed.validRows).toHaveLength(1);
    const places = buildPlacesFromParsedRows(parsed.validRows);
    expect(places).toHaveLength(1);
    expect(places[0].phone).toBe('');
    expect(places[0].rating).toBeUndefined();
    expect(places[0].hours).toBeUndefined();
    expect(places[0].imageUrl).toBeUndefined();
    expect(places[0].googleMapsUrl).toBeUndefined();
  });

  it('keeps عقارات وأراضي active even when CSV has 0 real-estate rows and synthesizes missing cards from places', () => {
    const csv = [
      'اسم المحل / المكان,القسم الرئيسي,النوع / التخصص,العنوان التفصيلي,رقم التليفون,رابط جوجل ماب,مواعيد العمل,التقييم,رابط صورة المحل',
      'معرض البيت العصري,المنزل والأثاث,أثاث مودرن,شارع المحطة,01012345678,,,,',
    ].join('\n');

    const parsed = parseDirectoryCsv(csv, SEED_CATEGORIES);
    const places = buildPlacesFromParsedRows(parsed.validRows);

    // Even if baseCategories lacks both real-estate and home-furniture, both appear dynamically
    const minimalBase = SEED_CATEGORIES.filter((c) => c.slug !== 'real-estate');
    const merged = mergeDynamicCategoriesFromPlaces(
      minimalBase,
      places,
      SEED_CATEGORIES.find((c) => c.slug === 'real-estate')
    );

    expect(merged.some((c) => c.slug === 'real-estate')).toBe(true);
    expect(merged.some((c) => c.slug === 'home-furniture')).toBe(true);
  });

  it('deduplicates Arabic sub-category filter pills with normalization (أ/إ/آ -> ا, ة -> ه, whitespace) and hides bar when <= 1 sub-category', () => {
    const makePlace = (id: string, subCategory?: string): Place => ({
      id,
      name: `مكان ${id}`,
      categoryId: 'cat-medical',
      categorySlug: 'medical',
      subCategory,
      specialty: subCategory,
      area: 'أبوحمص',
      address: 'شارع المحطة',
      phone: '',
    });

    // 1. Deduplication across أ/إ/آ, ة/ه, and extra spaces
    const medicalPlaces = [
      makePlace('1', '  أطفال  '),
      makePlace('2', 'اطفال'),
      makePlace('3', 'إطفال'),
      makePlace('4', 'باطنة'),
      makePlace('5', 'باطنه'),
      makePlace('6', 'أسنان'),
      makePlace('7', 'اسنان'),
    ];

    const filters = deriveDefaultCategoryFilters(medicalPlaces);
    expect(filters).toHaveLength(3);
    expect(shouldShowCategoryFilterBar(filters)).toBe(true);

    // Selecting the normalized أطفال pill returns ALL 3 spelling variants
    const pediatricsFilter = filters.find((f) => f.label.includes('طفال'));
    expect(pediatricsFilter).toBeDefined();
    const filtered = applyCategoryFilterSelection(
      medicalPlaces,
      pediatricsFilter!.id,
      filters,
      []
    );
    expect(filtered).toHaveLength(3);

    // 2. Category with only 1 unique sub-category (e.g., صيدليات) hides filter bar completely
    const pharmacyPlaces = [
      makePlace('p1', 'صيدلية'),
      makePlace('p2', 'صيدليه '),
      makePlace('p3', ' صيدلية'),
    ];
    const pharmacyFilters = deriveDefaultCategoryFilters(pharmacyPlaces);
    expect(pharmacyFilters).toHaveLength(1);
    expect(shouldShowCategoryFilterBar(pharmacyFilters)).toBe(false);

    // 3. Category with 0 sub-categories hides filter bar completely
    const bakeryPlaces = [makePlace('b1', undefined), makePlace('b2', '')];
    const bakeryFilters = deriveDefaultCategoryFilters(bakeryPlaces);
    expect(bakeryFilters).toHaveLength(0);
    expect(shouldShowCategoryFilterBar(bakeryFilters)).toBe(false);
  });

  it('matches normalized Arabic variations for main category names', () => {
    const res1 = resolveOrCreateCategoryFromMainName('  عيادات واطباء ', SEED_CATEGORIES);
    expect(res1.isNew).toBe(false);
    expect(res1.category.slug).toBe('medical');

    const res2 = resolveOrCreateCategoryFromMainName('صيانه واجهزه', SEED_CATEGORIES);
    expect(res2.isNew).toBe(false);
    expect(res2.category.slug).toBe('maintenance');
  });
});
