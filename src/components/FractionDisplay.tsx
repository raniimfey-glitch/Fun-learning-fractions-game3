import React from 'react';
import { parseFractionString } from '../utils/arabicMath';

interface StackedFractionProps {
  num: number | string;
  den: number | string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  tone?: 'default' | 'brand' | 'compare' | 'ok' | 'err' | 'inherit';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<StackedFractionProps['size']>, { num: string; bar: string; wrap: string }> = {
  sm: { num: 'text-sm leading-tight px-1', bar: 'h-[1.5px]', wrap: 'min-w-[1.5rem]' },
  md: { num: 'text-lg leading-tight px-1.5', bar: 'h-[2px]', wrap: 'min-w-[2.1rem]' },
  lg: { num: 'text-2xl leading-tight px-2', bar: 'h-[2.5px]', wrap: 'min-w-[2.8rem]' },
  xl: { num: 'text-5xl leading-tight px-3', bar: 'h-[3.5px]', wrap: 'min-w-[4.5rem]' },
};

const TONE_CLASSES: Record<NonNullable<StackedFractionProps['tone']>, string> = {
  default: 'text-ink',
  brand: 'text-brand-dark',
  compare: 'text-amber-700',
  ok: 'text-ok',
  err: 'text-err',
  inherit: 'text-current',
};

export function StackedFraction({
  num,
  den,
  size = 'md',
  tone = 'inherit',
  className = '',
}: StackedFractionProps) {
  const s = SIZE_CLASSES[size];
  const t = TONE_CLASSES[tone];
  return (
    <span
      dir="ltr"
      className={`inline-flex flex-col items-center justify-center align-middle font-mono font-bold tabular-nums select-none ${s.wrap} ${t} ${className}`}
      aria-label={`${num} على ${den}`}
    >
      <span className={s.num}>{num}</span>
      <span className={`w-full bg-current rounded-full my-0.5 opacity-90 ${s.bar}`} aria-hidden="true" />
      <span className={s.num}>{den}</span>
    </span>
  );
}

interface InlineOptionLabelProps {
  text: string;
  size?: 'sm' | 'md' | 'lg';
}

export function OptionLabel({ text, size = 'md' }: InlineOptionLabelProps) {
  const pure = parseFractionString(text);
  if (pure) {
    return <StackedFraction num={pure.num} den={pure.den} size={size} tone="inherit" />;
  }

  // Split text preserving embedded fractions like "نعم، 1/3" so Arabic & fraction stay crystal-clear
  const parts = text.split(/(\d+\s*\/\s*\d+)/g);
  return (
    <span className="inline-flex flex-wrap items-center justify-center gap-1.5 leading-snug">
      {parts.map((part, idx) => {
        const parsed = parseFractionString(part);
        if (parsed) {
          return <StackedFraction key={idx} num={parsed.num} den={parsed.den} size="sm" tone="inherit" />;
        }
        if (!part) return null;
        return <span key={idx}>{part}</span>;
      })}
    </span>
  );
}

export function InlineFractionText({ text }: { text: string }) {
  const parts = text.split(/(\d+\s*\/\s*\d+)/g);
  return (
    <>
      {parts.map((part, idx) => {
        const parsed = parseFractionString(part);
        if (parsed) {
          return (
            <span
              key={idx}
              dir="ltr"
              className="inline-block font-mono font-bold tabular-nums px-1 text-brand-dark"
            >
              {parsed.num}/{parsed.den}
            </span>
          );
        }
        return <React.Fragment key={idx}>{part}</React.Fragment>;
      })}
    </>
  );
}
