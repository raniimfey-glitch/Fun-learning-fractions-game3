import type { ShapeKind } from '../data/questions';

interface FractionShapeProps {
  shape: ShapeKind;
  parts: number;
  shadedIndices?: number[];
  shadedCount?: number;
  gridCols?: number;
  interactive?: boolean;
  onTogglePart?: (index: number) => void;
  showNumbers?: boolean;
  tone?: 'brand' | 'compare' | 'ok';
  ariaLabel?: string;
  compact?: boolean;
}

const PALETTE = {
  brand: { fill: '#2563eb', hover: '#93c5fd', text: '#ffffff', stroke: '#1e293b', soft: '#eff6ff' },
  compare: { fill: '#d97706', hover: '#fcd34d', text: '#ffffff', stroke: '#1e293b', soft: '#fef3c7' },
  ok: { fill: '#16a34a', hover: '#86efac', text: '#ffffff', stroke: '#14532d', soft: '#dcfce7' },
};

function buildShadedSet(parts: number, shadedIndices?: number[], shadedCount?: number): Set<number> {
  if (shadedIndices) return new Set(shadedIndices);
  const count = Math.max(0, Math.min(parts, shadedCount ?? 0));
  const set = new Set<number>();
  for (let i = 0; i < count; i++) set.add(i);
  return set;
}

function sectorPath(cx: number, cy: number, r: number, startAngleDeg: number, endAngleDeg: number): string {
  const rad = (deg: number) => ((deg - 90) * Math.PI) / 180;
  const x1 = cx + r * Math.cos(rad(startAngleDeg));
  const y1 = cy + r * Math.sin(rad(startAngleDeg));
  const x2 = cx + r * Math.cos(rad(endAngleDeg));
  const y2 = cy + r * Math.sin(rad(endAngleDeg));
  const largeArc = endAngleDeg - startAngleDeg > 180 ? 1 : 0;
  return `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z`;
}

export function FractionShape({
  shape,
  parts,
  shadedIndices,
  shadedCount = 0,
  gridCols,
  interactive = false,
  onTogglePart,
  showNumbers = false,
  tone = 'brand',
  ariaLabel = 'تمثيل بصري للكسر',
  compact = false,
}: FractionShapeProps) {
  const colors = PALETTE[tone];
  const shaded = buildShadedSet(parts, shadedIndices, shadedCount);

  if (shape === 'unequalBar') {
    const segments = [
      { x: 14, w: 186, idx: 0 },
      { x: 200, w: 86, idx: 1 },
      { x: 286, w: 70, idx: 2 },
    ];
    return (
      <svg
        viewBox="0 0 370 112"
        className={`w-full h-auto ${compact ? 'max-w-[340px]' : 'max-w-[540px]'}`}
        role="img"
        aria-label="شريط مقسّم إلى أجزاء غير متساوية"
      >
        {segments.map((seg) => {
          const active = shaded.has(seg.idx);
          return (
            <g key={seg.idx}>
              <rect
                x={seg.x}
                y={18}
                width={seg.w}
                height={62}
                rx={2}
                fill={active ? '#3b82f6' : '#ffffff'}
                stroke={colors.stroke}
                strokeWidth={2.5}
              />
              {showNumbers && (
                <text
                  x={seg.x + seg.w / 2}
                  y={55}
                  textAnchor="middle"
                  fontSize="16"
                  fontWeight="700"
                  fill={active ? '#ffffff' : '#334155'}
                >
                  {seg.idx === 0 ? 'كبير' : seg.idx === 1 ? 'متوسط' : 'صغير'}
                </text>
              )}
            </g>
          );
        })}
        {/* Subtle width indicator arrows below to make inequality unmistakable */}
        <line x1={14} y1={94} x2={200} y2={94} stroke="#b91c1c" strokeWidth="2" strokeDasharray="4 3" />
        <line x1={200} y1={94} x2={286} y2={94} stroke="#64748b" strokeWidth="2" />
        <line x1={286} y1={94} x2={356} y2={94} stroke="#64748b" strokeWidth="2" />
        <text x={107} y={108} textAnchor="middle" fontSize="11" fontWeight="600" fill="#b91c1c">
          جزء أكبر
        </text>
        <text x={243} y={108} textAnchor="middle" fontSize="11" fontWeight="600" fill="#475569">
          أصغر
        </text>
        <text x={321} y={108} textAnchor="middle" fontSize="11" fontWeight="600" fill="#475569">
          الأصغر
        </text>
      </svg>
    );
  }

  if (shape === 'unequalCircle') {
    // Circle intentionally sliced off-center vertically so the left & right areas are clearly unequal
    return (
      <svg
        viewBox="0 0 240 210"
        className={`w-full h-auto ${compact ? 'max-w-[180px]' : 'max-w-[260px]'}`}
        role="img"
        aria-label="دائرة مقسّمة إلى جزأين غير متساويين"
      >
        <defs>
          <clipPath id="unequal-circle-clip">
            <circle cx="120" cy="100" r="82" />
          </clipPath>
        </defs>
        <g clipPath="url(#unequal-circle-clip)">
          <rect x="30" y="10" width="126" height="185" fill="#3b82f6" />
          <rect x="156" y="10" width="60" height="185" fill="#ffffff" />
          <line x1="156" y1="10" x2="156" y2="195" stroke={colors.stroke} strokeWidth="3" />
        </g>
        <circle cx="120" cy="100" r="82" fill="none" stroke={colors.stroke} strokeWidth="3" />
        {/* Mark real center dot subtly to show the cut misses the center */}
        <circle cx="120" cy="100" r="3.5" fill="#ffffff" stroke="#0f172a" strokeWidth="1.5" />
        {showNumbers && (
          <>
            <text x="96" y="105" textAnchor="middle" fontSize="15" fontWeight="700" fill="#ffffff">
              كبير
            </text>
            <text x="179" y="105" textAnchor="middle" fontSize="13" fontWeight="700" fill="#334155">
              صغير
            </text>
          </>
        )}
        <text x="120" y="201" textAnchor="middle" fontSize="12" fontWeight="600" fill="#b91c1c">
          الخط لا يمرّ بمركز الدائرة
        </text>
      </svg>
    );
  }

  if (shape === 'circle') {
    const cx = 110;
    const cy = 110;
    const r = 90;
    const step = 360 / parts;
    return (
      <svg
        viewBox="0 0 220 220"
        className={`w-full h-auto ${compact ? 'max-w-[175px]' : 'max-w-[270px]'}`}
        role="img"
        aria-label={ariaLabel}
      >
        {parts === 1 ? (
          <circle
            cx={cx}
            cy={cy}
            r={r}
            fill={shaded.has(0) ? colors.fill : '#ffffff'}
            stroke={colors.stroke}
            strokeWidth={2.5}
            className={interactive ? 'cursor-pointer transition-colors duration-150' : ''}
            onClick={() => interactive && onTogglePart?.(0)}
          />
        ) : (
          Array.from({ length: parts }, (_, i) => {
            const start = i * step;
            const end = (i + 1) * step;
            const midRad = (((start + end) / 2 - 90) * Math.PI) / 180;
            const labelR = r * 0.62;
            const lx = cx + labelR * Math.cos(midRad);
            const ly = cy + labelR * Math.sin(midRad);
            const isShaded = shaded.has(i);
            return (
              <g key={i}>
                <path
                  d={sectorPath(cx, cy, r, start, end)}
                  fill={isShaded ? colors.fill : '#ffffff'}
                  stroke={colors.stroke}
                  strokeWidth={2.2}
                  strokeLinejoin="round"
                  className={
                    interactive
                      ? 'cursor-pointer transition-opacity duration-150 hover:opacity-80'
                      : 'transition-colors duration-150'
                  }
                  onClick={() => interactive && onTogglePart?.(i)}
                  role={interactive ? 'button' : undefined}
                  aria-label={interactive ? `جزء ${i + 1} من ${parts} (${isShaded ? 'مظلّل' : 'غير مظلّل'})` : undefined}
                />
                {showNumbers && parts <= 12 && (
                  <text
                    x={lx}
                    y={ly + 5}
                    textAnchor="middle"
                    fontSize={parts >= 10 ? 11 : 14}
                    fontWeight="700"
                    className="pointer-events-none select-none font-mono"
                    fill={isShaded ? colors.text : '#475569'}
                  >
                    {i + 1}
                  </text>
                )}
              </g>
            );
          })
        )}
        <circle cx={cx} cy={cy} r={r} fill="none" stroke={colors.stroke} strokeWidth={2.8} className="pointer-events-none" />
      </svg>
    );
  }

  if (shape === 'grid') {
    const cols = gridCols ?? (parts <= 4 ? parts : parts % 4 === 0 ? 4 : parts % 3 === 0 ? 3 : parts % 2 === 0 ? Math.ceil(parts / 2) : Math.ceil(Math.sqrt(parts)));
    const rows = Math.ceil(parts / cols);
    const cellW = 68;
    const cellH = 58;
    const gap = 0;
    const pad = 12;
    const width = pad * 2 + cols * cellW + (cols - 1) * gap;
    const height = pad * 2 + rows * cellH + (rows - 1) * gap;

    return (
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className={`w-full h-auto ${compact ? 'max-w-[260px]' : 'max-w-[400px]'}`}
        role="img"
        aria-label={ariaLabel}
      >
        {Array.from({ length: parts }, (_, i) => {
          const col = i % cols;
          const row = Math.floor(i / cols);
          const x = pad + col * cellW;
          const y = pad + row * cellH;
          const isShaded = shaded.has(i);
          return (
            <g key={i}>
              <rect
                x={x}
                y={y}
                width={cellW}
                height={cellH}
                fill={isShaded ? colors.fill : '#ffffff'}
                stroke={colors.stroke}
                strokeWidth={2.4}
                className={
                  interactive
                    ? 'cursor-pointer transition-opacity duration-150 hover:opacity-80'
                    : 'transition-colors duration-150'
                }
                onClick={() => interactive && onTogglePart?.(i)}
                role={interactive ? 'button' : undefined}
                aria-label={interactive ? `مربّع ${i + 1} من ${parts} (${isShaded ? 'مظلّل' : 'غير مظلّل'})` : undefined}
              />
              {showNumbers && (
                <text
                  x={x + cellW / 2}
                  y={y + cellH / 2 + 6}
                  textAnchor="middle"
                  fontSize="16"
                  fontWeight="700"
                  className="pointer-events-none select-none font-mono"
                  fill={isShaded ? colors.text : '#475569'}
                >
                  {i + 1}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    );
  }

  // Default: Equal Fraction Bar (strictly LTR horizontal segments so visual length aligns with math number line)
  const totalW = 360;
  const barH = compact ? 52 : 76;
  const svgH = compact ? 74 : 104;
  const startX = 12;
  const startY = compact ? 11 : 14;
  const w = totalW / parts;

  return (
    <svg
      viewBox={`0 0 ${totalW + startX * 2} ${svgH}`}
      className={`w-full h-auto ${compact ? 'max-w-full' : 'max-w-[580px]'}`}
      role="img"
      aria-label={ariaLabel}
    >
      {Array.from({ length: parts }, (_, i) => {
        const isShaded = shaded.has(i);
        return (
          <g key={i}>
            <rect
              x={startX + i * w}
              y={startY}
              width={w}
              height={barH}
              fill={isShaded ? colors.fill : '#ffffff'}
              stroke={colors.stroke}
              strokeWidth={2.2}
              className={
                interactive
                  ? 'cursor-pointer transition-opacity duration-150 hover:opacity-80'
                  : 'transition-colors duration-150'
              }
              onClick={() => interactive && onTogglePart?.(i)}
              role={interactive ? 'button' : undefined}
              aria-label={interactive ? `جزء ${i + 1} من ${parts} (${isShaded ? 'مظلّل' : 'غير مظلّل'})` : undefined}
            />
            {showNumbers && (
              <text
                x={startX + i * w + w / 2}
                y={startY + barH / 2 + 6}
                textAnchor="middle"
                fontSize={parts >= 10 ? 12 : compact ? 13 : 16}
                fontWeight="700"
                className="pointer-events-none select-none font-mono"
                fill={isShaded ? colors.text : '#475569'}
              >
                {i + 1}
              </text>
            )}
          </g>
        );
      })}
      <rect
        x={startX}
        y={startY}
        width={totalW}
        height={barH}
        rx={2}
        fill="none"
        stroke={colors.stroke}
        strokeWidth={2.8}
        className="pointer-events-none"
      />
    </svg>
  );
}

interface FractionNumberLineProps {
  num: number;
  den: number;
  tone?: 'brand' | 'compare' | 'ok';
  showLabel?: boolean;
}

export function FractionNumberLine({ num, den, tone = 'brand', showLabel = true }: FractionNumberLineProps) {
  const startX = 24;
  const endX = 356;
  const span = endX - startX;
  const markerX = startX + (Math.min(num, den) / Math.max(den, 1)) * span;
  const accentColor = tone === 'compare' ? '#d97706' : tone === 'ok' ? '#16a34a' : '#1d4ed8';

  return (
    <svg viewBox="0 0 380 76" className="w-full h-auto max-w-[580px]" role="img" aria-label={`خط الأعداد من 0 إلى 1 مع تحديد موضع الكسر ${num}/${den}`}>
      {/* Base line */}
      <line x1={startX} y1={36} x2={endX} y2={36} stroke="#334155" strokeWidth={2.5} strokeLinecap="round" />
      {/* Active distance from 0 to num/den */}
      <line x1={startX} y1={36} x2={markerX} y2={36} stroke={accentColor} strokeWidth={6} strokeLinecap="round" />
      {/* Tick marks */}
      {Array.from({ length: den + 1 }, (_, i) => {
        const tx = startX + (i / den) * span;
        const isEnd = i === 0 || i === den;
        return (
          <g key={i}>
            <line
              x1={tx}
              y1={isEnd ? 24 : 29}
              x2={tx}
              y2={isEnd ? 48 : 43}
              stroke="#334155"
              strokeWidth={isEnd ? 2.5 : 1.6}
            />
            {isEnd && (
              <text x={tx} y={66} textAnchor="middle" fontSize="14" fontWeight="700" fill="#0f172a" className="font-mono">
                {i === 0 ? '0' : '1'}
              </text>
            )}
          </g>
        );
      })}
      {/* Active marker */}
      <circle cx={markerX} cy={36} r={7.5} fill={accentColor} stroke="#ffffff" strokeWidth={2.5} />
      {showLabel && (
        <text
          x={markerX}
          y={16}
          textAnchor="middle"
          fontSize="13"
          fontWeight="700"
          fill={accentColor}
          className="font-mono"
        >
          {num}/{den}
        </text>
      )}
    </svg>
  );
}
