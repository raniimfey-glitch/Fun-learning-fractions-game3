import { useEffect, useState } from 'react';
import { Download, X, Shapes, Check } from 'lucide-react';

export const OG_IMAGE_PATH = '/src/assets/images/og_fractions_lab_1798496432121.jpg';

interface ShareCardModalProps {
  open: boolean;
  onClose: () => void;
}

export function ShareCardModal({ open, onClose }: ShareCardModalProps) {
  const [imgError, setImgError] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const shareHost = typeof window !== 'undefined' ? window.location.host : 'التّعلّم الممتع';

  async function handleCopyLink() {
    try {
      await navigator.clipboard.writeText(window.location.origin + window.location.pathname);
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2000);
    } catch {
      // Clipboard may be unavailable inside restricted iframes
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-card-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl bg-surface border border-line rounded-2xl shadow-xl overflow-hidden animate-panel"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-line">
          <h2 id="share-card-title" className="text-lg font-bold text-ink">
            معاينة بطاقة المشاركة (Open Graph)
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="w-9 h-9 rounded-lg flex items-center justify-center text-ink-muted hover:text-ink hover:bg-surface-subtle transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Simulated social card preview */}
          <div className="border border-line rounded-xl overflow-hidden bg-surface-subtle">
            <div className="aspect-[16/9] w-full bg-brand-dark relative overflow-hidden">
              {imgError ? (
                <div className="w-full h-full flex flex-col items-center justify-center gap-3 text-white bg-gradient-to-br from-brand-dark to-brand p-6 text-center">
                  <Shapes className="w-12 h-12 opacity-90" aria-hidden="true" />
                  <p className="font-display text-xl font-bold">التّعلّم الممتع — معمل الكسور التفاعلي</p>
                </div>
              ) : (
                <img
                  src={OG_IMAGE_PATH}
                  alt="معاينة صورة الغلاف لمعمل الكسور التفاعلي"
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="w-full h-full object-cover"
                />
              )}
            </div>
            <div className="p-4 space-y-1 bg-surface border-t border-line">
              <p dir="ltr" className="text-xs text-ink-muted font-mono truncate text-right">
                {shareHost}
              </p>
              <h3 className="text-base font-bold text-ink">
                التّعلّم الممتع — معمل الكسور التفاعلي
              </h3>
              <p className="text-sm text-ink-muted line-clamp-2 leading-relaxed">
                لعبة ومختبر كسور تفاعلي بالعربية بأشرطة ودوائر وشبكات قابلة للتظليل، يعمل على الهاتف والحاسوب والسبورة التفاعلية.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3">
            <button
              type="button"
              onClick={handleCopyLink}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-line bg-surface text-sm font-semibold text-ink hover:bg-surface-subtle transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copiedUrl && <Check className="w-4 h-4 text-ok" aria-hidden="true" />}
              <span>{copiedUrl ? 'تم نسخ الرابط' : 'نسخ رابط الصفحة'}</span>
            </button>
            <a
              href={OG_IMAGE_PATH}
              download="og-fractions-lab.jpg"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand text-white text-sm font-semibold hover:bg-brand-dark transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>تحميل الصورة</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
