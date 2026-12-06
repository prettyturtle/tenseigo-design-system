'use client';
import { ArrowDown } from 'lucide-react';
import { useState, type KeyboardEvent } from 'react';
import { Icon } from '../icons/Icon.tsx';
import { chartKey, toneClass, type ChartTone } from '../lib/chart.ts';
import { cn } from '../lib/cn.ts';
import { formatNumber, formatPercent } from '../lib/format.ts';
import { fill } from '../lib/uiText.ts';
import { useElementWidth } from '../lib/useElementWidth.ts';
import { useUiLocaleTag, useUiText } from '../theme/UiTextProvider.tsx';
import { ChartTooltip } from './ChartTooltip.tsx';


export interface FunnelStep {
  label: string;
  value: number;
}

export interface FunnelRate extends FunnelStep {
  /** 막대 길이 (가장 큰 단계 = 1) */
  ratio: number;
  /** 첫 단계 대비 · 바로 앞 단계 대비 (0~1). 나눌 수가 0 이면 null */
  fromFirst: number | null;
  fromPrev: number | null;
}

/** 단계마다 막대 길이와 전환율 — 첫 단계는 fromPrev 가 없다(null) */
export function funnelRates(steps: readonly FunnelStep[]): FunnelRate[] {
  const max = Math.max(0, ...steps.map((s) => s.value));
  const first = steps[0]?.value ?? 0;
  return steps.map((s, i) => {
    const prev = i > 0 ? steps[i - 1]!.value : 0;
    return {
      ...s,
      ratio: max > 0 ? Math.max(0, s.value) / max : 0,
      fromFirst: first > 0 ? s.value / first : null,
      fromPrev: i > 0 && prev > 0 ? s.value / prev : null,
    };
  });
}

export interface FunnelChartProps {
  /** 읽어 주는 이름 — 아래 숨은 표의 제목도 된다 */
  label: string;
  /** 위에서 아래로 (가입 → 첫 수업 → 결제) */
  steps: FunnelStep[];
  /** 수 글자 (기본: 화면 언어로 자릿수 쉼표) */
  format?: (n: number) => string;
  /** 비율 글자 (기본: 화면 언어로 소수 한 자리 %) */
  formatRate?: (ratio: number) => string;
  tone?: ChartTone;
  className?: string;
}

/**
 * 깔때기 그래프 — 단계마다 가로 막대와 수, 단계 사이에 바로 앞 단계 대비 전환율. 막대를 가리키거나 ↑↓ 키로 고르면 값이 뜬다.
 * 색만으로 읽히지 않게 수와 비율을 글자로 함께 두고, 같은 내용을 숨은 표로도 둔다
 */
export function FunnelChart({ label, steps, format, formatRate, tone = 'accent', className }: FunnelChartProps) {
  const t = useUiText();
  const locale = useUiLocaleTag();
  const num = format ?? ((n: number) => formatNumber(n, { locale, maximumFractionDigits: 1 }));
  const pct = formatRate ?? ((r: number) => formatPercent(r, { locale, maximumFractionDigits: 1 }));
  const rate = (r: number | null) => (r === null ? t.descEmpty : pct(r));
  const [ref, w] = useElementWidth<HTMLDivElement>();
  const [active, setActive] = useState<number | null>(null);
  const [tip, setTip] = useState({ x: 0, y: 0, above: 0 });
  const rows = funnelRates(steps);
  const n = rows.length;

  const point = (i: number) => {
    const el = ref.current?.querySelector<HTMLElement>(`[data-step="${i}"]`);
    if (!el || !ref.current) return;
    const box = ref.current.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    setTip({ x: r.left - box.left + r.width / 2, y: r.bottom - box.top + 4, above: r.top - box.top - 4 });
  };
  const pick = (i: number | null) => {
    setActive(i);
    if (i !== null) point(i);
  };
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') setActive(null);
    const next = chartKey(e.key, active, n, 'xy');
    if (next === undefined) return;
    e.preventDefault();
    pick(next);
  };
  const cur = active !== null ? rows[active] : undefined;

  return (
    <div className={cn('min-w-0', className)}>
      <div
        ref={ref}
        role="img"
        aria-label={fill(t.funnelHint, { label })}
        tabIndex={0}
        onKeyDown={onKey}
        onBlur={() => setActive(null)}
        onPointerLeave={() => setActive(null)}
        className="relative flex w-full flex-col rounded-sm outline-offset-2 focus-visible:outline-2 focus-visible:outline-focus"
      >
        {rows.map((s, i) => (
          <div key={i} className="flex flex-col" onPointerMove={() => active !== i && pick(i)}>
            {i > 0 && (
              <div aria-hidden className="flex items-center gap-1 py-1 pl-1 text-caption text-text-muted">
                <Icon icon={ArrowDown} size={16} className="shrink-0 text-text-subtle" />
                <span className="tabular-nums">{rate(s.fromPrev)}</span>
              </div>
            )}
            <div aria-hidden className="flex items-baseline justify-between gap-3 pb-1 text-label">
              <span className="min-w-0 truncate text-text">{s.label}</span>
              <span className="shrink-0 tabular-nums">
                <span className="font-semibold text-text">{num(s.value)}</span>
                <span className="ml-2 text-caption text-text-subtle">{rate(s.fromFirst)}</span>
              </span>
            </div>
            <div aria-hidden className={cn('h-6 w-full rounded-sm bg-surface-2 transition-colors duration-fast ease-standard', active === i && 'ring-1 ring-border-strong')}>
              <div
                data-step={i}
                className={cn('h-full rounded-sm transition-opacity duration-fast ease-standard', toneClass[tone].bg, active !== null && active !== i && 'opacity-60')}
                style={{ width: `${s.ratio * 100}%` }}
              />
            </div>
          </div>
        ))}
        {cur && w > 0 && (
          <ChartTooltip x={tip.x} y={tip.y} above={tip.above} width={w} title={cur.label}>
            <span className="font-semibold tabular-nums">{num(cur.value)}</span>
            {cur.fromPrev !== null && (
              <span className="tabular-nums">
                {t.funnelFromPrev} {rate(cur.fromPrev)}
              </span>
            )}
            <span className="tabular-nums">
              {t.funnelFromFirst} {rate(cur.fromFirst)}
            </span>
          </ChartTooltip>
        )}
      </div>
      {/* 표는 1px 로 줄지 않아 바깥 칸이 넘친 것처럼 커진다 — 가리는 상자 안에 둔다 (BarChart 와 같다) */}
      <div className="sr-only">
        <table>
          <caption>{label}</caption>
          <thead>
            <tr>
              <th scope="col">{t.funnelStep}</th>
              <th scope="col">{t.funnelValue}</th>
              <th scope="col">{t.funnelFromPrev}</th>
              <th scope="col">{t.funnelFromFirst}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((s, i) => (
              <tr key={i}>
                <th scope="row">{s.label}</th>
                <td>{num(s.value)}</td>
                <td>{rate(s.fromPrev)}</td>
                <td>{rate(s.fromFirst)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
