import { findZoneForText } from './abuhomsGeo';
import { normalizeArabic, normalizeArabicDigits } from './arabicSearch';
import { validateEgyptPhone } from './formatters';
import { COLOR_PRESETS } from './icons';
import type { Category, Place, TemplateType } from '../types';

export interface MainCategoryPreset {
  id: string;
  name: string;
  slug: string;
  iconKey: string;
  bgColor: string;
  iconColor: string;
  templateType: TemplateType;
  aliases: string[];
  description?: string;
}

/**
 * Canonical mapping for all known Abu Homs directory main categories (`القسم الرئيسي`).
 * Matching is performed using Arabic text normalization (`normalizeArabic`) so
 * hamza (`أ/إ/آ`), taa marbuta (`ة/ه`), and whitespace variations resolve reliably.
 */
export const MAIN_CATEGORY_PRESETS: MainCategoryPreset[] = [
  {
    id: 'cat-medical',
    name: 'عيادات وأطباء',
    slug: 'medical',
    iconKey: 'stethoscope',
    bgColor: '#e6f4ec',
    iconColor: '#0f5132',
    templateType: 'medical',
    aliases: ['عيادات وأطباء', 'أطباء وعيادات', 'العيادات والأطباء', 'عيادات', 'أطباء', 'طبي'],
    description: 'حجز الدور الطبي ومتابعة الطابور الحي لأطباء أبوحمص',
  },
  {
    id: 'cat-restaurants',
    name: 'مطاعم وكافيهات',
    slug: 'restaurants',
    iconKey: 'utensils',
    bgColor: '#ffedd5',
    iconColor: '#ea580c',
    templateType: 'restaurants',
    aliases: ['مطاعم وكافيهات', 'مطاعم', 'كافيهات ومطاعم', 'كافيهات'],
    description: 'تصفح المنيو واطلب أونلاين مع التوصيل السريع',
  },
  {
    id: 'cat-pharmacies',
    name: 'صيدليات',
    slug: 'pharmacies',
    iconKey: 'pill',
    bgColor: '#e0f2fe',
    iconColor: '#0284c7',
    templateType: 'general',
    aliases: ['صيدليات', 'الصيدليات', 'صيدلية'],
    description: 'صيدليات أبوحمص النوبتجية والتوصيل السريع للدواء',
  },
  {
    id: 'cat-heroes',
    name: 'المكافحون',
    slug: 'heroes',
    iconKey: 'hammer',
    bgColor: '#fef3c7',
    iconColor: '#b45309',
    templateType: 'heroes',
    aliases: ['المكافحون', 'مكافحون', 'حرفيون', 'صنايعية', 'حرف ومكافحين'],
    description: 'حرفيو وأصحاب المشروعات المنزلية بأبوحمص بدون عمولة',
  },
  {
    id: 'cat-real-estate',
    name: 'عقارات وأراضي',
    slug: 'real-estate',
    iconKey: 'building',
    bgColor: '#e0e7ff',
    iconColor: '#4338ca',
    templateType: 'real-estate',
    aliases: ['عقارات وأراضي', 'عقارات', 'أراضي وعقارات'],
    description: 'شقق ومحلات وأراضي للبيع والإيجار من مكاتب موثقة',
  },
  {
    id: 'cat-markets',
    name: 'سوبر ماركت',
    slug: 'supermarkets',
    iconKey: 'shopping-bag',
    bgColor: '#ecfccb',
    iconColor: '#4d7c0f',
    templateType: 'general',
    aliases: ['سوبر ماركت', 'سوبرماركت', 'بقالة وسوبر ماركت', 'بقالة', 'هايبر ماركت'],
    description: 'البقالة والمواد الغذائية والهايبر ماركت',
  },
  {
    id: 'cat-maintenance',
    name: 'صيانة وأجهزة',
    slug: 'maintenance',
    iconKey: 'wrench',
    bgColor: '#fee2e2',
    iconColor: '#dc2626',
    templateType: 'general',
    aliases: ['صيانة وأجهزة', 'صيانة', 'أجهزة وصيانة', 'صيانة أجهزة', 'إلكترونيات وصيانة'],
    description: 'صيانة التكييفات والغسالات والموبايلات والأجهزة المنزلية',
  },
  {
    id: 'cat-education',
    name: 'تعليم ودروس',
    slug: 'education',
    iconKey: 'graduation-cap',
    bgColor: '#f3e8ff',
    iconColor: '#7c3aed',
    templateType: 'general',
    aliases: ['تعليم ودروس', 'تعليم', 'دروس وتعليم', 'حضانات وتعليم', 'سناتر ودروس'],
    description: 'المراكز التعليمية والحضانات والكورسات',
  },
  {
    id: 'cat-bakery',
    name: 'مخابز وحلويات',
    slug: 'bakeries',
    iconKey: 'cake',
    bgColor: '#fce7f3',
    iconColor: '#db2777',
    templateType: 'general',
    aliases: ['مخابز وحلويات', 'مخابز', 'حلويات ومخابز', 'حلواني'],
    description: 'المخابز الأفرنجي والبلدي ومحلات الحلويات',
  },
  {
    id: 'cat-fashion',
    name: 'ملابس وأزياء',
    slug: 'fashion',
    iconKey: 'shirt',
    bgColor: '#e0e7ff',
    iconColor: '#4338ca',
    templateType: 'general',
    aliases: ['ملابس وأزياء', 'ملابس وأحذية', 'ملابس', 'أزياء وموضة'],
    description: 'محلات الملابس الرجالي والحريمي والأطفال والأحذية',
  },
  {
    id: 'cat-auto',
    name: 'سيارات ومواصلات',
    slug: 'automotive',
    iconKey: 'car',
    bgColor: '#f1f5f9',
    iconColor: '#334155',
    templateType: 'general',
    aliases: ['سيارات ومواصلات', 'سيارات وقطع غيار', 'سيارات', 'مواصلات وسيارات'],
    description: 'قطع الغيار ومراكز الخدمة والمغاسل والمواصلات',
  },
  {
    id: 'cat-medical-labs',
    name: 'خدمات طبية ومعامل',
    slug: 'medical-labs',
    iconKey: 'heart-pulse',
    bgColor: '#ccfbf1',
    iconColor: '#0d9488',
    templateType: 'general',
    aliases: ['خدمات طبية ومعامل', 'معامل وتحاليل', 'معامل أشعة وتحاليل', 'معامل طبية'],
    description: 'معامل التحاليل ومراكز الأشعة والبصريات والخدمات الطبية',
  },
  {
    id: 'cat-home-furniture',
    name: 'المنزل والأثاث',
    slug: 'home-furniture',
    iconKey: 'sofa',
    bgColor: '#fef3c7',
    iconColor: '#b45309',
    templateType: 'general',
    aliases: ['المنزل والأثاث', 'أثاث ومفروشات', 'مفروشات وأثاث', 'المنزل والديكور'],
    description: 'معارض الأثاث والمفروشات ومستلزمات المنزل والديكور',
  },
  {
    id: 'cat-beauty-perfumes',
    name: 'تجميل وعطور',
    slug: 'beauty-perfumes',
    iconKey: 'sparkles',
    bgColor: '#fce7f3',
    iconColor: '#db2777',
    templateType: 'general',
    aliases: ['تجميل وعطور', 'عطور وتجميل', 'صالونات تجميل', 'مستحضرات تجميل'],
    description: 'مراكز التجميل والعطور ومستحضرات العناية والكوافير',
  },
  {
    id: 'cat-bookstores-gifts',
    name: 'مكتبات وهدايا',
    slug: 'bookstores-gifts',
    iconKey: 'book-open',
    bgColor: '#f3e8ff',
    iconColor: '#7c3aed',
    templateType: 'general',
    aliases: ['مكتبات وهدايا', 'مكتبات وقرطاسية', 'هدايا ومكتبات', 'مكتبات'],
    description: 'المكتبات والقرطاسية والأدوات المدرسية والهدايا',
  },
  {
    id: 'cat-sports-gym',
    name: 'رياضة وجيم',
    slug: 'sports-gym',
    iconKey: 'dumbbell',
    bgColor: '#ccfbf1',
    iconColor: '#0d9488',
    templateType: 'general',
    aliases: ['رياضة وجيم', 'جيم ورياضة', 'نوادي وجيم', 'لياقة بدنية'],
    description: 'صالات الجيم واللياقة البدنية والأكاديميات الرياضية',
  },
  {
    id: 'cat-delivery',
    name: 'الدليفري',
    slug: 'delivery',
    iconKey: 'bike',
    bgColor: '#e6f4ec',
    iconColor: '#0f5132',
    templateType: 'general',
    aliases: [
      'الدليفري',
      'دليفري',
      'الدليفري الموحد',
      'دليفري وتوصيل',
      'توصيل',
      'التوصيل',
      'توصيل ومشاوير',
      'توصيل طلبات',
    ],
    description: 'دليل مناديب التوصيل والدليفري وشحن الطرود بمركز أبوحمص',
  },
  {
    id: 'cat-emergency',
    name: 'الطوارئ',
    slug: 'emergency',
    iconKey: 'shield-alert',
    bgColor: '#fee2e2',
    iconColor: '#dc2626',
    templateType: 'general',
    aliases: [
      'الطوارئ',
      'طوارئ',
      'الطواريء',
      'طواريء',
      'طوارئ وسند',
      'طوارئ 24 ساعة',
      'إسعاف وطوارئ',
      'خدمات الطوارئ',
    ],
    description: 'أطباء الطوارئ والتمريض المنزلي والإسعاف والخدمات العاجلة على مدار الساعة',
  },
  {
    id: 'cat-misc-services',
    name: 'خدمات وأنشطة متنوعة',
    slug: 'misc-services',
    iconKey: 'store',
    bgColor: '#f1f5f9',
    iconColor: '#334155',
    templateType: 'general',
    aliases: ['خدمات وأنشطة متنوعة', 'خدمات متنوعة', 'أنشطة متنوعة', 'خدمات عامة', 'أخرى'],
    description: 'الخدمات التجارية والأنشطة المتنوعة في مركز أبوحمص',
  },
];

const KEYWORD_ICON_RULES: Array<{ pattern: RegExp; iconKey: string }> = [
  { pattern: /عياد|اطبا|طبيب|دكتور/, iconKey: 'stethoscope' },
  { pattern: /معامل|تحاليل|اشعه|طبيه/, iconKey: 'heart-pulse' },
  { pattern: /صيدل/, iconKey: 'pill' },
  { pattern: /مطعم|مطاعم|اكل|مشويات|شاورما|بيتزا/, iconKey: 'utensils' },
  { pattern: /كافيه|قهوه|مشروبات/, iconKey: 'coffee' },
  { pattern: /مخبز|مخابز|حلويات|حلواني|كيك/, iconKey: 'cake' },
  { pattern: /سوبر|ماركت|بقاله|غذائي/, iconKey: 'shopping-bag' },
  { pattern: /اثاث|منزل|مفروشات|موبليا/, iconKey: 'sofa' },
  { pattern: /تجميل|عطور|كوافير|ميكب|عرائس/, iconKey: 'sparkles' },
  { pattern: /حلاق|صالون/, iconKey: 'scissors' },
  { pattern: /مكتب|مكتبات|قرطاسيه|كتب|هدايا/, iconKey: 'book-open' },
  { pattern: /رياض|جيم|نادي|لياقه/, iconKey: 'dumbbell' },
  { pattern: /ملابس|ازياء|احذيه|موضه/, iconKey: 'shirt' },
  { pattern: /سيار|مواصلات|ميكانيك|كاوتش/, iconKey: 'car' },
  { pattern: /صيان|اجهزه|تصليح|تكييف/, iconKey: 'wrench' },
  { pattern: /تعليم|دروس|حضانه|كورس|مدرس/, iconKey: 'graduation-cap' },
  { pattern: /عقار|اراضي|شقق|مقاول/, iconKey: 'building' },
  { pattern: /مكافح|حرف|نجار|سباك|صنايع/, iconKey: 'hammer' },
  { pattern: /موبايل|هاتف|الكترون|كمبيوتر|لابتوب/, iconKey: 'smartphone' },
  { pattern: /ذهب|مجوهرات|صاغه/, iconKey: 'gem' },
  { pattern: /زهور|ورد|مشاتل|زراع/, iconKey: 'flower' },
  { pattern: /بيطر|حيوان|اعلاف|دواجن/, iconKey: 'paw-print' },
  { pattern: /سياح|سفر|رحلات|طيران/, iconKey: 'plane' },
  { pattern: /تصوير|استوديو|كاميرا/, iconKey: 'camera' },
  { pattern: /بنك|صراف|محام|مكتب خدمات/, iconKey: 'landmark' },
  { pattern: /نظارات|بصريات|عيون/, iconKey: 'eye' },
  { pattern: /اسنان/, iconKey: 'smile' },
  { pattern: /اطفال|العاب/, iconKey: 'baby' },
  { pattern: /سمك|اسماك/, iconKey: 'fish' },
  { pattern: /كهرباء|اضاءه|اناره/, iconKey: 'zap' },
  { pattern: /دهان|ديكور|بويات/, iconKey: 'paintbrush' },
  { pattern: /دليفري|توصيل|مشاوير|طرود|شحن/, iconKey: 'bike' },
  { pattern: /طواري|اسعاف|نجده|تمريض منزلي/, iconKey: 'shield-alert' },
];

/** Deterministic 32-bit FNV-1a hash returning lowercase base-36 token */
export function stableHash(input: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(36);
}

/**
 * Generates a Firestore-safe ASCII slug (`^[a-z0-9-]+$`, 2..70 chars) for any category name.
 */
export function buildSafeCategorySlug(name: string): string {
  const norm = normalizeArabic(name);
  const preset = findCategoryPresetByName(name);
  if (preset) return preset.slug;

  const ascii = norm
    .replace(/[^a-z0-9\s-]/g, ' ')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');

  const hash = stableHash(norm || name);
  if (ascii.length >= 2) {
    return `${ascii.slice(0, 48)}-${hash.slice(0, 5)}`;
  }
  return `cat-${hash}`;
}

export function findCategoryPresetByName(rawName: string): MainCategoryPreset | undefined {
  const norm = normalizeArabic(rawName);
  if (!norm) return undefined;
  return MAIN_CATEGORY_PRESETS.find((preset) => {
    if (normalizeArabic(preset.name) === norm) return true;
    return preset.aliases.some((alias) => normalizeArabic(alias) === norm);
  });
}

export function findCategoryPresetBySlug(slug: string): MainCategoryPreset | undefined {
  const clean = slug.trim();
  if (!clean) return undefined;
  return MAIN_CATEGORY_PRESETS.find((preset) => preset.slug === clean);
}

/**
 * Matches a Place against a target category slug using `categorySlug`, `categoryId`,
 * or Arabic-normalized `mainCategoryName` (e.g. "دليفري"/"الدليفري" -> `delivery`,
 * "طوارئ"/"الطوارئ"/"الطواريء" -> `emergency`).
 */
export function matchesCategorySlugOrMainName(
  place: Pick<Place, 'categorySlug' | 'categoryId' | 'mainCategoryName'>,
  targetSlug: string,
  category?: Category
): boolean {
  const cleanTargetSlug = targetSlug.trim();
  if (!cleanTargetSlug) return false;
  if (place.categorySlug === cleanTargetSlug) return true;
  if (category && place.categoryId === category.id) return true;

  const rawMain = (place.mainCategoryName || '').trim();
  if (!rawMain) return false;

  const normMain = normalizeArabic(rawMain);
  if (category && normalizeArabic(category.name) === normMain) return true;

  const preset = findCategoryPresetByName(rawMain);
  if (preset && preset.slug === cleanTargetSlug) return true;

  return false;
}

export function inferDefaultCategoryStyle(name: string): {
  iconKey: string;
  bgColor: string;
  iconColor: string;
  templateType: TemplateType;
} {
  const preset = findCategoryPresetByName(name);
  if (preset) {
    return {
      iconKey: preset.iconKey,
      bgColor: preset.bgColor,
      iconColor: preset.iconColor,
      templateType: preset.templateType,
    };
  }

  const norm = normalizeArabic(name);
  const matchedIcon = KEYWORD_ICON_RULES.find((rule) => rule.pattern.test(norm))?.iconKey || 'store';
  const hashNum = parseInt(stableHash(norm || name), 36);
  const palette = COLOR_PRESETS[hashNum % COLOR_PRESETS.length] || COLOR_PRESETS[0];

  return {
    iconKey: matchedIcon,
    bgColor: palette.bg,
    iconColor: palette.icon,
    templateType: 'general',
  };
}

/**
 * Resolves a CSV `القسم الرئيسي` label to an existing Category, or synthesizes a new
 * active Category card with a clean icon, color, and URL-safe slug so no imported rows are lost.
 */
export function resolveOrCreateCategoryFromMainName(
  rawMainCategory: string,
  existingCategories: Category[],
  fallbackCategory?: Category
): { category: Category; isNew: boolean } {
  const cleaned = rawMainCategory.trim().replace(/\s+/g, ' ');
  const norm = normalizeArabic(cleaned);

  if (!norm) {
    if (fallbackCategory) return { category: fallbackCategory, isNew: false };
    const defaultPreset = MAIN_CATEGORY_PRESETS[MAIN_CATEGORY_PRESETS.length - 1];
    const existingMisc = existingCategories.find((c) => c.slug === defaultPreset.slug);
    if (existingMisc) return { category: existingMisc, isNew: false };
    return {
      category: buildCategoryFromPreset(defaultPreset, existingCategories.length + 1),
      isNew: true,
    };
  }

  // 1. Exact normalized match against existing category name or slug
  const exactExisting = existingCategories.find(
    (c) => normalizeArabic(c.name) === norm || normalizeArabic(c.slug) === norm
  );
  if (exactExisting) {
    return { category: exactExisting, isNew: false };
  }

  // 2. Match against known presets (and route to existing category with same slug ONLY when
  // the preset explicitly represents an alias of an existing hardcoded card, e.g.,
  // "ملابس وأزياء" -> existing "fashion", "سيارات ومواصلات" -> existing "automotive").
  const preset = findCategoryPresetByName(cleaned);
  if (preset) {
    const existingBySlug = existingCategories.find((c) => c.slug === preset.slug);
    if (existingBySlug) {
      return { category: existingBySlug, isNew: false };
    }
    return {
      category: buildCategoryFromPreset(preset, existingCategories.length + 1),
      isNew: true,
    };
  }

  // 3. Brand-new unknown category name -> generate deterministic card with smart icon & color
  const slug = buildSafeCategorySlug(cleaned);
  const existingByGeneratedSlug = existingCategories.find((c) => c.slug === slug);
  if (existingByGeneratedSlug) {
    return { category: existingByGeneratedSlug, isNew: false };
  }

  const style = inferDefaultCategoryStyle(cleaned);
  const maxOrder = existingCategories.reduce((max, c) => Math.max(max, c.order || 0), 0);
  const id = `cat-${slug}`.slice(0, 76);

  return {
    category: {
      id,
      name: cleaned.slice(0, 100),
      slug,
      iconKey: style.iconKey,
      bgColor: style.bgColor,
      iconColor: style.iconColor,
      templateType: style.templateType,
      order: maxOrder + 1,
      active: true,
      description: `دليل ${cleaned} في مركز ومدينة أبوحمص`,
    },
    isNew: true,
  };
}

function buildCategoryFromPreset(preset: MainCategoryPreset, order: number): Category {
  return {
    id: preset.id,
    name: preset.name,
    slug: preset.slug,
    iconKey: preset.iconKey,
    bgColor: preset.bgColor,
    iconColor: preset.iconColor,
    templateType: preset.templateType,
    order,
    active: true,
    description: preset.description,
  };
}

/**
 * Ensures every imported Place has a visible Category card in the home grid and that
 * `عقارات وأراضي` (`real-estate`) remains present even if it has 0 rows in the CSV.
 */
export function mergeDynamicCategoriesFromPlaces(
  baseCategories: Category[],
  places: Place[],
  seedRealEstateCategory?: Category
): Category[] {
  const safeBase = Array.isArray(baseCategories)
    ? baseCategories.filter((cat): cat is Category => Boolean(cat && typeof cat === 'object' && cat.slug))
    : [];
  const safePlaces = Array.isArray(places) ? places.filter(Boolean) : [];
  const result: Category[] = safeBase.map((cat) => ({
    ...cat,
    id: cat.id || `cat-${cat.slug}`,
    name: cat.name || cat.slug,
    slug: cat.slug,
    iconKey: cat.iconKey || 'store',
    bgColor: cat.bgColor || '#f1f5f9',
    iconColor: cat.iconColor || '#334155',
    templateType: cat.templateType || 'general',
    order: typeof cat.order === 'number' && Number.isFinite(cat.order) ? cat.order : 99,
    active: cat.active !== false,
  }));
  const bySlug = new Map<string, Category>();
  const byId = new Map<string, Category>();

  for (const cat of result) {
    bySlug.set(cat.slug, cat);
    byId.set(cat.id, cat);
  }

  // Always preserve `عقارات وأراضي` even when 0 CSV rows reference it
  if (!bySlug.has('real-estate')) {
    const realEstatePreset = MAIN_CATEGORY_PRESETS.find((p) => p.slug === 'real-estate');
    const fallbackRealEstate =
      seedRealEstateCategory ||
      (realEstatePreset ? buildCategoryFromPreset(realEstatePreset, 5) : undefined);
    if (fallbackRealEstate) {
      result.push(fallbackRealEstate);
      bySlug.set(fallbackRealEstate.slug, fallbackRealEstate);
      byId.set(fallbackRealEstate.id, fallbackRealEstate);
    }
  }

  // Synthesize missing category cards for any places whose categorySlug isn't in `result`
  for (const place of safePlaces) {
    const slug = (place.categorySlug || '').trim();
    if (!slug || bySlug.has(slug)) continue;

    const presetBySlug = MAIN_CATEGORY_PRESETS.find((p) => p.slug === slug);
    const label =
      (place.mainCategoryName || '').trim() ||
      presetBySlug?.name ||
      slug.replace(/-/g, ' ');

    const style = presetBySlug
      ? {
          iconKey: presetBySlug.iconKey,
          bgColor: presetBySlug.bgColor,
          iconColor: presetBySlug.iconColor,
          templateType: presetBySlug.templateType,
        }
      : inferDefaultCategoryStyle(label);

    const maxOrder = result.reduce((max, c) => Math.max(max, c.order || 0), 0);
    const synthesized: Category = {
      id: (place.categoryId && !byId.has(place.categoryId) ? place.categoryId : `cat-${slug}`).slice(0, 76),
      name: label.slice(0, 100),
      slug,
      iconKey: style.iconKey,
      bgColor: style.bgColor,
      iconColor: style.iconColor,
      templateType: style.templateType,
      order: maxOrder + 1,
      active: true,
      description: presetBySlug?.description || `دليل ${label} في مركز ومدينة أبوحمص`,
    };

    result.push(synthesized);
    bySlug.set(synthesized.slug, synthesized);
    byId.set(synthesized.id, synthesized);
  }

  return result.sort((a, b) => (a.order ?? 999) - (b.order ?? 999));
}

// ============================================================
// RFC-4180 CSV PARSER (UTF-8 BOM + QUOTED MULTILINE SUPPORT)
// ============================================================

export function parseCsvTable(rawText: string): { headers: string[]; rows: string[][] } {
  // Strip UTF-8 BOM if present
  const text = rawText.replace(/^\uFEFF/, '');
  const records: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];

    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          cell += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        cell += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(cell.trim());
      cell = '';
    } else if (ch === '\r') {
      if (text[i + 1] === '\n') i++;
      row.push(cell.trim());
      if (row.some((v) => v.length > 0)) {
        records.push(row);
      }
      row = [];
      cell = '';
    } else if (ch === '\n') {
      row.push(cell.trim());
      if (row.some((v) => v.length > 0)) {
        records.push(row);
      }
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }

  if (cell.length > 0 || row.length > 0) {
    row.push(cell.trim());
    if (row.some((v) => v.length > 0)) {
      records.push(row);
    }
  }

  if (records.length === 0) {
    return { headers: [], rows: [] };
  }

  return {
    headers: records[0],
    rows: records.slice(1),
  };
}

// ============================================================
// COLUMN DETECTION & VALUE PARSERS
// ============================================================

export type DirectoryCsvField =
  | 'name'
  | 'mainCategory'
  | 'subCategory'
  | 'address'
  | 'area'
  | 'phone'
  | 'whatsapp'
  | 'googleMapsUrl'
  | 'hours'
  | 'rating'
  | 'imageUrl'
  | 'description'
  | 'consultationFee';

const HEADER_ALIASES: Record<DirectoryCsvField, string[]> = {
  name: [
    'اسم المحل / المكان',
    'اسم المحل/المكان',
    'اسم المحل',
    'اسم المكان',
    'الاسم',
    'الاسم الكامل',
    'اسم النشاط',
    'name',
    'place_name',
    'title',
  ],
  mainCategory: [
    'القسم الرئيسي',
    'القسم',
    'التصنيف الرئيسي',
    'الفئة الرئيسية',
    'main_category',
    'category',
  ],
  subCategory: [
    'النوع / التخصص',
    'النوع/التخصص',
    'التخصص / النوع',
    'النوع',
    'التخصص',
    'التصنيف الفرعي',
    'القسم الفرعي',
    'sub_category',
    'subcategory',
    'specialty',
    'type',
  ],
  address: [
    'العنوان التفصيلي',
    'العنوان',
    'العنوان بالتفصيل',
    'address',
    'detailed_address',
  ],
  area: ['المنطقة', 'القرية', 'الحي', 'area', 'zone'],
  phone: [
    'رقم التليفون',
    'التليفون',
    'رقم الهاتف',
    'الهاتف',
    'الموبايل',
    'رقم الموبايل',
    'phone',
    'tel',
    'telephone',
  ],
  whatsapp: ['واتساب', 'رقم الواتساب', 'whatsapp'],
  googleMapsUrl: [
    'رابط جوجل ماب',
    'جوجل ماب',
    'رابط الخريطة',
    'الموقع على الخريطة',
    'google_maps_url',
    'google_maps',
    'maps_url',
    'map_url',
    'location_url',
  ],
  hours: [
    'مواعيد العمل',
    'المواعيد',
    'ساعات العمل',
    'working_hours',
    'hours',
  ],
  rating: ['التقييم', 'تقييم', 'rating', 'stars'],
  imageUrl: [
    'رابط صورة المحل',
    'رابط الصورة',
    'صورة المحل',
    'الصورة',
    'image_url',
    'image',
    'photo_url',
    'photo',
  ],
  description: ['الوصف', 'نبذة', 'ملاحظات', 'description', 'notes'],
  consultationFee: ['الكشف', 'سعر الكشف', 'رسوم الكشف', 'consultation_fee', 'fee'],
};

function cleanEmptyPlaceholder(val: string | undefined): string {
  const trimmed = (val || '').trim();
  if (!trimmed) return '';
  const norm = normalizeArabic(trimmed);
  if (
    norm === '-' ||
    norm === '—' ||
    norm === '–' ||
    norm === 'n/a' ||
    norm === 'na' ||
    norm === 'null' ||
    norm === 'none' ||
    norm === 'غير متوفر' ||
    norm === 'غير محدد' ||
    norm === 'لا يوجد'
  ) {
    return '';
  }
  return trimmed;
}

export function detectColumnMap(headers: string[]): Partial<Record<DirectoryCsvField, number>> | null {
  const map: Partial<Record<DirectoryCsvField, number>> = {};
  let matches = 0;

  headers.forEach((rawHeader, idx) => {
    const normHeader = normalizeArabic(rawHeader).replace(/\s*\/\s*/g, '/');
    for (const [field, aliases] of Object.entries(HEADER_ALIASES) as Array<
      [DirectoryCsvField, string[]]
    >) {
      if (map[field] !== undefined) continue;
      const matched = aliases.some((alias) => {
        const normAlias = normalizeArabic(alias).replace(/\s*\/\s*/g, '/');
        return normHeader === normAlias;
      });
      if (matched) {
        map[field] = idx;
        matches++;
        break;
      }
    }
  });

  return matches >= 2 ? map : null;
}

export function sanitizeExternalUrl(raw: string | undefined, maxLen = 1180): string | undefined {
  const cleaned = cleanEmptyPlaceholder(raw);
  if (!cleaned) return undefined;
  if (!/^https?:\/\//i.test(cleaned)) return undefined;
  return cleaned.length > maxLen ? cleaned.slice(0, maxLen) : cleaned;
}

export function extractCoordsFromGoogleMapsUrl(
  url: string | undefined
): { lat: number; lng: number } | undefined {
  if (!url) return undefined;
  const patterns = [
    /@(-?\d{1,2}\.\d+),(-?\d{1,3}\.\d+)/,
    /!3d(-?\d{1,2}\.\d+)!4d(-?\d{1,3}\.\d+)/,
    /[?&](?:q|ll|query)=(-?\d{1,2}\.\d+),(-?\d{1,3}\.\d+)/,
  ];
  for (const regex of patterns) {
    const m = url.match(regex);
    if (m) {
      const lat = Number(m[1]);
      const lng = Number(m[2]);
      if (
        Number.isFinite(lat) &&
        Number.isFinite(lng) &&
        lat >= -90 &&
        lat <= 90 &&
        lng >= -180 &&
        lng <= 180
      ) {
        return { lat, lng };
      }
    }
  }
  return undefined;
}

export function parseCsvRating(raw: string | undefined): number | undefined {
  const cleaned = cleanEmptyPlaceholder(raw);
  if (!cleaned) return undefined;
  const normalized = normalizeArabicDigits(cleaned)
    .replace(/[٫,]/g, '.')
    .replace(/[^\d.]/g, '');
  if (!normalized) return undefined;
  const parsed = Number(normalized);
  if (!Number.isFinite(parsed) || parsed <= 0 || parsed > 5) return undefined;
  return Math.round(parsed * 10) / 10;
}

export function parseCsvPhone(raw: string | undefined): {
  phone: string;
  whatsapp?: string;
  validEgyptPhone: boolean;
} {
  const cleaned = cleanEmptyPlaceholder(raw);
  if (!cleaned) return { phone: '', validEgyptPhone: false };

  // Handle cells containing multiple numbers separated by / or - or newlines: pick first primary
  const firstSegment = cleaned.split(/[/|\n،]/)[0]?.trim() || cleaned;
  const check = validateEgyptPhone(firstSegment);
  if (check.valid) {
    return {
      phone: check.displayLocal.slice(0, 40),
      whatsapp: check.normalized.slice(0, 40),
      validEgyptPhone: true,
    };
  }

  // Keep short hotlines or non-standard phone strings cleanly (sanitized, max 40 chars)
  const digitsAndPlus = normalizeArabicDigits(firstSegment)
    .replace(/[^\d+\-\s]/g, '')
    .trim()
    .slice(0, 40);

  return {
    phone: digitsAndPlus,
    whatsapp: digitsAndPlus.length >= 10 ? digitsAndPlus : undefined,
    validEgyptPhone: false,
  };
}

export interface ParsedDirectoryRow {
  rowIndex: number;
  name: string;
  mainCategoryName: string;
  category: Category;
  isNewCategory: boolean;
  subCategory?: string;
  address: string;
  area: string;
  phone: string;
  whatsapp?: string;
  googleMapsUrl?: string;
  lat?: number;
  lng?: number;
  hours?: string;
  is24Hours?: boolean;
  rating?: number;
  imageUrl?: string;
  description?: string;
  consultationFee?: number;
  valid: boolean;
  reason?: string;
}

export interface ParsedDirectoryCsvResult {
  rows: ParsedDirectoryRow[];
  validRows: ParsedDirectoryRow[];
  invalidRows: ParsedDirectoryRow[];
  newCategories: Category[];
  resolvedCategories: Category[];
  categoryBreakdown: Array<{
    category: Category;
    isNew: boolean;
    count: number;
    subCategories: string[];
  }>;
  detectedUnifiedSchema: boolean;
}

/**
 * Parses the unified Abu Homs CSV (`اسم المحل / المكان`, `القسم الرئيسي`, `النوع / التخصص`,
 * `العنوان التفصيلي`, `رقم التليفون`, `رابط جوجل ماب`, `مواعيد العمل`, `التقييم`, `رابط صورة المحل`)
 * as well as legacy headered/headerless CSV formats.
 */
export function parseDirectoryCsv(
  rawCsv: string,
  existingCategories: Category[],
  fallbackCategory?: Category
): ParsedDirectoryCsvResult {
  const { headers, rows: rawRows } = parseCsvTable(rawCsv);
  if (headers.length === 0) {
    return {
      rows: [],
      validRows: [],
      invalidRows: [],
      newCategories: [],
      resolvedCategories: [],
      categoryBreakdown: [],
      detectedUnifiedSchema: false,
    };
  }

  const detectedMap = detectColumnMap(headers);
  const hasHeaderRow = detectedMap !== null;
  const dataRows = hasHeaderRow ? rawRows : [headers, ...rawRows];
  const colMap: Partial<Record<DirectoryCsvField, number>> = detectedMap || {
    // Legacy headerless fallback: الاسم, التخصص, المنطقة, العنوان, الهاتف, المواعيد, الكشف, الوصف
    name: 0,
    subCategory: 1,
    area: 2,
    address: 3,
    phone: 4,
    hours: 5,
    consultationFee: 6,
    description: 7,
  };

  const detectedUnifiedSchema = Boolean(
    detectedMap &&
      (detectedMap.mainCategory !== undefined ||
        detectedMap.googleMapsUrl !== undefined ||
        detectedMap.imageUrl !== undefined ||
        detectedMap.rating !== undefined)
  );

  // Track dynamic categories discovered across all rows so duplicates within the same CSV reuse one card
  const workingCategories: Category[] = [...existingCategories];
  const newCategoriesMap = new Map<string, Category>();
  const resolvedCategoriesMap = new Map<string, Category>();
  const breakdownCounts = new Map<string, { category: Category; isNew: boolean; count: number; subs: Map<string, string> }>();

  const readCell = (cols: string[], field: DirectoryCsvField): string => {
    const idx = colMap[field];
    if (idx === undefined || idx < 0 || idx >= cols.length) return '';
    return cols[idx] || '';
  };

  const parsedRows: ParsedDirectoryRow[] = dataRows.map((cols, index) => {
    const rowNumber = hasHeaderRow ? index + 2 : index + 1;
    const name = cleanEmptyPlaceholder(readCell(cols, 'name')).slice(0, 140);
    const rawMainCat = cleanEmptyPlaceholder(readCell(cols, 'mainCategory'));
    const subCategory = cleanEmptyPlaceholder(readCell(cols, 'subCategory')).slice(0, 140) || undefined;
    const rawAddress = cleanEmptyPlaceholder(readCell(cols, 'address')).slice(0, 290);
    const rawArea = cleanEmptyPlaceholder(readCell(cols, 'area')).slice(0, 110);
    const phoneInfo = parseCsvPhone(readCell(cols, 'phone'));
    const explicitWhatsapp = parseCsvPhone(readCell(cols, 'whatsapp')).whatsapp;
    const googleMapsUrl = sanitizeExternalUrl(readCell(cols, 'googleMapsUrl'), 1180);
    const coords = extractCoordsFromGoogleMapsUrl(googleMapsUrl);
    const hours = cleanEmptyPlaceholder(readCell(cols, 'hours')).slice(0, 200) || undefined;
    const is24Hours = hours
      ? /24\s*ساع|24\/7|طوال اليوم|مدار الساع/.test(normalizeArabic(hours))
      : undefined;
    const rating = parseCsvRating(readCell(cols, 'rating'));
    const imageUrl = sanitizeExternalUrl(readCell(cols, 'imageUrl'), 1180);
    const description = cleanEmptyPlaceholder(readCell(cols, 'description')).slice(0, 1400) || undefined;

    const rawFee = cleanEmptyPlaceholder(readCell(cols, 'consultationFee'));
    const parsedFee = rawFee ? Number(normalizeArabicDigits(rawFee).replace(/[^\d.]/g, '')) : NaN;
    const consultationFee =
      Number.isFinite(parsedFee) && parsedFee > 0 && parsedFee <= 100000
        ? Math.round(parsedFee)
        : undefined;

    const resolved = resolveOrCreateCategoryFromMainName(
      rawMainCat,
      workingCategories,
      fallbackCategory
    );

    if (resolved.isNew && !workingCategories.some((c) => c.slug === resolved.category.slug)) {
      workingCategories.push(resolved.category);
      newCategoriesMap.set(resolved.category.slug, resolved.category);
    }

    const inferredZone = rawArea || findZoneForText(`${rawAddress} ${name}`)?.name || 'أبوحمص';
    const address = rawAddress.length >= 2 ? rawAddress : inferredZone;
    const valid = name.length >= 2;

    if (valid) {
      resolvedCategoriesMap.set(resolved.category.slug, resolved.category);
      const existingEntry = breakdownCounts.get(resolved.category.slug) || {
        category: resolved.category,
        isNew: newCategoriesMap.has(resolved.category.slug),
        count: 0,
        subs: new Map<string, string>(),
      };
      existingEntry.count += 1;
      if (subCategory) {
        const normSub = normalizeArabic(subCategory);
        if (normSub && !existingEntry.subs.has(normSub)) {
          existingEntry.subs.set(normSub, subCategory);
        }
      }
      breakdownCounts.set(resolved.category.slug, existingEntry);
    }

    return {
      rowIndex: rowNumber,
      name,
      mainCategoryName: rawMainCat || resolved.category.name,
      category: resolved.category,
      isNewCategory: newCategoriesMap.has(resolved.category.slug),
      subCategory,
      address,
      area: inferredZone,
      phone: phoneInfo.phone,
      whatsapp: explicitWhatsapp || phoneInfo.whatsapp,
      googleMapsUrl,
      lat: coords?.lat,
      lng: coords?.lng,
      hours,
      is24Hours,
      rating,
      imageUrl,
      description,
      consultationFee,
      valid,
      reason: valid ? undefined : 'اسم المحل / المكان مفقود أو قصير جداً',
    };
  });

  const validRows = parsedRows.filter((r) => r.valid);
  const invalidRows = parsedRows.filter((r) => !r.valid);

  return {
    rows: parsedRows,
    validRows,
    invalidRows,
    newCategories: Array.from(newCategoriesMap.values()),
    resolvedCategories: Array.from(resolvedCategoriesMap.values()),
    categoryBreakdown: Array.from(breakdownCounts.values())
      .map((item) => ({
        category: item.category,
        isNew: item.isNew,
        count: item.count,
        subCategories: Array.from(item.subs.values()),
      }))
      .sort((a, b) => b.count - a.count),
    detectedUnifiedSchema,
  };
}

/**
 * Converts parsed CSV rows into Firestore-ready `Place` objects with deterministic,
 * collision-safe IDs so re-importing the same CSV updates records cleanly instead of duplicating them.
 */
export function buildPlacesFromParsedRows(validRows: ParsedDirectoryRow[]): Place[] {
  const usedIds = new Map<string, number>();

  return validRows.map((row) => {
    const fingerprint = normalizeArabic(`${row.category.slug}|${row.name}|${row.address}|${row.phone}`);
    const baseId = `csv-${row.category.slug.slice(0, 22)}-${stableHash(fingerprint)}`;
    const dupCount = usedIds.get(baseId) || 0;
    usedIds.set(baseId, dupCount + 1);
    const id = dupCount === 0 ? baseId : `${baseId}-${dupCount + 1}`;

    const place: Place = {
      id,
      name: row.name,
      categoryId: row.category.id,
      categorySlug: row.category.slug,
      mainCategoryName: row.mainCategoryName,
      area: row.area,
      address: row.address,
      phone: row.phone,
      verified: true,
      featured: false,
      qrCode: `ABH-${stableHash(id).toUpperCase().slice(0, 8)}`,
    };

    if (row.subCategory) {
      place.subCategory = row.subCategory;
      place.specialty = row.subCategory;
      place.tags = [row.subCategory];
    }
    if (row.whatsapp) place.whatsapp = row.whatsapp;
    if (row.googleMapsUrl) place.googleMapsUrl = row.googleMapsUrl;
    if (typeof row.lat === 'number' && typeof row.lng === 'number') {
      place.lat = row.lat;
      place.lng = row.lng;
    }
    if (row.hours) place.hours = row.hours;
    if (row.is24Hours) place.is24Hours = true;
    if (typeof row.rating === 'number' && row.rating > 0) {
      place.rating = row.rating;
    }
    if (row.imageUrl) place.imageUrl = row.imageUrl;
    if (row.description) place.description = row.description;
    if (typeof row.consultationFee === 'number') {
      place.consultationFee = row.consultationFee;
    }

    return place;
  });
}

export const UNIFIED_CSV_SAMPLE = [
  'اسم المحل / المكان,القسم الرئيسي,النوع / التخصص,العنوان التفصيلي,رقم التليفون,رابط جوجل ماب,مواعيد العمل,التقييم,رابط صورة المحل',
  'عيادة د. أحمد منصور للأطفال,عيادات وأطباء,أطفال وحديثي الولادة,شارع بورسعيد - أمام المسجد الكبير - أبوحمص,01012345678,"https://maps.google.com/?q=31.1012,30.3123",يومياً من 5 مساءً إلى 10 مساءً,4.8,',
  'صيدلية الشفاء الحديثة,صيدليات,صيدلية,ميدان المحطة - أبوحمص,01122334455,"https://maps.google.com/?q=31.1005,30.3130",24 ساعة,,',
  'معرض النور للأثاث المودرن,المنزل والأثاث,أثاث مودرن وغرف نوم,الطريق الزراعي السريع - مدخل أبوحمص,01233445566,,يومياً 10 صباحاً - 10 مساءً,4.6,',
  'أتيليه وبيوتي سنتر لمسة,تجميل وعطور,ميكب آرتست وعرائس,شارع الجمهورية - أبوحمص,01555667788,,,,',
  'معمل الدقة للتحاليل الطبية,خدمات طبية ومعامل,تحاليل طبية,شارع المستشفى المركزي - أبوحمص,01099887766,,السبت للخميس 8 صباحاً - 10 مساءً,4.9,',
  'كابتن محمود السريع للتوصيل,الدليفري,توصيل طلبات ومطاعم,بندر أبوحمص والقرى المجاورة,01044332211,,يومياً 9 صباحاً - 2 صباحاً,4.8,',
  'مكتب البرق لشحن الطرود,الدليفري,شحن وتوصيل طرود,ميدان المحطة - أبوحمص,01155443322,,يومياً 10 صباحاً - 10 مساءً,4.7,',
  'د. سامح فؤاد - كشف منزلي طوارئ,الطوارئ,أطباء طوارئ,بندر أبوحمص وقرية بركة غطاس,01266778899,,24 ساعة,4.9,',
  'تمريض منزلي سريع - أ. سارة,الطوارئ,تمريض منزلي وطوارئ,جميع مناطق مركز أبوحمص,01088776655,,24 ساعة,4.8,',
].join('\n');
