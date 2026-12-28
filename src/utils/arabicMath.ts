export function gcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const temp = y;
    y = x % y;
    x = temp;
  }
  return x || 1;
}

export function simplifyFraction(num: number, den: number): { num: number; den: number; factor: number } {
  if (den <= 0) return { num: 0, den: 1, factor: 1 };
  if (num === 0) return { num: 0, den: 1, factor: den };
  const factor = gcd(num, den);
  return { num: num / factor, den: den / factor, factor };
}

export function formatDecimal(num: number, den: number): string {
  if (den <= 0) return '0';
  const val = num / den;
  if (Number.isInteger(val)) return String(val);
  return val.toFixed(2).replace(/\.?0+$/, '');
}

export function formatPercent(num: number, den: number): string {
  if (den <= 0) return '0%';
  const pct = (num / den) * 100;
  if (Math.abs(pct - Math.round(pct)) < 0.05) {
    return `${Math.round(pct)}%`;
  }
  return `${pct.toFixed(1)}%`;
}

const SINGLE_FRACTION_WORDS: Record<number, string> = {
  2: 'نصف',
  3: 'ثلث',
  4: 'رُبع',
  5: 'خُمس',
  6: 'سُدس',
  7: 'سُبع',
  8: 'ثُمن',
  9: 'تُسع',
  10: 'عُشر',
  11: 'جزء من أحد عشر',
  12: 'جزء من اثني عشر',
};

const DUAL_FRACTION_WORDS: Record<number, string> = {
  2: 'نصفان',
  3: 'ثلثان',
  4: 'رُبعان',
  5: 'خُمسان',
  6: 'سُدسان',
  7: 'سُبعان',
  8: 'ثُمنان',
  9: 'تُسعان',
  10: 'عُشران',
  11: 'جزءان من أحد عشر',
  12: 'جزءان من اثني عشر',
};

const PLURAL_FRACTION_WORDS: Record<number, string> = {
  2: 'أنصاف',
  3: 'أثلاث',
  4: 'أرباع',
  5: 'أخماس',
  6: 'أسداس',
  7: 'أسباع',
  8: 'أثمان',
  9: 'أتساع',
  10: 'أعشار',
  11: 'أجزاء من أحد عشر',
  12: 'أجزاء من اثني عشر',
};

const NUM_MASCULINE: Record<number, string> = {
  3: 'ثلاثة',
  4: 'أربعة',
  5: 'خمسة',
  6: 'ستة',
  7: 'سبعة',
  8: 'ثمانية',
  9: 'تسعة',
  10: 'عشرة',
  11: 'أحد عشر',
  12: 'اثنا عشر',
};

export function arabicFractionName(num: number, den: number): string {
  if (den <= 0) return 'غير معرّف';
  if (num === 0) return 'صفر (لا توجد أجزاء مظلّلة)';
  if (num === den) return 'واحد صحيح (الشكل كاملاً)';
  if (num === 1) return SINGLE_FRACTION_WORDS[den] ?? `جزء من ${den}`;
  if (num === 2) return DUAL_FRACTION_WORDS[den] ?? `جزءان من ${den}`;
  if (num >= 3 && num <= 10 && den >= 2 && den <= 10) {
    return `${NUM_MASCULINE[num]} ${PLURAL_FRACTION_WORDS[den]}`;
  }
  return `${num} أجزاء من ${den} أجزاء متساوية`;
}

export function classifyFraction(num: number, den: number): string {
  if (num === 0) return 'كسر صفري';
  if (num === den) return 'واحد صحيح';
  if (num === 1) return 'كسر وحدة';
  if (num < den) return 'كسر فعلي (أصغر من الواحد)';
  return 'كسر غير فعلي';
}

export function findEquivalentFractions(num: number, den: number, maxDen = 12): Array<{ num: number; den: number }> {
  const base = simplifyFraction(num, den);
  const results: Array<{ num: number; den: number }> = [];
  if (base.num === 0) return results;
  for (let multiplier = 1; base.den * multiplier <= maxDen; multiplier++) {
    const eqNum = base.num * multiplier;
    const eqDen = base.den * multiplier;
    if (eqDen !== den) {
      results.push({ num: eqNum, den: eqDen });
    }
  }
  return results;
}

export function parseFractionString(value: string): { num: number; den: number } | null {
  const match = value.trim().match(/^(\d+)\s*\/\s*(\d+)$/);
  if (!match) return null;
  return { num: Number(match[1]), den: Number(match[2]) };
}
