'use client';
import { useId, useState, type KeyboardEvent } from 'react';
import { chartKey, niceTicks, SERIES_DASH, toneClass, TONE_ORDER, type ChartTone } from '../lib/chart.ts';
import { cn } from '../lib/cn.ts';
import { formatNumber } from '../lib/format.ts';
import { fill } from '../lib/uiText.ts';
import { useElementWidth } from '../lib/useElementWidth.ts';
import { useUiLocaleTag, useUiText } from '../theme/UiTextProvider.tsx';
import { ChartLegend } from './ChartLegend.tsx';
import { ChartTooltip } from './ChartTooltip.tsx';
import type { LineSeries } from './LineChart.tsx';

export interface BarDatum {
  label: string;
  value: number;
  /** 막대 하나만 다른 색으로 (예: 기준 미달) */
  tone?: ChartTone;
}

/** 막대 계열 — values 는 labels 와 같은 길이 */
export interface BarSeries {
  name: string;
  values: number[];
  tone?: ChartTone;
}

/** grouped = 칸 안에 계열을 나란히 · stacked = 한 막대에 계열을 쌓는다 */
export type BarLayout = 'grouped' | 'stacked';

export interface BarChartProps {
  label: string;
  /** 계열 하나짜리 막대. series 를 주면 쓰지 않는다 */
  data?: BarDatum[];
  /** 가로축 이름 — series · lines 와 함께 */
  labels?: string[];
  /** 여러 계열 막대 */
  series?: BarSeries[];
  /** 여러 계열을 놓는 방법. 기본 grouped */
  layout?: BarLayout;
  /** 같은 축에 겹쳐 그리는 선 (막대 + 선) — 칸 가운데를 잇는다 */
  lines?: LineSeries[];
  /** 범례를 계열마다 켜고 끄는 칩으로 */
  legend?: boolean;
  height?: number;
  format?: (n: number) => string;
  tone?: ChartTone;
  className?: string;
}

const PAD = { l: 44, r: 8, t: 12, b: 24 };
/** 묶음 막대 — 막대 하나의 기준 폭 · 막대 사이 틈 (px) */
const GROUP_BAR = 20;
const GROUP_GAP = 2;

/** 막대 그래프 — 막대를 가리키거나 ←→ 키로 고르면 값이 뜬다. 여러 계열은 나란히 · 쌓아서, 선을 겹쳐 그릴 수 있다 */
export function BarChart({ label, data, labels, series, layout = 'grouped', lines, legend = false, height = 200, format: formatProp, tone = 'accent', className }: BarChartProps) {
  const t = useUiText();
  const locale = useUiLocaleTag();
  const format = formatProp ?? ((n: number) => formatNumber(n, { locale, maximumFractionDigits: 1 }));
  const [ref, w] = useElementWidth<HTMLDivElement>();
  const [active, setActive] = useState<number | null>(null);
  const [hidden, setHidden] = useState<string[]>([]);
  const clipId = useId();
  // 계열 하나(data)면 예전 그대로 — 막대 하나하나의 tone, 값 하나짜리 말풍선과 표
  const multi = series !== undefined || lines !== undefined;
  const cats = labels ?? data?.map((d) => d.label) ?? [];
  const allBars = series
    ? series.map((s, i) => ({ name: s.name, values: s.values, tone: s.tone ?? TONE_ORDER[i % TONE_ORDER.length]!, at: undefined }))
    : [{ name: label, values: (data ?? []).map((d) => d.value), tone, at: (i: number) => data?.[i]?.tone }];
  const allLines = (lines ?? []).map((s, i) => ({ ...s, tone: s.tone ?? TONE_ORDER[(allBars.length + i) % TONE_ORDER.length]! }));
  const bars = hidden.length ? allBars.filter((s) => !hidden.includes(s.name)) : allBars;
  const shownLines = hidden.length ? allLines.filter((s) => !hidden.includes(s.name)) : allLines;
  const stacked = layout === 'stacked' && bars.length > 1;
  const n = cats.length;
  const sums = cats.map((_, i) => bars.reduce((a, s) => a + (s.values[i] ?? 0), 0));
  const top = Math.max(...(stacked ? sums : bars.flatMap((s) => s.values)), ...shownLines.flatMap((s) => s.values), 1);
  const ticks = niceTicks(0, top, 4);
  const hi = ticks[ticks.length - 1]!;
  const pw = Math.max(0, w - PAD.l - PAD.r);
  const ph = height - PAD.t - PAD.b;
  const band = n ? pw / n : 0;
  const k = bars.length;
  const grouped = !stacked && k > 1;
  const bw = grouped ? (Math.min(band * 0.8, k * GROUP_BAR + (k - 1) * GROUP_GAP) - (k - 1) * GROUP_GAP) / k : Math.min(32, band * 0.62);
  const cx = (i: number) => PAD.l + band * i + band / 2;
  const bx = (i: number, j: number) => (grouped ? cx(i) - (k * bw + (k - 1) * GROUP_GAP) / 2 + j * (bw + GROUP_GAP) : cx(i) - bw / 2);
  const y = (v: number) => PAD.t + ph - (v / hi) * ph;
  const stride = Math.max(1, Math.ceil(n / Math.max(1, Math.floor(pw / 48))));
  const items = [...allBars.map((s) => ({ name: s.name, tone: s.tone, kind: 'bar' as const })), ...allLines.map((s) => ({ name: s.name, tone: s.tone, kind: 'line' as const, dashed: s.dashed }))];

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') setActive(null);
    const next = chartKey(e.key, active, n);
    if (next === undefined) return;
    e.preventDefault();
    setActive(next);
  };
  const dim = (i: number) => cn('transition-opacity duration-fast ease-standard', active !== null && active !== i && 'opacity-60');

  return (
    <div className={cn('min-w-0', className)}>
      {(legend || items.length > 1) && <ChartLegend label={label} items={items} {...(legend ? { hidden, onHiddenChange: setHidden } : {})} />}
      <div
        ref={ref}
        role="img"
        aria-label={fill(t.barHint, { label })}
        tabIndex={0}
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          const i = Math.floor((e.clientX - r.left - PAD.l) / (band || 1));
          setActive(i >= 0 && i < n ? i : null);
        }}
        onPointerLeave={() => setActive(null)}
        onKeyDown={onKey}
        onBlur={() => setActive(null)}
        className="relative w-full rounded-sm outline-offset-2 focus-visible:outline-2 focus-visible:outline-focus"
        style={{ height }}
      >
        {w > 0 && (
          <svg width={w} height={height} className="block" aria-hidden>
            {ticks.map((t) => (
              <g key={t}>
                <line x1={PAD.l} x2={w - PAD.r} y1={y(t)} y2={y(t)} className="stroke-border" strokeDasharray={t === 0 ? undefined : '2 3'} />
                <text x={PAD.l - 8} y={y(t)} dy="0.32em" textAnchor="end" className="fill-text-subtle text-caption tabular-nums">
                  {format(t)}
                </text>
              </g>
            ))}
            {cats.map((c, i) => (
              <g key={i}>
                {active === i && <rect x={PAD.l + band * i + 2} y={PAD.t} width={Math.max(0, band - 4)} height={ph} rx={4} className="fill-surface-2" />}
                {stacked ? (
                  // 쌓은 막대는 전체를 한 번만 둥글게 자르고, 조각 사이는 1px 틈으로 가른다
                  <g data-stack>
                    <clipPath id={`${clipId}-${i}`}>
                      <rect x={bx(i, 0)} y={y(sums[i]!)} width={bw} height={Math.max(0, PAD.t + ph - y(sums[i]!))} rx={Math.min(3, bw / 2)} />
                    </clipPath>
                    <g clipPath={`url(#${clipId}-${i})`} className={dim(i)}>
                      {bars.map((s, j) => {
                        const base = bars.slice(0, j).reduce((a, b) => a + (b.values[i] ?? 0), 0);
                        const v = s.values[i] ?? 0;
                        const gap = bars.slice(j + 1).some((b) => (b.values[i] ?? 0) > 0) ? 1 : 0;
                        return <rect key={s.name} x={bx(i, 0)} y={y(base + v) + gap} width={bw} height={Math.max(0, y(base) - y(base + v) - gap)} className={toneClass[s.tone].fill} />;
                      })}
                    </g>
                  </g>
                ) : (
                  bars.map((s, j) => {
                    const v = s.values[i] ?? 0;
                    return (
                      <rect
                        key={s.name}
                        x={bx(i, j)}
                        y={y(v)}
                        width={bw}
                        height={Math.max(0, PAD.t + ph - y(v))}
                        rx={Math.min(3, bw / 2)}
                        className={cn(toneClass[s.at?.(i) ?? s.tone].fill, dim(i))}
                      />
                    );
                  })
                )}
                {(i === n - 1 || (i % stride === 0 && n - 1 - i >= stride * 0.6)) && (
                  <text x={cx(i)} y={height - 6} textAnchor="middle" className="fill-text-subtle text-caption">
                    {c}
                  </text>
                )}
              </g>
            ))}
            {shownLines.map((s) => (
              <polyline
                key={s.name}
                points={s.values.map((v, i) => `${cx(i)},${y(v)}`).join(' ')}
                fill="none"
                strokeWidth={2}
                strokeLinejoin="round"
                strokeLinecap="round"
                strokeDasharray={s.dashed ? SERIES_DASH : undefined}
                className={toneClass[s.tone].stroke}
              />
            ))}
            {active !== null &&
              shownLines.map((s) => <circle key={s.name} cx={cx(active)} cy={y(s.values[active] ?? 0)} r={4} strokeWidth={2} className={cn('fill-surface', toneClass[s.tone].stroke)} />)}
          </svg>
        )}
        {active !== null && cats[active] !== undefined && !multi && (
          <ChartTooltip x={cx(active)} y={Math.max(0, y(allBars[0]!.values[active] ?? 0) - 56)} width={w} title={cats[active]}>
            <span className="font-semibold tabular-nums">{format(allBars[0]!.values[active] ?? 0)}</span>
          </ChartTooltip>
        )}
        {active !== null && cats[active] !== undefined && multi && (
          <ChartTooltip x={cx(active)} y={PAD.t} width={w} title={cats[active]}>
            {[...bars, ...shownLines].map((s) => (
              <span key={s.name} className="flex items-center gap-1.5">
                <span className={cn('size-2 rounded-full', toneClass[s.tone].bg)} />
                <span className="text-text-muted">{s.name}</span>
                <span className="ml-auto pl-3 font-semibold tabular-nums">{format(s.values[active] ?? 0)}</span>
              </span>
            ))}
            {stacked && (
              <span className="flex items-center gap-1.5 border-t border-border pt-0.5">
                <span className="text-text-muted">{t.chartTotal}</span>
                <span className="ml-auto pl-3 font-semibold tabular-nums">{format(sums[active] ?? 0)}</span>
              </span>
            )}
          </ChartTooltip>
        )}
      </div>
      {/* 표는 1px 로 줄지 않아 바깥 칸(overflow 를 가린 카드)이 넘친 것처럼 커진다 — 가리는 상자 안에 둔다 */}
      <div className="sr-only">
        <table>
          <caption>{label}</caption>
          {multi && (
            <thead>
              <tr>
                <th scope="col">{t.chartItem}</th>
                {[...allBars, ...allLines].map((s) => (
                  <th key={s.name} scope="col">
                    {s.name}
                  </th>
                ))}
              </tr>
            </thead>
          )}
          <tbody>
            {cats.map((c, i) => (
              <tr key={i}>
                <th scope="row">{c}</th>
                {(multi ? [...allBars, ...allLines] : allBars).map((s) => (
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
