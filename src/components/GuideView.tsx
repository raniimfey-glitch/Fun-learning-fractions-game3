import { CheckCircle2, XCircle, ArrowLeft } from 'lucide-react';
import { FractionShape } from './FractionShape';
import { StackedFraction } from './FractionDisplay';

interface GuideViewProps {
  onStartQuiz: () => void;
  onOpenLab: () => void;
}

export function GuideView({ onStartQuiz, onOpenLab }: GuideViewProps) {
  return (
    <div className="space-y-8 animate-panel">
      <div className="max-w-2xl space-y-2">
        <h2 className="text-2xl md:text-3xl font-bold text-ink">الدليل البصري السريع للكسور</h2>
        <p className="text-ink-muted">
          أربع قواعد أساسية مختصرة مدعومة بالرسم، لمساعدتك قبل بدء التحدّي أو أثناء الشرح على السبورة التفاعلية.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Rule 1: Numerator & Denominator */}
        <article className="bg-surface border border-line rounded-2xl p-6 md:p-7 shadow-sm flex flex-col justify-between gap-6">
          <div className="space-y-2">
            <p className="text-xs font-semibold text-brand">القاعدة 01</p>
            <h3 className="text-xl font-bold text-ink">البسط والمقام</h3>
            <p className="text-sm text-ink-muted leading-relaxed">
              البسط (في الأعلى) يعدّ الأجزاء الملوّنة. المقام (في الأسفل) يعدّ جميع الأجزاء المتساوية في الشكل كاملاً.
            </p>
          </div>
          <div className="bg-surface-subtle rounded-xl p-5 flex items-center justify-around gap-4">
            <StackedFraction num="3" den="5" size="xl" tone="brand" />
            <div className="space-y-3 text-sm font-semibold">
              <div className="text-brand-dark">البسط (3): الأجزاء المظلّلة</div>
              <div className="border-t border-line pt-2 text-ink">المقام (5): جميع الأجزاء المتساوية</div>
            </div>
          </div>
        </article>

        {/* Rule 2: Golden Rule */}
        <article className="bg-surface border border-line rounded-2xl p-6 md:p-7 shadow-sm flex flex-col justify-between gap-6">
          <div className="space-y-2">
            <p className="text-xs font-semibold text-brand">القاعدة 02</p>
            <h3 className="text-xl font-bold text-ink">القاعدة الذهبية: تساوي الأجزاء</h3>
            <p className="text-sm text-ink-muted leading-relaxed">
              لا يُعدّ الشكل كسراً صحيحاً إلا إذا كانت جميع أجزائه متطابقة في المساحة تماماً.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-4 bg-surface-subtle rounded-xl p-4">
            <div className="space-y-2 text-center">
              <FractionShape shape="bar" parts={3} shadedCount={1} tone="ok" compact />
              <div className="inline-flex items-center gap-1 text-xs font-bold text-ok">
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                كسر صحيح (1/3)
              </div>
            </div>
            <div className="space-y-2 text-center">
              <FractionShape shape="unequalBar" parts={3} shadedCount={1} compact />
              <div className="inline-flex items-center gap-1 text-xs font-bold text-err">
                <XCircle className="w-4 h-4" aria-hidden="true" />
                غير متساوي الأجزاء
              </div>
            </div>
          </div>
        </article>

        {/* Rule 3: Equivalent Fractions */}
        <article className="bg-surface border border-line rounded-2xl p-6 md:p-7 shadow-sm flex flex-col justify-between gap-6">
          <div className="space-y-2">
            <p className="text-xs font-semibold text-brand">القاعدة 03</p>
            <h3 className="text-xl font-bold text-ink">الكسور المتكافئة</h3>
            <p className="text-sm text-ink-muted leading-relaxed">
              قد تختلف الأرقام في البسط والمقام، لكنها تصف المساحة نفسها تماماً عند مقارنتها على نفس الواحد الصحيح.
            </p>
          </div>
          <div className="bg-surface-subtle rounded-xl p-5 space-y-3">
            {[
              { n: 1, d: 2 },
              { n: 2, d: 4 },
              { n: 3, d: 6 },
            ].map((f) => (
              <div key={f.d} className="flex items-center gap-4">
                <div className="w-12 text-center">
                  <StackedFraction num={f.n} den={f.d} size="sm" tone="brand" />
                </div>
                <div className="flex-1">
                  <FractionShape shape="bar" parts={f.d} shadedCount={f.n} tone="brand" compact />
                </div>
              </div>
            ))}
          </div>
        </article>

        {/* Rule 4: One Whole */}
        <article className="bg-surface border border-line rounded-2xl p-6 md:p-7 shadow-sm flex flex-col justify-between gap-6">
          <div className="space-y-2">
            <p className="text-xs font-semibold text-brand">القاعدة 04</p>
            <h3 className="text-xl font-bold text-ink">الواحد الصحيح</h3>
            <p className="text-sm text-ink-muted leading-relaxed">
              عندما نلوّن جميع أجزاء الشكل يصبح البسط مساوياً للمقام، وتكون قيمة الكسر مساوية للعدد 1 صحيح.
            </p>
          </div>
          <div className="bg-surface-subtle rounded-xl p-5 flex items-center justify-around gap-4">
            <div className="w-36">
              <FractionShape shape="circle" parts={4} shadedCount={4} tone="ok" compact showNumbers />
            </div>
            <div className="flex items-center gap-3 text-2xl font-mono font-bold text-ok">
              <StackedFraction num={4} den={4} size="lg" tone="ok" />
              <span>=</span>
              <span className="text-4xl">1</span>
            </div>
          </div>
        </article>
      </div>

      <div className="flex flex-wrap items-center gap-3 pt-2">
        <button
          type="button"
          onClick={onStartQuiz}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-brand text-white font-semibold hover:bg-brand-dark transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          ابدئي التحدّي الآن
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={onOpenLab}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-surface border border-line text-ink font-semibold hover:border-brand hover:bg-brand-soft transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          جرّبي المعمل الحر
        </button>
      </div>
    </div>
  );
}
