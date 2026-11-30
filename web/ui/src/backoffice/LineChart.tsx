'use client';
import { useId, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { chartKey, niceTicks, SERIES_DASH, stackValues, toneClass, TONE_ORDER, type ChartTone } from '../lib/chart.ts';
import { cn } from '../lib/cn.ts';
import { formatNumber } from '../lib/format.ts';
import { fill } from '../lib/uiText.ts';
import { useElementWidth } from '../lib/useElementWidth.ts';
import { useUiLocaleTag, useUiText } from '../theme/UiTextProvider.tsx';
import { ChartLegend } from './ChartLegend.tsx';
import { ChartTooltip } from './ChartTooltip.tsx';

export interface LineSeries {
  name: string;
  values: number[];
  tone?: ChartTone;
  /** 점선 — 지난 기간처럼 견주기만 하는 계열 */
  dashed?: boolean;
}

export interface LineChartProps {
  /** 읽어 주는 이름 (예: 최근 14일 활성 학습자) */
  label: string;
  /** 가로축 이름 — values 와 같은 길이 */
  labels: string[];
  series: LineSeries[];
  /** 그래프 높이 (px). 너비는 부모를 따른다 */
  height?: number;
  format?: (n: number) => string;
  /** 첫 계열 아래를 옅게 채운다. 기본: 계열이 하나면 true. 'stacked' 면 계열을 차례로 쌓아 계열마다 칠한다(합이 곧 맨 위 선) */
  area?: boolean | 'stacked';
  /** 범례를 계열마다 켜고 끄는 칩으로 — 끈 계열은 그래프와 말풍선에서 빠지고 눈금이 남은 계열에 맞춰진다 */
  legend?: boolean;
  className?: string;
}

const PAD = { l: 44, r: 12, t: 12, b: 24 };

/** 선 그래프 — 마우스를 올리거나 ←→ 키로 지점을 고르면 값이 뜬다. 읽기 프로그램에는 같은 값을 표로 준다 */
export function LineChart({ label, labels, series: allSeries, height = 200, format: formatProp, area, legend = false, className }: LineChartProps) {
  const t = useUiText();
  const locale = useUiLocaleTag();
  const format = formatProp ?? ((n: number) => formatNumber(n, { locale, maximumFractionDigits: 1 }));
  const [ref, w] = useElementWidth<HTMLDivElement>();
  const [active, setActive] = useState<number | null>(null);
  const [hidden, setHidden] = useState<string[]>([]);
  const gradId = useId();
  const n = labels.length;
  // 색은 받은 차례로 정해 두어 계열을 꺼도 다른 계열의 색이 바뀌지 않는다
  const tones = new Map(allSeries.map((s, i) => [s.name, s.tone ?? TONE_ORDER[i % TONE_ORDER.length]!]));
  const series = hidden.length ? allSeries.filter((s) => !hidden.includes(s.name)) : allSeries;
  const stacked = area === 'stacked';
  const tops = stacked ? stackValues(series.map((s) => s.values), n) : series.map((s) => s.values);
  const all = tops.flat();
  const ticks = niceTicks(Math.min(0, ...all), Math.max(...all, 1), 4);
  const lo = ticks[0]!;
  const hi = ticks[ticks.length - 1]!;
  const pw = Math.max(0, w - PAD.l - PAD.r);
  const ph = height - PAD.t - PAD.b;
  const x = (i: number) => PAD.l + (n > 1 ? (i * pw) / (n - 1) : pw / 2);
  const y = (v: number) => PAD.t + ph - ((v - lo) / (hi - lo || 1)) * ph;
  const stride = Math.max(1, Math.ceil(n / Math.max(1, Math.floor(pw / 64))));
  const tone = (s: LineSeries) => tones.get(s.name)!;
  const fillArea = !stacked && (area ?? allSeries.length === 1);

  const pick = (e: PointerEvent<HTMLDivElement>) => {
    if (n === 0) return;
    const r = e.currentTarget.getBoundingClientRect();
    const i = Math.round(((e.clientX - r.left - PAD.l) / (pw || 1)) * (n - 1));
    setActive(Math.min(n - 1, Math.max(0, i)));
  };
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (n === 0) return;
    if (e.key === 'Escape') setActive(null);
    const next = chartKey(e.key, active, n);
    if (next === undefined) return;
    e.preventDefault();
    setActive(next);
  };

  return (
    <div className={cn('min-w-0', className)}>
      {(legend || allSeries.length > 1) && (
        <ChartLegend
          label={label}
          items={allSeries.map((s) => ({ name: s.name, tone: tone(s), kind: 'line', dashed: s.dashed }))}
          {...(legend ? { hidden, onHiddenChange: setHidden } : {})}
        />
      )}
      <div
        ref={ref}
        role="img"
        aria-label={fill(t.lineHint, { label })}
        tabIndex={0}
        onPointerMove={pick}
        onPointerLeave={() => setActive(null)}
        onKeyDown={onKey}
        onBlur={() => setActive(null)}
        className="relative w-full rounded-sm outline-offset-2 focus-visible:outline-2 focus-visible:outline-focus"
        style={{ height }}
      >
        {w > 0 && (
          <svg width={w} height={height} className="block overflow-visible" aria-hidden>
            <defs>
              <linearGradient id={gradId} x1="0" x2="0" y1="0" y2="1">
                <stop offset="0" stopColor="currentColor" stopOpacity={0.16} />
                <stop offset="1" stopColor="currentColor" stopOpacity={0} />
              </linearGradient>
            </defs>
            {ticks.map((t) => (
              <g key={t}>
                <line x1={PAD.l} x2={w - PAD.r} y1={y(t)} y2={y(t)} className="stroke-border" strokeDasharray={t === lo ? undefined : '2 3'} />
                <text x={PAD.l - 8} y={y(t)} dy="0.32em" textAnchor="end" className="fill-text-subtle text-caption tabular-nums">
                  {format(t)}
                </text>
              </g>
            ))}
            {labels.map((l, i) =>
              i === n - 1 || (i % stride === 0 && n - 1 - i >= stride * 0.6) ? (
                <text key={i} x={x(i)} y={height - 6} textAnchor={n === 1 ? 'middle' : i === 0 ? 'start' : i === n - 1 ? 'end' : 'middle'} className="fill-text-subtle text-caption">
                  {l}
                </text>
              ) : null,
            )}
            {fillArea && series[0] && (
              <path
                className={toneClass[tone(series[0])].text}
                fill={`url(#${gradId})`}
                d={`M${x(0)},${y(lo)} ${series[0].values.map((v, i) => `L${x(i)},${y(v)}`).join(' ')} L${x(n - 1)},${y(lo)}Z`}
              />
            )}
            {/* 쌓은 칠 — 계열의 아래 경계(앞 계열의 합)와 위 경계(이 계열까지의 합) 사이 */}
            {stacked &&
              series.map((s, si) => {
                const top = tops[si]!;
                const bottom = tops[si - 1];
                const upper = top.map((v, i) => `${x(i)},${y(v)}`).join(' L');
                const lower = labels.map((_, i) => `${x(n - 1 - i)},${y(bottom?.[n - 1 - i] ?? 0)}`).join(' L');
                return <path key={s.name} data-stack className={toneClass[tone(s)].text} fill="currentColor" fillOpacity={0.16} d={`M${upper} L${lower}Z`} />;
              })}
            {series.map((s, si) => (
              <polyline
                key={s.name}
                points={tops[si]!.map((v, i) => `${x(i)},${y(v)}`).join(' ')}
                fill="none"
                strokeWidth={2}
                strokeLinejoin="round"
                strokeLinecap="round"
                strokeDasharray={s.dashed ? SERIES_DASH : undefined}
                className={toneClass[tone(s)].stroke}
              />
            ))}
            {active !== null && (
              <g>
                <line x1={x(active)} x2={x(active)} y1={PAD.t} y2={PAD.t + ph} className="stroke-border-strong" />
                {series.map((s, si) => (
                  <circle key={s.name} cx={x(active)} cy={y(tops[si]![active] ?? 0)} r={4} strokeWidth={2} className={cn('fill-surface', toneClass[tone(s)].stroke)} />
                ))}
              </g>
            )}
          </svg>
        )}
        {active !== null && (
          <ChartTooltip x={x(active)} y={PAD.t} width={w} title={labels[active] ?? ''}>
            {series.map((s) => (
              <span key={s.name} className="flex items-center gap-1.5">
                <span className={cn('size-2 rounded-full', toneClass[tone(s)].bg)} />
                <span className="text-text-muted">{s.name}</span>
                <span className="ml-auto pl-3 font-semibold tabular-nums">{format(s.values[active] ?? 0)}</span>
              </span>
            ))}
            {stacked && series.length > 1 && (
              <span className="flex items-center gap-1.5 border-t border-border pt-0.5">
                <span className="text-text-muted">{t.chartTotal}</span>
                <span className="ml-auto pl-3 font-semibold tabular-nums">{format(tops.at(-1)![active] ?? 0)}</span>
              </span>
            )}
          </ChartTooltip>
        )}
      </div>
      {/* 표는 1px 로 줄지 않아 바깥 칸(overflow 를 가린 카드)이 넘친 것처럼 커진다 — 가리는 상자 안에 둔다 */}
      <div className="sr-only">
        <table>
          <caption>{label}</caption>
          <thead>
            <tr>
              <th scope="col">{t.chartItem}</th>
              {allSeries.map((s) => (
                <th key={s.name} scope="col">
                  {s.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {labels.map((l, i) => (
              <tr key={i}>
                <th scope="row">{l}</th>
                {allSeries.map((s) => (
                  <td key={s.name}>{format(s.values[i] ?? 0)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
