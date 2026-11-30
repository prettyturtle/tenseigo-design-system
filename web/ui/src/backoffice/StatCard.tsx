'use client';
import { TrendingDown, TrendingUp } from 'lucide-react';
import type { HTMLAttributes, ReactNode } from 'react';
import { Icon } from '../icons/Icon.tsx';
import { cn } from '../lib/cn.ts';
import { formatNumber } from '../lib/format.ts';
import { useUiText } from '../theme/UiTextProvider.tsx';
import { Sparkline } from './Sparkline.tsx';

export interface StatCardProps extends HTMLAttributes<HTMLDivElement> {
  label: string;
  /** 보여 줄 값 — 숫자면 천 단위 쉼표를 넣는다 */
  value: number | string;
  /** 변화량 (예: 4.2 → +4.2%). 0 이면 변화 없음 */
  delta?: number;
  /** 변화량 단위. 비율의 차이는 '%p' */
  deltaUnit?: '%' | '%p' | '';
  /** 변화량 뒤에 붙는 말 (예: 지난주 대비) */
  deltaLabel?: string;
  /** 줄어드는 게 좋은 지표 (예: 검수 대기, 실패율) — 색을 뒤집는다 */
  invert?: boolean;
  /** 변화량 대신 보여 줄 보조 설명 */
  hint?: ReactNode;
  /** 작은 추세선 값 */
  trend?: number[];
  /** 값을 불러오는 중 — 자리는 그대로 두고 값만 흐리게 가린다 */
  loading?: boolean;
}

// 백오피스는 한국어 화면만 있다
const fmt = (n: number) => formatNumber(n, { locale: 'ko-KR', maximumFractionDigits: 1 });

/** 숫자 카드 — 이름, 큰 값, 변화량, 추세선. 값이 바뀌어도 카드 높이가 같다 */
export function StatCard({ label, value, delta, deltaUnit = '%', deltaLabel, invert = false, hint, trend, loading = false, className, ...rest }: StatCardProps) {
  const t = useUiText();
  // 화면에 보이는 값(소수 첫째 자리) 기준으로 방향을 정한다 — +0% 에 초록 화살표가 붙지 않게
  const shown = delta === undefined ? 0 : Math.round(Math.abs(delta) * 10) / 10;
  const dir = delta === undefined || shown === 0 ? 0 : delta > 0 ? 1 : -1;
  const good = invert ? dir < 0 : dir > 0;
  const deltaText = delta === undefined ? '' : `${dir > 0 ? '+' : dir < 0 ? '−' : '±'}${fmt(Math.abs(delta))}${deltaUnit}`;
  return (
    <div
      {...rest}
      aria-busy={loading || undefined}
      className={cn('flex min-w-0 flex-col rounded-md bg-surface px-4 py-3.5 shadow-[inset_0_0_0_1px_var(--color-border)]', className)}
    >
      <div className="flex min-h-6 items-start justify-between gap-3">
        <span className="min-w-0 truncate text-caption text-text-muted">{label}</span>
        {trend && trend.length > 1 && <Sparkline values={trend} tone={dir === 0 ? 'accent' : good ? 'accent' : 'danger'} />}
      </div>
      <div className="relative mt-1">
        <span className={cn('block truncate text-title font-bold tabular-nums transition-opacity duration-fast ease-standard', loading && 'opacity-0')}>
          {typeof value === 'number' ? fmt(value) : value}
        </span>
        {loading && <span aria-hidden className="absolute inset-y-1.5 left-0 w-2/3 animate-pulse rounded-sm bg-surface-2 reduced:animate-none" />}
      </div>
      <div className="mt-0.5 flex min-h-4 items-center gap-1 text-caption">
        {delta !== undefined ? (
          <>
            <span className={cn('inline-flex items-center gap-0.5 font-semibold tabular-nums', dir === 0 ? 'text-text-muted' : good ? 'text-success' : 'text-danger')}>
              {dir !== 0 && <Icon icon={dir > 0 ? TrendingUp : TrendingDown} size="sm" />}
              <span className="sr-only">{`${dir > 0 ? t.statUp : dir < 0 ? t.statDown : t.statFlat} `}</span>
              {deltaText}
            </span>
            {deltaLabel && <span className="truncate text-text-muted">{deltaLabel}</span>}
          </>
        ) : (
          hint && <span className="truncate text-text-muted">{hint}</span>
        )}
      </div>
    </div>
  );
}
