// 형식 고정 입력(mask) — 숫자만 값으로 두고, 보이는 글자에는 구분자를 치는 대로 입힌다. TextField 의 mask 와 PhoneField 가 같이 쓴다

/** 숫자만 받는 형식 — digits 는 친 글자에서 값(숫자)을 뽑고, format 은 값에 구분자를 입힌다 */
export interface DigitMask {
  format: (digits: string) => string;
  digits: (raw: string) => string;
  /** 받을 숫자 수 — 다 채운 칸에 끼워 친 숫자는 받지 않는다 (없으면 digits 가 자르는 대로). 번호마다 다르면 지금 숫자로 정한다 */
  maxLength?: number | ((digits: string) => number);
}

/** 전각 숫자(일본어 입력기의 １２３)를 반각으로 */
export const toHalfWidthDigits = (s: string) => s.replace(/[０-９]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0));

/** 앞에서부터 sizes 만큼 끊어 sep 로 잇는다 — 치는 중이면 있는 만큼만 */
export function groupDigits(d: string, sizes: readonly number[], sep = '-'): string {
  const out: string[] = [];
  let i = 0;
  for (const n of sizes) {
    if (i >= d.length) break;
    out.push(d.slice(i, i + n));
    i += n;
  }
  return out.join(sep);
}

/** 묶음 크기로 끊는 형식 (사업자 번호 [3,2,5] · 카드 번호 [4,4,4,4] 와 ' ') — 묶음을 다 채우면 더 받지 않는다 */
export function groupMask(sizes: readonly number[], sep = '-'): DigitMask {
  const max = sizes.reduce((a, b) => a + b, 0);
  return { format: (d) => groupDigits(d, sizes, sep), digits: (raw) => raw.replace(/\D/g, '').slice(0, max), maxLength: max };
}

// 15자리까지 — 그 위는 자바스크립트 수로 정확히 셀 수 없다. 소수점은 받지 않는다(원 · 엔 금액)
const MONEY_DIGITS = 15;

/** 세 자리마다 쉼표 (금액) — 앞의 0 은 하나만 남긴다 */
export const thousandsMask: DigitMask = {
  format: (d) => d.replace(/\B(?=(\d{3})+(?!\d))/g, ','),
  digits: (raw) =>
    raw
      .replace(/\D/g, '')
      .replace(/^0+(?=\d)/, '')
      .slice(0, MONEY_DIGITS),
  maxLength: MONEY_DIGITS,
};

/** formatted 에서 n 번째 숫자 바로 뒤 자리 */
const afterDigits = (formatted: string, n: number) => {
  if (n <= 0) return 0;
  let seen = 0;
  for (let i = 0; i < formatted.length; i++) if (/\d/.test(formatted[i]!) && ++seen === n) return i + 1;
  return formatted.length;
};

/** next 가 prev 사이에 글자를 끼워 넣기만 한 것인가 (지우거나 바꾼 글자 없이) */
const onlyInserted = (prev: string, next: string) => {
  if (next.length <= prev.length) return false;
  let p = 0;
  while (p < prev.length && prev[p] === next[p]) p++;
  let s = 0;
  while (s < prev.length - p && prev[prev.length - 1 - s] === next[next.length - 1 - s]) s++;
  return p + s === prev.length;
};

/**
 * 입력칸이 바뀐 뒤(raw · 커서 caret)의 숫자 · 모양 · 커서 자리. 커서 앞 숫자 개수를 지켜 구분자가 생기고 없어져도 커서가 튀지 않게 한다.
 * 구분자만 지운 경우(숫자가 그대로)는 그 옆 숫자를 지운다 — 그냥 두면 구분자가 다시 생겨 지우기가 갇힌다. forward 는 Delete 키.
 */
export function editMasked(mask: DigitMask, prevDigits: string, rawIn: string, caret: number, forward = false): { digits: string; formatted: string; caret: number } {
  const raw = toHalfWidthDigits(rawIn);
  let digits = mask.digits(raw);
  let before = raw.slice(0, caret).replace(/\D/g, '').length;
  const prevFormatted = mask.format(prevDigits);
  // 다 채운 칸에 끼워 치면 digits 가 끝 숫자를 잘라 버린다 — 받지 않고 커서를 친 자리 앞에 둔다
  // 상한이 번호마다 다르면 전 숫자 · 새 숫자의 상한 중 작은 것 — 050 번호 앞에 1 을 끼우면 새 번호는 050 이 아니다
  const ml = mask.maxLength;
  const max = typeof ml === 'function' ? Math.min(ml(prevDigits), ml(digits)) : ml;
  if (max !== undefined && prevDigits.length >= max && raw.replace(/\D/g, '').length > max && onlyInserted(prevFormatted, raw)) {
    return { digits: prevDigits, formatted: prevFormatted, caret: Math.max(0, caret - (raw.length - prevFormatted.length)) };
  }
  const shrank = raw.length < prevFormatted.length;
  if (digits === prevDigits && shrank) {
    const at = forward ? before : before - 1;
    if (at >= 0 && at < digits.length) {
      digits = digits.slice(0, at) + digits.slice(at + 1);
      before = at;
    }
  }
  const formatted = mask.format(digits);
  let pos = afterDigits(formatted, Math.min(before, digits.length));
  // 치는 중에 커서 바로 뒤에 구분자가 오면 넘어간다 — 다음 숫자를 구분자 뒤에 치는 것처럼 보이게
  if (!shrank && pos < formatted.length && !/\d/.test(formatted[pos]!)) pos++;
  return { digits, formatted, caret: pos };
}

/** TextField 의 mask 속성 → 형식. 배열은 하이픈 묶음, 'thousands' 는 금액 쉼표 */
export function resolveMask(mask: readonly number[] | 'thousands' | DigitMask | undefined): DigitMask | undefined {
  if (!mask) return undefined;
  if (mask === 'thousands') return thousandsMask;
  if (Array.isArray(mask)) return groupMask(mask);
  return mask as DigitMask;
}
