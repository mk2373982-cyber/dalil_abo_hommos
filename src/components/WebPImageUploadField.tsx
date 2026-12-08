import React, { useState } from 'react';
import { Camera, ImagePlus, Loader2, RefreshCw, Trash2, Upload } from 'lucide-react';
import { uploadImageToCloudinary } from '../utils/cloudinaryUpload';

type ToastFn = (text: string, tone?: 'success' | 'error' | 'info') => void;

interface WebPImageUploadFieldProps {
  label: string;
  value: string;
  onChange: (nextUrl: string) => void;
  onToast?: ToastFn;
  onUploadingChange?: (uploading: boolean) => void;
  maxWidth?: number;
  quality?: number;
  helperText?: string;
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
  helperText,
  disabled = false,
}) => {
  const [uploading, setUploading] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    onUploadingChange?.(true);
    try {
      const secureUrl = await uploadImageToCloudinary(file, { maxWidth, quality });
      onChange(secureUrl);
      onToast?.('تم رفع الصورة بنجاح', 'success');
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
      <label className="block text-xs font-bold text-[#181c1c]">{label}</label>

      {value ? (
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative w-16 h-16 rounded-2xl overflow-hidden border border-[#e4ece7] bg-white shrink-0">
            <img src={value} alt={label} className="w-full h-full object-cover" />
            {uploading && (
              <div className="absolute inset-0 bg-[#003820]/60 flex items-center justify-center text-white">
                <Loader2 size={18} className="animate-spin" />
              </div>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <label
              className={`min-h-[40px] px-3.5 rounded-2xl text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                uploading || disabled
                  ? 'bg-[#e4ece7] text-[#404942] opacity-70 pointer-events-none'
                  : 'bg-[#e6f4ec] hover:bg-[#d2ecdc] text-[#003820]'
              }`}
            >
              {uploading ? <Loader2 size={14} className="animate-spin" /> : <RefreshCw size={14} />}
              <span>{uploading ? 'جارٍ الرفع...' : 'تغيير الصورة'}</span>
              <input
                type="file"
                accept="image/*"
                disabled={uploading || disabled}
                onChange={handleFileChange}
                className="hidden"
              />
            </label>
            <button
              type="button"
              disabled={uploading || disabled}
              onClick={() => onChange('')}
              className="min-h-[40px] px-3 rounded-2xl bg-[#ffdad6]/70 hover:bg-[#ffdad6] text-[#93000a] text-xs font-bold inline-flex items-center gap-1 disabled:opacity-50"
              title="حذف الصورة"
            >
              <Trash2 size={14} />
              حذف
            </button>
          </div>
        </div>
      ) : (
        <label
          className={`flex items-center justify-center gap-2 min-h-[52px] px-4 rounded-2xl border-2 border-dashed transition-colors cursor-pointer text-xs font-bold ${
            uploading || disabled
              ? 'border-[#d7dbd9] bg-[#f1f4f2] text-[#404942] opacity-70 pointer-events-none'
              : 'border-[#9ff1bd] bg-white hover:bg-[#e6f4ec]/50 text-[#003820]'
          }`}
        >
          {uploading ? <Loader2 size={17} className="animate-spin" /> : <Upload size={17} />}
          <span>{uploading ? 'جارٍ رفع الصورة...' : 'رفع صورة من الجهاز'}</span>
          <input
            type="file"
            accept="image/*"
            disabled={uploading || disabled}
            onChange={handleFileChange}
            className="hidden"
          />
        </label>
      )}

      {helperText && <p className="text-[11px] text-[#707971]">{helperText}</p>}
    </div>
  );
};

interface CompactWebPUploadButtonProps {
  hasImage: boolean;
  onUploaded: (secureUrl: string) => void;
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
      const secureUrl = await uploadImageToCloudinary(file, { maxWidth, quality });
      onUploaded(secureUrl);
      onToast?.('تم رفع الصورة بنجاح', 'success');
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
      <span>{uploading ? 'جارٍ الرفع...' : hasImage ? 'تغيير الصورة' : 'رفع صورة'}</span>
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
  onBatchUploaded: (items: Array<{ title: string; secureUrl: string }>) => void;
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

    const uploaded: Array<{ title: string; secureUrl: string }> = [];
    let failedCount = 0;

    try {
      for (let i = 0; i < files.length; i++) {
        setProgress({ current: i + 1, total: files.length });
        const file = files[i];
        try {
          const secureUrl = await uploadImageToCloudinary(file, { maxWidth, quality });
          const cleanTitle = file.name.replace(/\.[^/.]+$/, '').trim() || `صورة ${i + 1}`;
          uploaded.push({ title: cleanTitle.slice(0, 60), secureUrl });
        } catch {
          failedCount++;
        }
      }

      if (uploaded.length > 0) {
        onBatchUploaded(uploaded);
        onToast?.(
          uploaded.length === 1
            ? 'تم رفع الصورة بنجاح'
            : `تم رفع ${uploaded.length} صور بنجاح`,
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
      className={`min-h-[36px] px-3.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
        busy || disabled || remainingSlots <= 0
          ? 'bg-[#e4ece7] text-[#404942] opacity-70 pointer-events-none'
          : 'bg-[#003820] hover:bg-[#0f5132] text-white'
      }`}
    >
      {busy ? <Loader2 size={14} className="animate-spin" /> : <ImagePlus size={14} />}
      <span>
        {busy ? `جارٍ الرفع ${progress.current}/${progress.total}...` : 'رفع صور'}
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
