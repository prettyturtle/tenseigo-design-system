import { graphemes } from './graphemes.ts';
import { builtinLocale, UI_TEXT } from './uiText.ts';

// 숫자 · 돈 · 비율 글자 — 언어(와 통화)를 꼭 받는다. 빠뜨리면 실행 환경의 기본 언어로 넘어가 서버와 브라우저 글자가 달라질 수 있어 멈춘다
type Common = Omit<Intl.NumberFormatOptions, 'style' | 'currency' | 'unit' | 'unitDisplay'>;

export type NumberOptions = Common & { locale: string };
export type MoneyOptions = Common & {
  locale: string;
  currency: string;
  currencyDisplay?: Intl.NumberFormatOptions['currencyDisplay'];
  /** true 면 n 을 그 통화의 가장 작은 단위 정수(센트 · 원 · 엔)로 받는다 */
  minor?: boolean;
  /** 'suffix' 면 숫자 뒤에 사전의 단위를 붙인다 — 12,900원. 사전에 없는 통화는 기호 표기로 */
  display?: 'symbol' | 'suffix';
};
export type PercentOptions = Common & { locale: string };

const cache = new Map<string, Intl.NumberFormat>();

function formatter(locale: string, options: Intl.NumberFormatOptions): Intl.NumberFormat {
  if (!locale) throw new Error('format: locale 이 필요합니다 (예: ko-KR)');
  const key = `${locale}\u0001${JSON.stringify(options)}`;
  let f = cache.get(key);
  if (!f) {
    f = new Intl.NumberFormat(locale, options);
    cache.set(key, f);
  }
  return f;
}

/** 12900 → "12,900" (ko-KR) · "12.900" (de-DE) */
export function formatNumber(n: number, { locale, ...options }: NumberOptions): string {
  return formatter(locale, options).format(n);
}

/** 12900, KRW → "₩12,900". 금액은 통화의 기본 단위(원 · 엔 · 달러)로 받고, minor 면 가장 작은 단위 정수로 받는다 */
export function formatMoney(n: number, { locale, currency, currencyDisplay, minor, display, ...options }: MoneyOptions): string {
  if (!currency) throw new Error('formatMoney: currency 가 필요합니다 (예: KRW)');
  const f = formatter(locale, { ...options, currencyDisplay, style: 'currency', currency });
  const { minimumFractionDigits, maximumFractionDigits } = f.resolvedOptions();
  const value = minor ? n / 10 ** (maximumFractionDigits ?? 0) : n;
  // 사전이 있는 언어(ko · ja)에서만 — 그 밖의 언어는 기호 표기로 둔다
  const suffix = display === 'suffix' && /^(ko|ja)(?![a-z])/i.test(locale) ? UI_TEXT[builtinLocale(locale)].moneySuffix[currency] : undefined;
  if (suffix === undefined) return f.format(value);
  return `${formatNumber(value, { ...options, locale, minimumFractionDigits, maximumFractionDigits })}${suffix}`;
}

/** 0.23 → "23%". 비율(0~1)을 받는다 */
export function formatPercent(ratio: number, { locale, ...options }: PercentOptions): string {
  return formatter(locale, { ...options, style: 'percent' }).format(ratio);
}

const BYTE_UNITS = ['B', 'KB', 'MB', 'GB', 'TB'] as const;

/** 4812 → "4.7KB" · 2097152 → "2MB". 1024 단위, 10 보다 작으면 소수 한 자리. 단위는 언어와 상관없이 같고 숫자와 붙여 쓴다 */
export function formatBytes(bytes: number, { locale }: { locale: string }): string {
  let n = Math.max(0, bytes);
  let u = 0;
  while (n >= 1024 && u < BYTE_UNITS.length - 1) {
    n /= 1024;
    u++;
  }
  // 반올림하면 1024 가 되는 값(1023.96KB)은 다음 단위로 올린다
  if (u < BYTE_UNITS.length - 1 && Math.round(n) >= 1024) {
    n /= 1024;
    u++;
  }
  return `${formatter(locale, { maximumFractionDigits: u > 0 && n < 10 ? 1 : 0 }).format(n)}${BYTE_UNITS[u]}`;
}

// ── 가린 표시 — 목록에 개인정보를 그대로 보이지 않을 때. 원래 값은 서버가 주지 않는 것이 먼저고, 이것은 보여 주는 꼴만 맞춘다 ──

/** 'minji.kim@example.test' → 'mi***@…'. 앞부분이 세 글자 이하면 '***@…' (서버의 가린 이메일과 같은 꼴). domain 이면 도메인을 보인다 */
export function maskEmail(email: string, { domain = false }: { domain?: boolean } = {}): string {
  if (!email) return '';
  const at = email.lastIndexOf('@');
  const local = at < 0 ? email : email.slice(0, at);
  const head = Array.from(local).length > 3 ? Array.from(local).slice(0, 2).join('') : '';
  return at < 0 ? `${head}***` : `${head}***@${domain ? email.slice(at + 1) : '…'}`;
}

/**
 * '010-1234-5678' → '010-****-5678'. 묶음 자리가 아니라 숫자 차례로 가린다 — 「010 1234 56 78」 처럼 달리 끊어도 같은 숫자가 가려진다.
 * 휴대폰(01x, 10–11자리)은 앞 3 · 뒤 4, 그 밖은 뒤 4 자리만 남기고, 8자리보다 짧으면 모두 가린다. 내선(내선 · ext · x · #) 숫자는 모두 가린다
 */
export function maskPhone(phone: string): string {
  // 숫자는 \p{Nd} · \p{No} — 전각 · 아래위 첨자 · 동그라미 숫자도 가린다. 휴대폰 판단만 NFKC 로 바꾼 숫자로
  const DIGIT = /[\p{Nd}\p{No}]/gu;
  // 내선은 첫 표시부터 끝까지 — 그 안의 숫자는 모두 가린다
  const cut = phone.search(/내선|内線|ext|x|#/i);
  const main = cut < 0 ? phone : phone.slice(0, cut);
  const found = main.match(DIGIT) ?? [];
  const n = found.length;
  const digits = found.map((d) => d.normalize('NFKC')).join('');
  const keepTail = n >= 8 ? 4 : 0;
  const keepHead = keepTail && /^01\d/.test(digits) && (n === 10 || n === 11) ? 3 : 0;
  let k = 0;
  const masked = main.replace(DIGIT, (d) => (k++ < keepHead || k > n - keepTail ? d : '*'));
  return cut < 0 ? masked : masked + phone.slice(cut).replace(DIGIT, '*');
}

/** '홍길동' → '홍*동' · '홍길' → '홍*'. 첫 글자와 끝 글자만 남기고, 띄어 쓴 자리는 그대로 둔다. 합친 글자를 쪼개지 않게 언어를 받는다 */
export function maskName(name: string, { locale }: { locale: string }): string {
  const parts = graphemes(name, locale);
  const letters = parts.flatMap((g, i) => (/^\s+$/.test(g) ? [] : [i]));
  // 한 글자는 모두, 두 글자는 첫 글자만 남긴다
  const keep = new Set(letters.length < 2 ? [] : letters.length === 2 ? [letters[0]] : [letters[0], letters.at(-1)]);
  return parts.map((g, i) => (keep.has(i) || /^\s+$/.test(g) ? g : '*')).join('');
}
