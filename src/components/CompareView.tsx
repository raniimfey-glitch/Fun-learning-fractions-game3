import { useState } from 'react';
import { FractionShape } from './FractionShape';
import { StackedFraction } from './FractionDisplay';
import { arabicFractionName } from '../utils/arabicMath';
import { playTapSound } from '../utils/sound';

interface CompareViewProps {
  soundEnabled: boolean;
}

const WALL_ROWS = [1, 2, 3, 4, 5, 6, 8, 10];

export function CompareView({ soundEnabled }: CompareViewProps) {
  const [aNum, setANum] = useState(1);
  const [aDen, setADen] = useState(2);
  const [bNum, setBNum] = useState(2);
  const [bDen, setBDen] = useState(4);

  // Interactive Fraction Wall selected ratio
  const [selectedWall, setSelectedWall] = useState<{ num: number; den: number } | null>({ num: 1, den: 2 });

  const aVal = aNum / aDen;
  const bVal = bNum / bDen;
  const eps = 1e-6;
  const isEqual = Math.abs(aVal - bVal) < eps;
  const aBigger = aVal > bVal + eps;

  function setADenSafe(val: number) {
    setADen(val);
    setANum((n) => Math.min(n, val));
  }

  function setBDenSafe(val: number) {
    setBDen(val);
    setBNum((n) => Math.min(n, val));
  }

  const targetWallVal = selectedWall ? selectedWall.num / selectedWall.den : null;

  return (
    <div className="space-y-8 animate-panel">
      {/* Side-by-side vertically aligned comparator */}
      <section className="bg-surface border border-line rounded-2xl p-6 md:p-8 shadow-sm space-y-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2 border-b border-line pb-4">
          <h2 className="text-xl md:text-2xl font-bold text-ink">مقارنة كسرين على نفس الواحد الصحيح</h2>
          <p className="text-sm text-ink-muted">حرّكي المؤشّرات أو اضغطي على أجزاء الشريطين للمقارنة البصرية.</p>
        </div>

        {/* Comparison verdict banner (strictly LTR math equation) */}
        <div dir="ltr" className="flex flex-wrap items-center justify-center gap-6 py-4 bg-surface-subtle rounded-xl border border-line">
          <div className="text-center">
            <StackedFraction num={aNum} den={aDen} size="lg" tone="brand" />
            <p dir="rtl" className="text-xs font-medium text-ink-muted mt-1">{arabicFractionName(aNum, aDen)}</p>
          </div>
          <div
            className="text-4xl font-mono font-bold text-ink px-4"
            aria-label={isEqual ? 'يساوي' : aBigger ? 'أكبر من' : 'أصغر من'}
          >
            {isEqual ? '=' : aBigger ? '>' : '<'}
          </div>
          <div className="text-center">
            <StackedFraction num={bNum} den={bDen} size="lg" tone="compare" />
            <p dir="rtl" className="text-xs font-medium text-ink-muted mt-1">{arabicFractionName(bNum, bDen)}</p>
          </div>
        </div>

        <p className="text-center text-base font-semibold text-ink">
          {isEqual ? (
            <span className="text-ok">
              متساويان ومتكافئان! كلا الكسرين يغطّي نفس الطول بالضبط (<span dir="ltr" className="font-mono">{aNum}/{aDen} = {bNum}/{bDen}</span>).
            </span>
          ) : aBigger ? (
            <span>
              الكسر الأول (<span dir="ltr" className="font-mono text-brand-dark">{aNum}/{aDen}</span>) أكبر من الكسر الثاني (
              <span dir="ltr" className="font-mono text-amber-700">{bNum}/{bDen}</span>).
            </span>
          ) : (
            <span>
              الكسر الثاني (<span dir="ltr" className="font-mono text-amber-700">{bNum}/{bDen}</span>) أكبر من الكسر الأول (
              <span dir="ltr" className="font-mono text-brand-dark">{aNum}/{aDen}</span>).
            </span>
          )}
        </p>

        {/* Aligned Fraction Bars */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center pt-2">
          {/* Bar A */}
          <div className="lg:col-span-4 space-y-3">
            <div className="text-sm font-bold text-brand-dark">الكسر الأول</div>
            <label className="block text-xs font-semibold text-ink-muted">
              البسط: <span className="font-mono text-ink tabular-nums">{aNum}</span>
              <input
                type="range"
                min={0}
                max={aDen}
                value={aNum}
                onChange={(e) => setANum(Number(e.target.value))}
                className="lab-slider mt-1.5"
                style={{ '--slider-color': '#1d4ed8' } as React.CSSProperties}
              />
            </label>
            <label className="block text-xs font-semibold text-ink-muted">
              المقام: <span className="font-mono text-ink tabular-nums">{aDen}</span>
              <input
                type="range"
                min={2}
                max={12}
                value={aDen}
                onChange={(e) => setADenSafe(Number(e.target.value))}
                className="lab-slider mt-1.5"
                style={{ '--slider-color': '#1e3a8a' } as React.CSSProperties}
              />
            </label>
          </div>
          <div className="lg:col-span-8 flex justify-center">
            <FractionShape
              shape="bar"
              parts={aDen}
              shadedCount={aNum}
              tone="brand"
              showNumbers
              compact
              interactive
              onTogglePart={(idx) => {
                playTapSound(soundEnabled);
                setANum(idx + 1 === aNum ? idx : idx + 1);
              }}
            />
          </div>

          {/* Bar B */}
          <div className="lg:col-span-4 space-y-3 border-t border-line pt-5 lg:border-t-0 lg:pt-0">
            <div className="text-sm font-bold text-amber-700">الكسر الثاني</div>
            <label className="block text-xs font-semibold text-ink-muted">
              البسط: <span className="font-mono text-ink tabular-nums">{bNum}</span>
              <input
                type="range"
                min={0}
                max={bDen}
                value={bNum}
                onChange={(e) => setBNum(Number(e.target.value))}
                className="lab-slider mt-1.5"
                style={{ '--slider-color': '#d97706' } as React.CSSProperties}
              />
            </label>
            <label className="block text-xs font-semibold text-ink-muted">
              المقام: <span className="font-mono text-ink tabular-nums">{bDen}</span>
              <input
                type="range"
                min={2}
                max={12}
                value={bDen}
                onChange={(e) => setBDenSafe(Number(e.target.value))}
                className="lab-slider mt-1.5"
                style={{ '--slider-color': '#92400e' } as React.CSSProperties}
              />
            </label>
          </div>
          <div className="lg:col-span-8 flex justify-center">
            <FractionShape
              shape="bar"
              parts={bDen}
              shadedCount={bNum}
              tone="compare"
              showNumbers
              compact
              interactive
              onTogglePart={(idx) => {
                playTapSound(soundEnabled);
                setBNum(idx + 1 === bNum ? idx : idx + 1);
              }}
            />
          </div>
        </div>
      </section>

      {/* Interactive Fraction Wall */}
      <section className="bg-surface border border-line rounded-2xl p-6 md:p-8 shadow-sm space-y-5">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
          <div>
            <h3 className="text-lg md:text-xl font-bold text-ink">حائط الكسور التفاعلي</h3>
            <p className="text-sm text-ink-muted">
              انقري على أي خانة لاكتشاف الكسور التي لها نفس الطول تماماً عبر الصفوف.
            </p>
          </div>
          {selectedWall && (
            <button
              type="button"
              onClick={() => {
                playTapSound(soundEnabled);
                setSelectedWall(null);
              }}
              className="text-sm font-semibold text-brand hover:underline cursor-pointer self-start md:self-auto whitespace-nowrap"
            >
              إلغاء التحديد
            </button>
          )}
        </div>

        <div dir="ltr" className="space-y-1.5 overflow-x-auto pb-1">
          {WALL_ROWS.map((den) => (
            <div key={den} className="grid gap-1 min-w-[460px]" style={{ gridTemplateColumns: `repeat(${den}, minmax(0, 1fr))` }}>
              {Array.from({ length: den }, (_, i) => {
                const cum = (i + 1) / den;
                const isSelectedRow = selectedWall?.den === den && i < selectedWall.num;
                const isExactMatch =
                  targetWallVal !== null &&
                  selectedWall?.den !== den &&
                  Math.abs(cum - targetWallVal) < 1e-6;
                const isWithinMatch =
                  targetWallVal !== null &&
                  selectedWall?.den !== den &&
                  WALL_ROWS.includes(den) &&
                  (() => {
                    const numeratorForMatch = Math.round(targetWallVal * den);
                    return (
                      numeratorForMatch >= 1 &&
                      numeratorForMatch <= den &&
                      Math.abs(numeratorForMatch / den - targetWallVal) < 1e-6 &&
                      i < numeratorForMatch
                    );
                  })();

                let cellCls = 'bg-surface-subtle text-ink border-line hover:bg-brand-soft hover:border-brand';
                if (isSelectedRow) {
                  cellCls = 'bg-brand text-white border-brand-dark';
                } else if (isWithinMatch) {
                  cellCls = isExactMatch
                    ? 'bg-ok text-white border-ok'
                    : 'bg-ok-soft text-ok border-ok-line';
                }

                return (
                  <button
                    key={i}
                    type="button"
                    onClick={() => {
                      playTapSound(soundEnabled);
                      setSelectedWall({ num: i + 1, den });
                    }}
                    className={`h-11 rounded-md border font-mono text-xs md:text-sm font-bold tabular-nums transition-colors cursor-pointer ${cellCls}`}
                  >
                    {den === 1 ? '1' : `1/${den}`}
                  </button>
                );
              })}
            </div>
          ))}
        </div>

        {selectedWall && (
          <p className="text-sm font-semibold text-ink text-center pt-1">
            الطول المحدّد:{' '}
            <span dir="ltr" className="font-mono text-brand-dark">
              {selectedWall.num}/{selectedWall.den}
            </span>
            {' · '}
            {WALL_ROWS.filter((d) => {
              if (d === selectedWall.den) return false;
              const n = Math.round((selectedWall.num / selectedWall.den) * d);
              return n >= 1 && Math.abs(n / d - selectedWall.num / selectedWall.den) < 1e-6;
            }).length > 0 ? (
              <span className="text-ok">
                الصفوف المظلّلة بالأخضر تكافئ نفس الطول تماماً!
              </span>
            ) : (
              <span className="text-ink-muted">جرّبي النقر على 1/2 أو 1/3 أو 2/4 لاكتشاف الكسور المتكافئة.</span>
            )}
          </p>
        )}
      </section>
    </div>
  );
}
