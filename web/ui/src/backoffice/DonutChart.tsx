'use client';
import { useState } from 'react';
import { toneClass, TONE_ORDER, type ChartTone } from '../lib/chart.ts';
import { cn } from '../lib/cn.ts';
import { formatNumber } from '../lib/format.ts';
import { fill } from '../lib/uiText.ts';
import { useUiLocaleTag, useUiText } from '../theme/UiTextProvider.tsx';

export interface DonutDatum {
  label: string;
  value: number;
  tone?: ChartTone;
}

export interface DonutChartProps {
  label: string;
  data: DonutDatum[];
  /** 가운데 큰 글자. 기본은 합계 */
  centerValue?: string;
  /** 가운데 작은 글자 (예: 전체 장면) */
  centerLabel?: string;
  /** 지름 (px) */
  size?: number;
  format?: (n: number) => string;
  className?: string;
}

/** 도넛 그래프 + 범례. 범례 항목에 포커스하거나 올리면 그 조각이 도드라진다 */
export function DonutChart({ label, data, centerValue, centerLabel, size = 152, format: formatProp, className }: DonutChartProps) {
  const t = useUiText();
  const locale = useUiLocaleTag();
  const format = formatProp ?? ((n: number) => formatNumber(n, { locale, maximumFractionDigits: 1 }));
  const [active, setActive] = useState<number | null>(null);
  const total = data.reduce((a, d) => a + d.value, 0);
  const stroke = 18;
  const r = (size - stroke) / 2;
  const gap = data.filter((d) => d.value > 0).length > 1 ? 0.8 : 0;
  let offset = 0;
  const tone = (d: DonutDatum, i: number) => d.tone ?? TONE_ORDER[i % TONE_ORDER.length]!;
  const pct = (v: number) => (total ? (v / total) * 100 : 0);
  const shown = active !== null ? data[active] : undefined;

  return (
    <div className={cn('flex flex-wrap items-center gap-6', className)}>
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={`${label}: ${data.map((d) => `${d.label} ${format(d.value)}`).join(', ')}`} className="-rotate-90">
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} className="stroke-surface-2" />
          {data.map((d, i) => {
            const p = pct(d.value);
            const seg = (
              <circle
                key={i}
                cx={size / 2}
                cy={size / 2}
                r={r}
                fill="none"
                pathLength={100}
                strokeWidth={stroke}
                strokeDasharray={`${Math.max(0, p - gap)} ${100 - Math.max(0, p - gap)}`}
                strokeDashoffset={-offset}
                className={cn(toneClass[tone(d, i)].stroke, 'transition-opacity duration-fast ease-standard', active !== null && active !== i && 'opacity-35')}
              />
            );
            offset += p;
            return p > 0 ? seg : null;
          })}
        </svg>
        <div aria-hidden className="absolute inset-0 grid place-content-center text-center">
          <span className="text-headline font-bold tabular-nums">{shown ? `${Math.round(pct(shown.value))}%` : (centerValue ?? format(total))}</span>
          <span className="block w-24 truncate text-caption text-text-muted">{shown ? shown.label : centerLabel}</span>
        </div>
      </div>
      <ul className="flex min-w-40 flex-1 flex-col gap-1" aria-label={fill(t.legendOf, { label })}>
        {data.map((d, i) => (
          <li
            key={i}
            tabIndex={0}
            onPointerEnter={() => setActive(i)}
            onPointerLeave={() => setActive(null)}
            onFocus={() => setActive(i)}
            onBlur={() => setActive(null)}
            className={cn(
              'flex h-8 items-center gap-2 rounded-sm px-2 text-caption outline-offset-1 transition-colors duration-fast ease-standard focus-visible:outline-2 focus-visible:outline-focus',
              active === i && 'bg-surface-2',
            )}
          >
            <span className={cn('size-2.5 shrink-0 rounded-full', toneClass[tone(d, i)].bg)} />
            <span className="min-w-0 flex-1 truncate">{d.label}</span>
            <span className="font-semibold tabular-nums">{format(d.value)}</span>
            <span className="w-10 text-right text-text-muted tabular-nums">{Math.round(pct(d.value))}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
