'use client';
import { useState, type KeyboardEvent, type PointerEvent } from 'react';
import { chartKey, niceTicks, toneClass, TONE_ORDER, type ChartTone } from '../lib/chart.ts';
import { cn } from '../lib/cn.ts';
import { formatNumber } from '../lib/format.ts';
import { fill } from '../lib/uiText.ts';
import { useElementWidth } from '../lib/useElementWidth.ts';
import { useUiLocaleTag, useUiText } from '../theme/UiTextProvider.tsx';
import { ChartLegend } from './ChartLegend.tsx';
import { ChartTooltip } from './ChartTooltip.tsx';

export interface ScatterPoint {
  x: number;
  y: number;
  /** 말풍선 제목 · 숨은 표의 줄 이름 (예: 학습자 이름) */
  label?: string;
}

export interface ScatterSeries {
  name: string;
  points: ScatterPoint[];
  tone?: ChartTone;
}

/** 키보드로 지날 차례 — 모든 계열의 점을 x, 같으면 y 순서로 */
export function scatterOrder<S extends { name: string; points: ScatterPoint[] }>(series: readonly S[]): { series: S; point: ScatterPoint }[] {
  return series.flatMap((s) => s.points.map((point) => ({ series: s, point }))).sort((a, b) => a.point.x - b.point.x || a.point.y - b.point.y);
}

/** 화면 좌표(px)에서 radius 안의 가장 가까운 점 번호. 없으면 null */
export function nearestPoint(points: readonly { px: number; py: number }[], x: number, y: number, radius: number): number | null {
  let best: number | null = null;
  let dist = radius * radius;
  points.forEach((p, i) => {
    const d = (p.px - x) ** 2 + (p.py - y) ** 2;
    if (d <= dist) {
      dist = d;
      best = i;
    }
  });
  return best;
}

export interface ScatterChartProps {
  /** 읽어 주는 이름 — 숨은 표의 제목도 된다 */
  label: string;
  series: ScatterSeries[];
  /** 가로축 · 세로축 이름 (예: 학습 시간(분) · 정답률(%)) */
  xLabel: string;
  yLabel: string;
  /** 높이 (px). 너비는 부모를 따른다 */
  height?: number;
  formatX?: (n: number) => string;
  formatY?: (n: number) => string;
  /** 범례를 계열마다 켜고 끄는 칩으로 (LineChart 와 같다) */
  legend?: boolean;
  className?: string;
}

const PAD = { l: 44, r: 12, t: 20, b: 40 };
/** 포인터가 이만큼 가까우면 그 점을 고른다 (px) */
const HIT = 24;

/**
 * 점 그래프 — 두 수의 관계(학습 시간과 정답률)를 점으로 찍는다. 점을 가리키거나 ←→ 키로 x 순서대로 지나면 값이 뜨고,
 * 읽기 프로그램에는 같은 값을 표로 준다. 눈금 · 말풍선 · 범례는 선 · 막대 그래프와 같다
 */
export function ScatterChart({ label, series: allSeries, xLabel, yLabel, height = 240, formatX: fx, formatY: fy, legend = false, className }: ScatterChartProps) {
  const t = useUiText();
  const locale = useUiLocaleTag();
  const num = (n: number) => formatNumber(n, { locale, maximumFractionDigits: 1 });
  const formatX = fx ?? num;
  const formatY = fy ?? num;
  const [ref, w] = useElementWidth<HTMLDivElement>();
  const [active, setActive] = useState<number | null>(null);
  const [hidden, setHidden] = useState<string[]>([]);
  const tones = new Map(allSeries.map((s, i) => [s.name, s.tone ?? TONE_ORDER[i % TONE_ORDER.length]!]));
  const series = hidden.length ? allSeries.filter((s) => !hidden.includes(s.name)) : allSeries;
  const order = scatterOrder(series);
  const xs = order.map((o) => o.point.x);
  const ys = order.map((o) => o.point.y);
  const xt = niceTicks(Math.min(0, ...xs), Math.max(...xs, 1), 5);
  const yt = niceTicks(Math.min(0, ...ys), Math.max(...ys, 1), 4);
  const [x0, x1, y0, y1] = [xt[0]!, xt.at(-1)!, yt[0]!, yt.at(-1)!];
  const pw = Math.max(0, w - PAD.l - PAD.r);
  const ph = height - PAD.t - PAD.b;
  const sx = (v: number) => PAD.l + ((v - x0) / (x1 - x0 || 1)) * pw;
  const sy = (v: number) => PAD.t + ph - ((v - y0) / (y1 - y0 || 1)) * ph;
  const at = order.map((o) => ({ px: sx(o.point.x), py: sy(o.point.y) }));
  const cur = active !== null ? order[active] : undefined;

  const onPointer = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setActive(nearestPoint(at, e.clientX - r.left, e.clientY - r.top, HIT));
  };
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') return setActive(null);
    const next = chartKey(e.key, active, order.length);
    if (next === undefined) return;
    e.preventDefault();
    setActive(next);
  };
  const xLabelsEvery = Math.max(1, Math.ceil(xt.length / Math.max(1, Math.floor(pw / 56))));

  return (
    <div className={cn('min-w-0', className)}>
      {(legend || allSeries.length > 1) && (
        <ChartLegend label={label} items={allSeries.map((s) => ({ name: s.name, tone: tones.get(s.name)!, kind: 'bar' }))} {...(legend ? { hidden, onHiddenChange: (n: string[]) => (setActive(null), setHidden(n)) } : {})} />
      )}
      <div
        ref={ref}
        role="img"
        aria-label={fill(t.scatterHint, { label })}
        tabIndex={0}
        onPointerMove={onPointer}
        onPointerLeave={() => setActive(null)}
        onKeyDown={onKey}
        onBlur={() => setActive(null)}
        className="relative w-full rounded-sm outline-offset-2 focus-visible:outline-2 focus-visible:outline-focus"
        style={{ height }}
      >
        {w > 0 && (
          <svg width={w} height={height} className="block overflow-visible" aria-hidden>
            {yt.map((v) => (
              <g key={`y${v}`}>
                <line x1={PAD.l} x2={w - PAD.r} y1={sy(v)} y2={sy(v)} className="stroke-border" strokeDasharray={v === y0 ? undefined : '2 3'} />
                <text x={PAD.l - 8} y={sy(v)} dy="0.32em" textAnchor="end" className="fill-text-subtle text-caption tabular-nums">
                  {formatY(v)}
                </text>
              </g>
            ))}
            {xt.map((v, i) => (
              <g key={`x${v}`}>
                {v !== x0 && <line x1={sx(v)} x2={sx(v)} y1={PAD.t} y2={PAD.t + ph} className="stroke-border" strokeDasharray="2 3" />}
                {i % xLabelsEvery === 0 && (
                  <text x={sx(v)} y={PAD.t + ph + 16} textAnchor="middle" className="fill-text-subtle text-caption tabular-nums">
                    {formatX(v)}
                  </text>
                )}
              </g>
            ))}
            <line x1={PAD.l} x2={PAD.l} y1={PAD.t} y2={PAD.t + ph} className="stroke-border" />
            <text x={PAD.l} y={PAD.t - 8} textAnchor="start" className="fill-text-muted text-caption">
              {yLabel}
            </text>
            <text x={w - PAD.r} y={height - 4} textAnchor="end" className="fill-text-muted text-caption">
              {xLabel}
            </text>
            {/* 겹치는 점이 하나로 뭉개지지 않게 바탕색 테를 두른다 */}
            {order.map((o, i) => (
              <circle
                key={i}
                cx={at[i]!.px}
                cy={at[i]!.py}
                r={active === i ? 6 : 4}
                strokeWidth={active === i ? 2 : 1}
                className={cn(toneClass[tones.get(o.series.name)!].fill, active === i ? 'stroke-text' : 'stroke-surface', 'transition-opacity duration-fast ease-standard', active !== null && active !== i && 'opacity-60')}
              />
            ))}
          </svg>
        )}
        {cur && w > 0 && (
          <ChartTooltip x={at[active!]!.px} y={Math.max(0, at[active!]!.py - 72)} width={w} title={cur.point.label ?? cur.series.name}>
            {cur.point.label !== undefined && series.length > 1 && <span className="text-text-muted">{cur.series.name}</span>}
            <span className="flex items-center gap-1.5">
              <span className="text-text-muted">{xLabel}</span>
              <span className="ml-auto pl-3 font-semibold tabular-nums">{formatX(cur.point.x)}</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="text-text-muted">{yLabel}</span>
              <span className="ml-auto pl-3 font-semibold tabular-nums">{formatY(cur.point.y)}</span>
            </span>
          </ChartTooltip>
        )}
      </div>
      {/* 표는 1px 로 줄지 않아 바깥 칸이 넘친 것처럼 커진다 — 가리는 상자 안에 둔다 */}
      <div className="sr-only">
        <table>
          <caption>{label}</caption>
          <thead>
            <tr>
              {allSeries.length > 1 && <th scope="col">{t.chartSeries}</th>}
              <th scope="col">{t.chartItem}</th>
              <th scope="col">{xLabel}</th>
              <th scope="col">{yLabel}</th>
            </tr>
          </thead>
          <tbody>
            {scatterOrder(allSeries).map((o, i) => (
              <tr key={i}>
                {allSeries.length > 1 && <td>{o.series.name}</td>}
                <th scope="row">{o.point.label ?? String(i + 1)}</th>
                <td>{formatX(o.point.x)}</td>
                <td>{formatY(o.point.y)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
