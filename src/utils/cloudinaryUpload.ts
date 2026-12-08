const CLOUD_NAME = 'i5ye3vg6';
const UPLOAD_PRESET = 'dalil_uploads';
const MAX_INPUT_SIZE_BYTES = 15 * 1024 * 1024; // 15MB raw input limit

export interface WebPUploadOptions {
  maxWidth?: number;
  maxHeight?: number;
  quality?: number;
}

export interface WebPUploadResult {
  secureUrl: string;
  originalBytes: number;
  webpBytes: number;
  savedPercent: number;
}

export function formatBytesReadable(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 KB';
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export function formatWebPUploadSuccessMessage(result: WebPUploadResult): string {
  const after = formatBytesReadable(result.webpBytes);
  const before = formatBytesReadable(result.originalBytes);
  if (result.savedPercent > 0) {
    return `تم ضغط الصورة لـ WebP ورفعها (${after} بدل ${before} — توفير ${result.savedPercent}%)`;
  }
  return `تم تحويل الصورة لـ WebP ورفعها (${after})`;
}

/**
 * تحويل أي صورة يختارها المستخدم إلى صيغة WebP وضغطها على جهاز العميل قبل الرفع
 * بحد أقصى للأبعاد 1200px وجودة 0.8 افتراضياً
 */
export async function convertToWebP(
  file: File,
  maxWidth = 1200,
  quality = 0.8,
  maxHeight = maxWidth
): Promise<Blob> {
  if (!file.type.startsWith('image/')) {
    throw new Error('يرجى اختيار ملف صورة صالح (JPG أو PNG أو WebP)');
  }
  if (file.size > MAX_INPUT_SIZE_BYTES) {
    throw new Error('حجم الصورة كبير جداً، يرجى اختيار صورة أقل من 15 ميجابايت');
  }

  return new Promise((resolve, reject) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      let { width, height } = img;

      if (!width || !height) {
        reject(new Error('تعذر قراءة أبعاد الصورة'));
        return;
      }

      if (width > maxWidth || height > maxHeight) {
        const scale = Math.min(maxWidth / width, maxHeight / height);
        width = Math.max(1, Math.round(width * scale));
        height = Math.max(1, Math.round(height * scale));
      }

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('تعذر تجهيز الصورة للضغط'));
        return;
      }

      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob(
        (blob) => {
          if (blob && blob.size > 0) {
            resolve(blob);
          } else {
            reject(new Error('فشل تحويل الصورة إلى صيغة WebP'));
          }
        },
        'image/webp',
        quality
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('ملف الصورة غير صالح أو تالف'));
    };

    img.src = objectUrl;
  });
}

/**
 * ضغط الصورة وتحويلها إلى WebP ثم رفعها مباشرة إلى Cloudinary مع إرجاع تفاصيل الحجم والرابط
 */
export async function uploadImageToCloudinaryWithInfo(
  file: File,
  options?: WebPUploadOptions
): Promise<WebPUploadResult> {
  const maxWidth = options?.maxWidth ?? 1200;
  const maxHeight = options?.maxHeight ?? maxWidth;
  const quality = options?.quality ?? 0.8;

  const webpBlob = await convertToWebP(file, maxWidth, quality, maxHeight);
  const formData = new FormData();
  const safeBaseName =
    file.name
      .replace(/\.[^/.]+$/, '')
      .replace(/[^a-zA-Z0-9_-]/g, '_')
      .slice(0, 60) || 'image';

  formData.append('file', webpBlob, `${safeBaseName}.webp`);
  formData.append('upload_preset', UPLOAD_PRESET);

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
    {
      method: 'POST',
      body: formData,
    }
  );

  if (!response.ok) {
    let detail = '';
    try {
      const errBody = (await response.json()) as { error?: { message?: string } };
      detail = errBody?.error?.message || '';
    } catch {
      // ignore json parse error
    }
    throw new Error(
      detail
        ? `فشل رفع الصورة إلى السحابة (${detail})`
        : 'فشل رفع الصورة، يرجى التحقق من الإنترنت والمحاولة مرة أخرى'
    );
  }

  const data = (await response.json()) as { secure_url?: string };
  if (!data.secure_url || typeof data.secure_url !== 'string') {
    throw new Error('لم يتم استلام رابط الصورة بعد الرفع، يرجى المحاولة مرة أخرى');
  }

  const originalBytes = file.size;
  const webpBytes = webpBlob.size;
  const savedPercent =
    originalBytes > 0 && webpBytes < originalBytes
      ? Math.round(((originalBytes - webpBytes) / originalBytes) * 100)
      : 0;

  return {
    secureUrl: data.secure_url,
    originalBytes,
    webpBytes,
    savedPercent,
  };
}

/**
 * ضغط الصورة وتحويلها إلى WebP ثم رفعها مباشرة إلى Cloudinary وإرجاع رابط secure_url
 */
export async function uploadImageToCloudinary(
  file: File,
  options?: WebPUploadOptions
): Promise<string> {
  const result = await uploadImageToCloudinaryWithInfo(file, options);
  return result.secureUrl;
}