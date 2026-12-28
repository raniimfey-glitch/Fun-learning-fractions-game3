import type { ShapeSpec } from '../data/questions';

interface FractionShapeProps {
  shape: ShapeSpec;
  interactive?: boolean;
  shadedSet?: Set<number>;
  onToggle?: (index: number) => void;
}

export function FractionShape({
  shape,
  interactive = false,
  shadedSet,
  onToggle,
}: FractionShapeProps) {
  const isFilled = (i: number) => {
    if (interactive && shadedSet) return shadedSet.has(i);
    return i < shape.shaded;
  };

  const handleKeyDown = (e: React.KeyboardEvent, i: number) => {
    if (!interactive || !onToggle) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onToggle(i);
    }
  };

  if (shape.kind === 'bar') {
    const total = shape.widths.reduce((a, b) => a + b, 0);
    let x = 10;
    const rects = shape.widths.map((u, i) => {
      const w = (280 * u) / total;
      const startX = x;
      x += w;
      const filled = isFilled(i);
      return (
        <rect
          key={i}
          x={startX}
          y={12}
          width={w}
          height={46}
          fill={filled ? '#3b82f6' : '#ffffff'}
          stroke="#1e293b"
          strokeWidth={2}
          tabIndex={interactive ? 0 : undefined}
          role={interactive ? 'button' : undefined}
          aria-pressed={interactive ? filled : undefined}
          aria-label={interactive ? `الْجُزْءُ ${i + 1}` : undefined}
          className={
            interactive
              ? 'cursor-pointer transition-colors duration-150 focus-visible:outline-none focus-visible:stroke-[#f59e0b] focus-visible:stroke-[4]'
              : ''
          }
          onClick={() => interactive && onToggle?.(i)}
          onKeyDown={(e) => handleKeyDown(e, i)}
        />
      );
    });

    return (
      <div className="flex justify-center my-4">
        <svg
          viewBox="0 0 300 70"
          className="w-full max-w-[340px] h-auto rounded-xl bg-surface-subtle border border-line p-2"
          role={interactive ? 'group' : 'img'}
          aria-label="شَكْلٌ مُقَسَّمٌ إِلى أَجْزاءٍ"
        >
          {rects}
        </svg>
      </div>
    );
  }

  // Pie / Circle wedges
  const pt = (k: number) => {
    const a = (2 * Math.PI * k) / shape.parts - Math.PI / 2;
    return `${(100 + 88 * Math.cos(a)).toFixed(2)} ${(100 + 88 * Math.sin(a)).toFixed(2)}`;
  };

  return (
    <div className="flex justify-center my-4">
      <svg
        viewBox="0 0 200 200"
        className="w-full max-w-[230px] h-auto rounded-xl bg-surface-subtle border border-line p-2"
        role={interactive ? 'group' : 'img'}
        aria-label="دائِرَةٌ مُقَسَّمَةٌ إِلى أَجْزاءٍ"
      >
        {Array.from({ length: shape.parts }, (_, i) => {
          const filled = isFilled(i);
          return (
            <path
              key={i}
              d={`M100 100 L${pt(i)} A88 88 0 0 1 ${pt(i + 1)} Z`}
              fill={filled ? '#3b82f6' : '#ffffff'}
              stroke="#1e293b"
              strokeWidth={2}
              tabIndex={interactive ? 0 : undefined}
              role={interactive ? 'button' : undefined}
              aria-pressed={interactive ? filled : undefined}
              aria-label={interactive ? `الْجُزْءُ ${i + 1}` : undefined}
              className={
                interactive
                  ? 'cursor-pointer transition-colors duration-150 focus-visible:outline-none focus-visible:stroke-[#f59e0b] focus-visible:stroke-[4]'
                  : ''
              }
              onClick={() => interactive && onToggle?.(i)}
              onKeyDown={(e) => handleKeyDown(e, i)}
            />
          );
        })}
      </svg>
    </div>
  );
}
