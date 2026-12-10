import React from 'react';
import { AlertTriangle, Home, RotateCcw } from 'lucide-react';

interface State {
  hasError: boolean;
  message: string;
  stack: string;
  componentStack: string;
}

interface ErrorBoundaryProps {
  children: React.ReactNode;
  pageTitle?: string;
  fallbackHomeHref?: string;
}

function isChunkOrNetworkLoadError(message: string): boolean {
  const lower = message.toLowerCase();
  return (
    lower.includes('failed to fetch dynamically imported module') ||
    lower.includes('importing a module script failed') ||
    lower.includes('loading chunk') ||
    lower.includes('error loading dynamically imported module') ||
    lower.includes('chunkloaderror')
  );
}

async function clearStaleCachesAndReload(): Promise<void> {
  try {
    if (typeof caches !== 'undefined') {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((k) => k === 'static-resources-cache' || k.startsWith('workbox-precache'))
          .map((k) => caches.delete(k))
      );
    }
    if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
      const regs = await navigator.serviceWorker.getRegistrations();
      await Promise.all(regs.map((r) => r.update().catch(() => undefined)));
    }
  } catch {
    // Ignore cache API failures in restricted WebViews
  }
  window.location.reload();
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, State> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, message: '', stack: '', componentStack: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error?.message || 'حدث خطأ غير متوقع أثناء تشغيل الشاشة.',
      stack: error?.stack || '',
      componentStack: '',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('App ErrorBoundary caught:', error, info);
    this.setState({
      stack: error?.stack || '',
      componentStack: info?.componentStack || '',
    });
  }

  render() {
    if (this.state.hasError) {
      const isChunkErr = isChunkOrNetworkLoadError(this.state.message);
      let friendly =
        'حدث خطأ تقني مؤقت أثناء تحميل هذه الصفحة. يمكنك إعادة المحاولة الآن.';
      if (isChunkErr) {
        friendly =
          'يتوفر تحديث جديد للتطبيق أو تعذر تحميل جزء من الصفحة بسبب ضعف الشبكة. اضغط «إعادة المحاولة» لتحديث الصفحة.';
      } else if (this.state.message.includes('Missing or insufficient permissions')) {
        friendly =
          'لا تملك الصلاحية الكافية لتنفيذ هذا الإجراء. يرجى تسجيل الدخول بحساب المشرف المعتمد.';
      }

      const handleRetry = () => {
        if (isChunkErr) {
          void clearStaleCachesAndReload();
          return;
        }
        this.setState({ hasError: false, message: '', stack: '', componentStack: '' });
      };

      return (
        <div className="min-h-screen bg-[#f7faf8] flex items-center justify-center p-6" dir="rtl">
          <div className="bg-white border border-[#e4ece7] rounded-3xl p-6 max-w-md w-full text-center shadow-civic-1 space-y-4">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-[#ffdad6] text-[#ba1a1a] flex items-center justify-center">
              <AlertTriangle size={28} />
            </div>
            <div className="space-y-1.5">
              <h2 className="text-lg font-bold text-[#181c1c]">
                {this.props.pageTitle
                  ? `تعذر فتح «${this.props.pageTitle}»`
                  : 'عذراً، تعذر تحميل الصفحة'}
              </h2>
              <p className="text-sm text-[#404942] leading-relaxed">{friendly}</p>
            </div>

            {import.meta.env.DEV && this.state.message && (
              <details
                dir="ltr"
                className="text-left bg-[#f7faf8] border border-[#e4ece7] rounded-2xl p-3 text-xs text-[#93000a]"
              >
                <summary className="cursor-pointer font-bold select-none">
                  Technical Error Details (DEV)
                </summary>
                <pre className="mt-2 whitespace-pre-wrap break-words font-mono text-[11px] text-[#181c1c] max-h-48 overflow-auto">
                  {this.state.message}
                  {this.state.stack ? `\n\n${this.state.stack}` : ''}
                  {this.state.componentStack ? `\n\nComponent Stack:${this.state.componentStack}` : ''}
                </pre>
              </details>
            )}

            <div className="space-y-2 pt-1">
              <button
                type="button"
                onClick={handleRetry}
                className="w-full min-h-[48px] bg-[#0f5132] hover:bg-[#003820] text-white font-semibold rounded-2xl flex items-center justify-center gap-2 active:scale-95 transition-transform"
              >
                <RotateCcw size={18} />
                إعادة المحاولة
              </button>
              <button
                type="button"
                onClick={() => {
                  this.setState({ hasError: false, message: '', stack: '', componentStack: '' });
                  window.location.href = this.props.fallbackHomeHref || '/home';
                }}
                className="w-full min-h-[44px] bg-[#e6f4ec] text-[#003820] font-semibold rounded-2xl flex items-center justify-center gap-2 active:scale-95 transition-transform text-sm"
              >
                <Home size={16} />
                العودة للرئيسية
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export const RouteErrorBoundary: React.FC<ErrorBoundaryProps> = ({
  children,
  pageTitle,
  fallbackHomeHref = '/home',
}) => (
  <ErrorBoundary pageTitle={pageTitle} fallbackHomeHref={fallbackHomeHref}>
    {children}
  </ErrorBoundary>
);
