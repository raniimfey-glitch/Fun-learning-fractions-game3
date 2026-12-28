import React from 'react';

export function VerticalFraction({ n, d }: { n: string; d: string }) {
  return (
    <span
      dir="ltr"
      role="math"
      aria-label={`${n} عَلى ${d}`}
      className="inline-flex flex-col items-center align-middle leading-[1.2] mx-1 font-mono font-bold tabular-nums select-none"
    >
      <span className="px-1.5 border-b-2 border-current">{n}</span>
      <span className="px-1.5">{d}</span>
    </span>
  );
}

/** Converts `{n/d}` tokens inside any Arabic text into crisp vertical fractions. */
export function FractionText({ text }: { text: string }) {
  const parts = text.split(/(\{\d+\/\d+\})/g);
  return (
    <>
      {parts.map((part, idx) => {
        const match = part.match(/^\{(\d+)\/(\d+)\}$/);
        if (match) {
          return <VerticalFraction key={idx} n={match[1]} d={match[2]} />;
        }
        return part ? <React.Fragment key={idx}>{part}</React.Fragment> : null;
      })}
    </>
  );
}
