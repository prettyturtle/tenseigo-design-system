'use client';
import { cn } from '../lib/cn.ts';
import { formatMoney } from '../lib/format.ts';
import { fill } from '../lib/uiText.ts';
import { useUiLocaleTag, useUiText } from '../theme/UiTextProvider.tsx';

export type PriceSize = 'sm' | 'md' | 'lg';

export interface PriceProps {
  /** 파는 값 — 통화의 기본 단위(원 · 엔 · 달러) */
  amount: number;
  /** 정가 — 판매가보다 클 때만 줄 그어 보이고 할인율을 센다 */
  original?: number;
  /** 통화 (기본 KRW) */
  currency?: string;
  /** 숫자 글자 언어. 기본은 UiTextProvider 의 언어 — 서버와 브라우저가 같은 글자를 그린다 */
  locale?: string;
  /** 정가가 있을 때 할인율을 보인다 (기본 true) */
  showDiscount?: boolean;
  /** 「9,900원부터」 — 옵션마다 값이 다를 때 가장 싼 값 */
  from?: boolean;
  /** 단위 가격 줄 — 「100g당 1,290원」 */
  unit?: { amount: number; per: string };
  /** sm = 카드 · md = 목록 · lg = 상세 */
  size?: PriceSize;
  className?: string;
}

/** 정가 대비 깎인 비율(정수 %, 내림 — 실제보다 크게 보이지 않게). 할인이 아니면 0 */
export function discountPercent(amount: number, original: number | undefined): number {
  if (!original || original <= 0 || amount >= original) return 0;
  // 1 - a/o 를 먼저 하면 0.1 같은 값이 0.0999… 로 떨어져 10% 가 9% 가 된다 — 깎인 금액 × 100 을 먼저 곱한다
  return Math.floor(((original - amount) * 100) / original + 1e-9);
}

const sizes: Record<PriceSize, { main: string; sub: string }> = {
  sm: { main: 'text-body', sub: 'text-caption' },
  md: { main: 'text-headline', sub: 'text-caption' },
  lg: { main: 'text-title', sub: 'text-body' },
};

/**
 * 가격 — 할인율 · 판매가 · 줄 그은 정가, 아래에 단위 가격. 줄 긋기는 화면 읽기가 읽지 않으므로 「판매가」 · 「정가」 이름을 숨겨 붙인다.
 * 할인율은 보이는 「23%」 대신 「23% 할인」으로 읽는다.
 */
export function Price({ amount, original, currency = 'KRW', locale, showDiscount = true, from = false, unit, size = 'md', className }: PriceProps) {
  const t = useUiText();
  const tag = useUiLocaleTag();
  const money = (n: number) => formatMoney(n, { locale: locale ?? tag, currency, display: 'suffix' });
  const struck = original !== undefined && original > amount;
  const pct = struck && showDiscount ? discountPercent(amount, original) : 0;
  const s = sizes[size];
  const sale = money(amount);
  return (
    <span className={cn('inline-flex min-w-0 flex-col tabular-nums', className)}>
      <span className="inline-flex flex-wrap items-baseline gap-x-2">
        {pct > 0 && (
          <span className={cn(s.main, 'font-bold text-accent-strong')}>
            <span aria-hidden>{pct}%</span>
            <span className="sr-only">{fill(t.priceDiscount, { n: pct })}</span>
          </span>
        )}
        <span className={cn(s.main, 'font-bold text-text')}>
          {struck && <span className="sr-only">{t.priceSale} </span>}
          {from ? fill(t.priceFrom, { price: sale }) : sale}
        </span>
        {struck && (
          <s className={cn(s.sub, 'text-text-subtle line-through')}>
            <span className="sr-only">{t.priceOriginal} </span>
            {money(original)}
          </s>
        )}
      </span>
      {unit && <span className="text-caption text-text-muted">{fill(t.priceUnit, { per: unit.per, price: money(unit.amount) })}</span>}
    </span>
  );
}
