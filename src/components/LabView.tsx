import { useState } from 'react';
import { Minus, Plus, RotateCcw, AlertTriangle } from 'lucide-react';
import { FractionShape, FractionNumberLine } from './FractionShape';
import { StackedFraction } from './FractionDisplay';
import {
  arabicFractionName,
  classifyFraction,
  findEquivalentFractions,
  formatDecimal,
  formatPercent,
  simplifyFraction,
} from '../utils/arabicMath';
import { playTapSound } from '../utils/sound';

type LabShapeMode = 'bar' | 'circle' | 'grid';

interface LabViewProps {
  soundEnabled: boolean;
}

export function LabView({ soundEnabled }: LabViewProps) {
  const [shapeMode, setShapeMode] = useState<LabShapeMode>('bar');
  const [denominator, setDenominator] = useState(5);
  const [shadedIndices, setShadedIndices] = useState<number[]>([0, 1, 2]);
  const [showUnequalRule, setShowUnequalRule] = useState(false);
  const [showNumbers, setShowNumbers] = useState(true);

  const numerator = shadedIndices.length;
  const simplified = simplifyFraction(numerator, denominator);
  const equivalents = findEquivalentFractions(numerator, denominator, 12);

  function updateDenominator(nextDen: number) {
    const clamped = Math.max(2, Math.min(12, nextDen));
    setDenominator(clamped);
    setShadedIndices((prev) => prev.filter((i) => i < clamped));
    setShowUnequalRule(false);
  }

  function updateNumerator(nextNum: number) {
    const clamped = Math.max(0, Math.min(denominator, nextNum));
    setShadedIndices(Array.from({ length: clamped }, (_, i) => i));
    setShowUnequalRule(false);
  }

  function togglePart(idx: number) {
    playTapSound(soundEnabled);
    setShowUnequalRule(false);
    setShadedIndices((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
  }

  function handleReset() {
    playTapSound(soundEnabled);
    setShapeMode('bar');
    setDenominator(5);
    setShadedIndices([0, 1, 2]);
    setShowUnequalRule(false);
    setShowNumbers(true);
  }

  return (
    <div className="space-y-6 animate-panel">
      {/* Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-line pb-4">
        <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 rounded-xl" role="tablist" aria-label="نوع الشكل الهندسي">
          {[
            { id: 'bar', label: 'شريط الكسور' },
            { id: 'circle', label: 'دائرة الكسور' },
            { id: 'grid', label: 'شبكة مربّعات' },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              role="tab"
              aria-selected={shapeMode === opt.id}
              onClick={() => {
                playTapSound(soundEnabled);
                setShapeMode(opt.id as LabShapeMode);
                setShowUnequalRule(false);
              }}
              className={`px-4 py-2 text-sm font-semibold rounded-lg whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                shapeMode === opt.id
                  ? 'bg-surface text-brand-dark shadow-sm'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <p className="text-sm text-ink-muted">
          اضغطي على أجزاء الشكل مباشرة لتلوينها واستكشاف قراءة الكسر وقيمته.
        </p>
      </div>

      {/* Two-zone sandbox layout */}
      <div className="bg-surface border border-line rounded-2xl shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        {/* Interactive Visual Stage */}
        <div className="lg:col-span-7 bg-surface-subtle p-6 md:p-10 flex flex-col items-center justify-between gap-8 border-b lg:border-b-0 lg:border-l border-line min-h-[380px]">
          <div className="w-full flex items-center justify-between gap-3">
            <span className="text-sm font-semibold text-ink-muted">
              {showUnequalRule ? 'مثال توضيحي: أجزاء غير متساوية' : 'انقري على أي جزء لتغيير تظليله'}
            </span>
            <label className="inline-flex items-center gap-2 text-sm font-medium text-ink cursor-pointer select-none whitespace-nowrap">
              <input
                type="checkbox"
                checked={showNumbers}
                onChange={(e) => setShowNumbers(e.target.checked)}
                className="w-4 h-4 accent-brand rounded"
              />
              ترقيم الأجزاء
            </label>
          </div>

          <div className="w-full flex items-center justify-center py-4">
            {showUnequalRule ? (
              <FractionShape
                shape={shapeMode === 'circle' ? 'unequalCircle' : 'unequalBar'}
                parts={shapeMode === 'circle' ? 2 : 3}
                shadedCount={1}
                showNumbers={showNumbers}
              />
            ) : (
              <FractionShape
                shape={shapeMode}
                parts={denominator}
                shadedIndices={shadedIndices}
                interactive
                onTogglePart={togglePart}
                showNumbers={showNumbers}
                tone={numerator === denominator ? 'ok' : 'brand'}
              />
            )}
          </div>

          {/* Synchronized Number Line */}
          <div className="w-full border-t border-line pt-5 flex flex-col items-center gap-2">
            <span className="text-xs font-semibold text-ink-muted">الموقع على خط الأعداد (بين 0 و 1)</span>
            {showUnequalRule ? (
              <p className="text-sm font-semibold text-err flex items-center gap-1.5 py-3">
                <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
                لا يمكن تمثيل هذا الشكل بكسر على خط الأعداد لأن الأجزاء غير متساوية.
              </p>
            ) : (
              <FractionNumberLine
                num={numerator}
                den={denominator}
                tone={numerator === denominator ? 'ok' : 'brand'}
              />
            )}
          </div>
        </div>

        {/* Control & Live Concept Deck */}
        <div className="lg:col-span-5 p-6 md:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-6">
            {/* Live fraction mathematical display */}
            <div className="flex items-center justify-between gap-4 pb-5 border-b border-line">
              {showUnequalRule ? (
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-err font-bold text-lg">
                    <AlertTriangle className="w-5 h-5 shrink-0" aria-hidden="true" />
                    ليس كسراً صحيحاً
                  </div>
                  <p className="text-sm text-ink-muted leading-relaxed">
                    القاعدة الذهبية: لا كسر بلا تساوٍ تام في حجم جميع الأجزاء.
                  </p>
                </div>
              ) : (
                <>
                  <StackedFraction
                    num={numerator}
                    den={denominator}
                    size="xl"
                    tone={numerator === denominator ? 'ok' : 'brand'}
                  />
                  <div className="flex-1 space-y-1 text-right">
                    <p className="text-xl font-bold text-ink">{arabicFractionName(numerator, denominator)}</p>
                    <p className="text-sm text-ink-muted">{classifyFraction(numerator, denominator)}</p>
                    <p dir="ltr" className="text-sm font-mono text-ink-muted tabular-nums text-right">
                      {formatDecimal(numerator, denominator)} · {formatPercent(numerator, denominator)}
                    </p>
                  </div>
                </>
              )}
            </div>

            {/* Numerator control */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <label htmlFor="lab-num" className="text-sm font-bold text-ink">
                  البسط (الأجزاء المظلّلة): <span className="font-mono text-brand-dark tabular-nums">{numerator}</span>
                </label>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    aria-label="إنقاص البسط"
                    onClick={() => updateNumerator(numerator - 1)}
                    disabled={numerator <= 0}
                    className="w-8 h-8 rounded-lg border border-line flex items-center justify-center hover:bg-surface-subtle disabled:opacity-35 cursor-pointer"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="زيادة البسط"
                    onClick={() => updateNumerator(numerator + 1)}
                    disabled={numerator >= denominator}
                    className="w-8 h-8 rounded-lg border border-line flex items-center justify-center hover:bg-surface-subtle disabled:opacity-35 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <input
                id="lab-num"
                type="range"
                min={0}
                max={denominator}
                value={numerator}
                onChange={(e) => updateNumerator(Number(e.target.value))}
                className="lab-slider"
                style={{ '--slider-color': '#1d4ed8' } as React.CSSProperties}
              />
            </div>

            {/* Denominator control */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <label htmlFor="lab-den" className="text-sm font-bold text-ink">
                  المقام (العدد الكلي للأجزاء): <span className="font-mono text-brand-dark tabular-nums">{denominator}</span>
                </label>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    aria-label="إنقاص المقام"
                    onClick={() => updateDenominator(denominator - 1)}
                    disabled={denominator <= 2}
                    className="w-8 h-8 rounded-lg border border-line flex items-center justify-center hover:bg-surface-subtle disabled:opacity-35 cursor-pointer"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="زيادة المقام"
                    onClick={() => updateDenominator(denominator + 1)}
                    disabled={denominator >= 12}
                    className="w-8 h-8 rounded-lg border border-line flex items-center justify-center hover:bg-surface-subtle disabled:opacity-35 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <input
                id="lab-den"
                type="range"
                min={2}
                max={12}
                value={denominator}
                onChange={(e) => updateDenominator(Number(e.target.value))}
                className="lab-slider"
                style={{ '--slider-color': '#0f172a' } as React.CSSProperties}
              />
              <div className="flex justify-between text-xs font-mono text-ink-muted tabular-nums px-0.5" dir="ltr">
                <span>2</span>
                <span>4</span>
                <span>6</span>
                <span>8</span>
                <span>10</span>
                <span>12</span>
              </div>
            </div>

            {/* Simplified & Equivalent insights */}
            {!showUnequalRule && (
              <div className="space-y-3 pt-2 border-t border-line">
                {simplified.factor > 1 && numerator > 0 && (
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-ink-muted">أبسط صورة</span>
                    <span dir="ltr" className="font-mono font-bold text-ok tabular-nums">
                      {simplified.num}/{simplified.den}
                    </span>
                  </div>
                )}
                {equivalents.length > 0 && (
                  <div className="flex items-center justify-between gap-2 text-sm">
                    <span className="text-ink-muted whitespace-nowrap">كسور مكافئة</span>
                    <div dir="ltr" className="flex flex-wrap items-center gap-2 font-mono font-semibold text-brand-dark tabular-nums">
                      {equivalents.slice(0, 4).map((eq, i) => (
                        <button
                          key={`${eq.num}/${eq.den}`}
                          type="button"
                          onClick={() => {
                            playTapSound(soundEnabled);
                            setDenominator(eq.den);
                            setShadedIndices(Array.from({ length: eq.num }, (_, k) => k));
                          }}
                          className="hover:underline cursor-pointer"
                        >
                          {i > 0 && <span className="text-ink-muted ml-1">· </span>}
                          {eq.num}/{eq.den}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-4 border-t border-line">
            <button
              type="button"
              onClick={() => {
                playTapSound(soundEnabled);
                setShowUnequalRule((v) => !v);
              }}
              className={`flex-1 px-4 py-2.5 rounded-xl text-sm font-semibold border transition-colors whitespace-nowrap cursor-pointer ${
                showUnequalRule
                  ? 'bg-err-soft border-err-line text-err'
                  : 'bg-surface border-line text-ink hover:border-err-line hover:text-err'
              }`}
            >
              {showUnequalRule ? 'العودة إلى الأجزاء المتساوية' : 'تجربة أجزاء غير متساوية'}
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-100 text-ink text-sm font-semibold hover:bg-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              إعادة الضبط
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
