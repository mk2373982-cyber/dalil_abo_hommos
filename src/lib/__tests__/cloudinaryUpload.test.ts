import { describe, expect, it } from 'vitest';
import {
  convertToWebP,
  formatBytesReadable,
  formatWebPUploadSuccessMessage,
} from '../../utils/cloudinaryUpload';

describe('cloudinaryUpload WebP helpers', () => {
  it('formats byte sizes cleanly in KB and MB', () => {
    expect(formatBytesReadable(0)).toBe('0 KB');
    expect(formatBytesReadable(512)).toBe('1 KB');
    expect(formatBytesReadable(68 * 1024)).toBe('68 KB');
    expect(formatBytesReadable(2.5 * 1024 * 1024)).toBe('2.5 MB');
  });

  it('formats Arabic WebP compression summary with percentage savings', () => {
    const msg = formatWebPUploadSuccessMessage({
      secureUrl: 'https://res.cloudinary.com/demo/image/upload/v1/test.webp',
      originalBytes: 1000 * 1024,
      webpBytes: 120 * 1024,
      savedPercent: 88,
    });
    expect(msg).toContain('WebP');
    expect(msg).toContain('120 KB');
    expect(msg).toContain('1000 KB');
    expect(msg).toContain('88%');
  });

  it('rejects non-image files before attempting canvas conversion', async () => {
    const fakePdf = new File(['hello'], 'doc.pdf', { type: 'application/pdf' });
    await expect(convertToWebP(fakePdf)).rejects.toThrow('يرجى اختيار ملف صورة صالح');
  });

  it('rejects files larger than 15MB before reading', async () => {
    const oversized = {
      type: 'image/jpeg',
      size: 16 * 1024 * 1024,
      name: 'huge.jpg',
    } as unknown as File;
    await expect(convertToWebP(oversized)).rejects.toThrow('15 ميجابايت');
  });
});
