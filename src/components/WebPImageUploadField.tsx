import React, { useState } from 'react';
import { Camera, ImagePlus, Loader2, RefreshCw, Trash2, Upload } from 'lucide-react';
import {
  formatWebPUploadSuccessMessage,
  uploadImageToCloudinaryWithInfo,
  type WebPUploadResult,
} from '../utils/cloudinaryUpload';

type ToastFn = (text: string, tone?: 'success' | 'error' | 'info') => void;

interface WebPImageUploadFieldProps {
  label: string;
  value: string;
  onChange: (nextUrl: string) => void;
  onToast?: ToastFn;
  onUploadingChange?: (uploading: boolean) => void;
  maxWidth?: number;
  quality?: number;
  placeholder?: string;
  helperText?: string;
  hideUrlInput?: boolean;
  disabled?: boolean;
}

export const WebPImageUploadField: React.FC<WebPImageUploadFieldProps> = ({
  label,
  value,
  onChange,
  onToast,
  onUploadingChange,
  maxWidth = 1200,
  quality = 0.78,
  placeholder = 'https://...',
  helperText = 'تُضغط وتُحول تلقائياً إلى WebP لتقليل الحجم قبل الرفع',
  hideUrlInput = false,
  disabled = false,
}) => {
  const [uploading, setUploading] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    onUploadingChange?.(true);
    try {
      const result = await uploadImageToCloudinaryWithInfo(file, { maxWidth, quality });
      onChange(result.secureUrl);
      onToast?.(formatWebPUploadSuccessMessage(result), 'success');
    } catch (err) {
      onToast?.(err instanceof Error ? err.message : 'فشل رفع الصورة، حاول مرة أخرى', 'error');
    } finally {
      setUploading(false);
      onUploadingChange?.(false);
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="text-xs font-bold text-[#181c1c]">{label}</label>
        <span className="text-[10px] font-bold px-2 py-0.5 rounded-lg bg-[#e6f4ec] text-[#0f5132]">
          ضغط تلقائي WebP
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <label
          className={`min-h-[42px] px-3.5 rounded-2xl text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
            uploading || disabled
              ? 'bg-[#e4ece7] text-[#404942] opacity-70 pointer-events-none'
              : 'bg-[#003820] hover:bg-[#0f5132] text-white'
          }`}
        >
          {uploading ? <Loader2 size={15} className="animate-spin" /> : <Upload size={15} />}
          <span>
            {uploading
              ? 'جارٍ الضغط والرفع...'
              : value
                ? 'رفع صورة بديلة (WebP)'
                : 'رفع صورة مباشرة (WebP)'}
          </span>
          <input
            type="file"
            accept="image/*"
            disabled={uploading || disabled}
            onChange={handleFileChange}
            className="hidden"
          />
        </label>

        {value && (
          <button
            type="button"
            disabled={uploading || disabled}
            onClick={() => onChange('')}
            className="min-h-[42px] px-3 rounded-2xl bg-[#ffdad6]/70 hover:bg-[#ffdad6] text-[#93000a] text-xs font-bold inline-flex items-center gap-1 disabled:opacity-50"
            title="إزالة الصورة"
          >
            <Trash2 size={14} />
            حذف
          </button>
        )}

        {value && (
          <img
            src={value}
            alt="معاينة"
            className="w-10 h-10 rounded-xl object-cover border border-[#e4ece7] bg-[#f7faf8] shrink-0"
          />
        )}
      </div>

      {!hideUrlInput && (
        <input
          type="url"
          dir="ltr"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          disabled={disabled}
          className="w-full min-h-[42px] px-3.5 rounded-2xl bg-[#f1f4f2] focus:bg-white border border-transparent focus:border-[#0f5132] outline-none text-xs font-mono text-left"
        />
      )}

      {helperText && <p className="text-[11px] text-[#707971]">{helperText}</p>}
    </div>
  );
};

interface CompactWebPUploadButtonProps {
  hasImage: boolean;
  onUploaded: (result: WebPUploadResult) => void;
  onToast?: ToastFn;
  onUploadingChange?: (uploading: boolean) => void;
  maxWidth?: number;
  quality?: number;
  disabled?: boolean;
}

export const CompactWebPUploadButton: React.FC<CompactWebPUploadButtonProps> = ({
  hasImage,
  onUploaded,
  onToast,
  onUploadingChange,
  maxWidth = 1000,
  quality = 0.78,
  disabled = false,
}) => {
  const [uploading, setUploading] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    onUploadingChange?.(true);
    try {
      const result = await uploadImageToCloudinaryWithInfo(file, { maxWidth, quality });
      onUploaded(result);
      onToast?.(formatWebPUploadSuccessMessage(result), 'success');
    } catch (err) {
      onToast?.(err instanceof Error ? err.message : 'فشل رفع الصورة، حاول مرة أخرى', 'error');
    } finally {
      setUploading(false);
      onUploadingChange?.(false);
      e.target.value = '';
    }
  };

  return (
    <label
      className={`min-h-[36px] px-3 rounded-xl text-[11px] font-bold inline-flex items-center justify-center gap-1.5 shrink-0 cursor-pointer transition-colors ${
        uploading || disabled
          ? 'bg-[#e4ece7] text-[#404942] opacity-70 pointer-events-none'
          : 'bg-[#e6f4ec] hover:bg-[#d2ecdc] text-[#003820]'
      }`}
    >
      {uploading ? (
        <Loader2 size={13} className="animate-spin" />
      ) : hasImage ? (
        <RefreshCw size={13} />
      ) : (
        <Camera size={13} />
      )}
      <span>{uploading ? 'ضغط ورفع...' : hasImage ? 'تغيير (WebP)' : 'رفع WebP'}</span>
      <input
        type="file"
        accept="image/*"
        disabled={uploading || disabled}
        onChange={handleFileChange}
        className="hidden"
      />
    </label>
  );
};

interface MultiWebPUploadButtonProps {
  remainingSlots: number;
  onBatchUploaded: (results: Array<{ title: string; result: WebPUploadResult }>) => void;
  onToast?: ToastFn;
  onUploadingChange?: (uploading: boolean) => void;
  maxWidth?: number;
  quality?: number;
  disabled?: boolean;
}

export const MultiWebPUploadButton: React.FC<MultiWebPUploadButtonProps> = ({
  remainingSlots,
  onBatchUploaded,
  onToast,
  onUploadingChange,
  maxWidth = 1200,
  quality = 0.78,
  disabled = false,
}) => {
  const [progress, setProgress] = useState<{ current: number; total: number } | null>(null);

  const handleFilesChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0) return;

    if (remainingSlots <= 0) {
      onToast?.('تم الوصول للحد الأقصى لصور المعرض', 'error');
      e.target.value = '';
      return;
    }

    const files = Array.from(fileList).slice(0, remainingSlots);
    if (fileList.length > remainingSlots) {
      onToast?.(`سيتم رفع أول ${remainingSlots} صور فقط حسب الحد الأقصى للمعرض`, 'info');
    }

    setProgress({ current: 0, total: files.length });
    onUploadingChange?.(true);

    const uploaded: Array<{ title: string; result: WebPUploadResult }> = [];
    let failedCount = 0;

    try {
      for (let i = 0; i < files.length; i++) {
        setProgress({ current: i + 1, total: files.length });
        const file = files[i];
        try {
          const result = await uploadImageToCloudinaryWithInfo(file, { maxWidth, quality });
          const cleanTitle = file.name.replace(/\.[^/.]+$/, '').trim() || `صورة ${i + 1}`;
          uploaded.push({ title: cleanTitle.slice(0, 60), result });
        } catch {
          failedCount++;
        }
      }

      if (uploaded.length > 0) {
        onBatchUploaded(uploaded);
        const totalOrig = uploaded.reduce((sum, u) => sum + u.result.originalBytes, 0);
        const totalWebp = uploaded.reduce((sum, u) => sum + u.result.webpBytes, 0);
        const savedPct =
          totalOrig > 0 && totalWebp < totalOrig
            ? Math.round(((totalOrig - totalWebp) / totalOrig) * 100)
            : 0;
        onToast?.(
          savedPct > 0
            ? `تم ضغط ورفع ${uploaded.length} صورة بصيغة WebP (توفير ${savedPct}% من المساحة)`
            : `تم ضغط ورفع ${uploaded.length} صورة بصيغة WebP بنجاح`,
          'success'
        );
      }
      if (failedCount > 0) {
        onToast?.(`تعذر رفع ${failedCount} صورة، تأكد من نوع وحجم الملفات`, 'error');
      }
    } finally {
      setProgress(null);
      onUploadingChange?.(false);
      e.target.value = '';
    }
  };

  const busy = progress !== null;

  return (
    <label
      className={`min-h-[36px] px-3 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
        busy || disabled || remainingSlots <= 0
          ? 'bg-[#e4ece7] text-[#404942] opacity-70 pointer-events-none'
          : 'bg-[#0f5132] hover:bg-[#003820] text-white'
      }`}
    >
      {busy ? <Loader2 size={14} className="animate-spin" /> : <ImagePlus size={14} />}
      <span>
        {busy
          ? `ضغط ورفع ${progress.current}/${progress.total}...`
          : 'رفع صور مباشرة (WebP)'}
      </span>
      <input
        type="file"
        accept="image/*"
        multiple
        disabled={busy || disabled || remainingSlots <= 0}
        onChange={handleFilesChange}
        className="hidden"
      />
    </label>
  );
};
