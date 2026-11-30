'use client';
import type { HTMLAttributes } from 'react';
import { toneClass, type ChartTone } from '../lib/chart.ts';
import { cn } from '../lib/cn.ts';
import { clampRatio } from '../lib/number.ts';
import { useUiText } from '../theme/UiTextProvider.tsx';

/* 거미줄 그래프 — 통지표의 기술별 고르기(듣기 · 말하기 · 읽기 · 쓰기 · 한자)를 한눈에. 라이브러리 없이 SVG 로 그린다. */

const round = (n: number) => Math.round(n * 10) / 10;

/** index 번째 축(count 개 중)에서 중심으로부터 ratio(0..1) 만큼 떨어진 점. 첫 축은 위, 시계 방향 */
export function radarPoint(index: number, count: number, ratio: number, radius: number, cx: number, cy: number): [number, number] {
  const a = -Math.PI / 2 + (index * 2 * Math.PI) / count;
  return [round(cx + Math.cos(a) * radius * ratio) + 0, round(cy + Math.sin(a) * radius * ratio) + 0];
}

/** 값들을 <polygon points> 로. 0..max 밖은 잘라 내고, 숫자가 아니면 0 */
export function radarPolygon(values: readonly number[], max: number, radius: number, cx: number, cy: number): string {
  return values
    .map((v, i) => {
      const ratio = clampRatio(v, max);
      return radarPoint(i, values.length, ratio, radius, cx, cy).join(',');
    })
    .join(' ');
}

/** 눈금 고리의 값 — 정수 max 가 10 이하면 한 칸씩(5단계 성적이면 1~5), 아니면 rings 칸(기본 4) */
export function radarRings(max: number, rings?: number): number[] {
  const n = rings ?? (Number.isInteger(max) && max > 0 && max <= 10 ? max : 4);
  return Array.from({ length: n }, (_, i) => round((max * (i + 1)) / n));
}

export interface RadarSeries {
  /** 범례 · 표 머리에 쓰는 이름 (예: 이번 기간) */
  name: string;
  /** axes 와 같은 순서 */
  values: number[];
}

export interface RadarChartProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** 축 이름 3~8개 (예: 듣기 · 말하기 · 읽기 · 쓰기 · 한자) */
  axes: string[];
  /** 하나 또는 둘 — 둘째는 점선으로 (지난 기간과 견주기) */
  series: RadarSeries[];
  /** 바깥 고리의 값 */
  max: number;
  /** 눈금 고리 수. 기본은 정수 max 가 10 이하면 max, 아니면 4 */
  rings?: number;
  /** px. 한 변 (글자 자리 포함) */
  size?: number;
  /** 읽어 주는 이름 · 표 제목 */
  label?: string;
  /** 계열이 둘일 때 범례 */
  legend?: boolean;
  /** 표에 쓰는 값 글자 */
  format?: (n: number) => string;
}

const TONES: ChartTone[] = ['accent', 'neutral'];
// 축 이름 자리 — caption 두세 글자가 양옆에 들어갈 만큼
const PAD = 48;

/**
 * 거미줄(레이더) 그래프. 축 3~8개, 계열 1~2개. 그림은 장식으로 숨기고, 같은 값을 보이지 않는 표로 읽어 준다.
 * 크기를 재지 않고 viewBox 로 그려서 서버 그림과 첫 화면이 같다.
 */
export function RadarChart({ axes, series, max, rings, size = 280, label: labelProp, legend = true, format = String, className, ...rest }: RadarChartProps) {
  const t = useUiText();
  const label = labelProp ?? t.radarLabel;
  const n = axes.length;
  const c = size / 2;
  const r = c - PAD;
  const shown = series.slice(0, 2);
  const ring = (v: number) => Array.from({ length: n }, (_, i) => radarPoint(i, n, v / max, r, c, c).join(',')).join(' ');

  return (
    <div className={cn('inline-flex max-w-full flex-col items-center gap-3', className)} {...rest}>
      {n >= 3 && max > 0 && (
        <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size} aria-hidden className="block h-auto max-w-full overflow-visible">
          {radarRings(max, rings).map((v) => (
            <polygon key={v} points={ring(v)} fill="none" className="stroke-border" strokeWidth={1} />
          ))}
          {axes.map((_, i) => {
            const [x, y] = radarPoint(i, n, 1, r, c, c);
            return <line key={i} x1={c} y1={c} x2={x} y2={y} className="stroke-border" strokeWidth={1} />;
          })}
          {shown.map((s, si) => (
            <polygon
              key={s.name}
              points={radarPolygon(axes.map((_, i) => s.values[i] ?? 0), max, r, c, c)}
              strokeWidth={2}
              strokeLinejoin="round"
              strokeDasharray={si === 1 ? '4 3' : undefined}
              className={cn(toneClass[TONES[si]!].stroke, si === 0 ? cn(toneClass.accent.fill, '[fill-opacity:var(--state-dimmed)]') : 'fill-none')}
            />
          ))}
          {axes.map((a, i) => {
            const [x, y] = radarPoint(i, n, 1, r + 12, c, c);
            const anchor = Math.abs(x - c) < 1 ? 'middle' : x > c ? 'start' : 'end';
            return (
              <text key={i} x={x} y={y} dy="0.32em" textAnchor={anchor} className="fill-text-muted text-caption">
                {a}
              </text>
            );
          })}
        </svg>
      )}
      {legend && shown.length > 1 && (
        <ul aria-hidden className="flex flex-wrap justify-center gap-4 text-caption text-text-muted">
          {shown.map((s, si) => (
            <li key={s.name} className="inline-flex items-center gap-2">
              <svg width="16" height="8" className="shrink-0">
                <line x1="0" x2="16" y1="4" y2="4" strokeWidth={2} strokeDasharray={si === 1 ? '4 3' : undefined} className={toneClass[TONES[si]!].stroke} />
              </svg>
              {s.name}
            </li>
          ))}
        </ul>
      )}
      <table className="sr-only">
        <caption>{label}</caption>
        <thead>
          <tr>
            <th scope="col">{t.radarAxis}</th>
            {shown.map((s) => (
              <th key={s.name} scope="col">
                {s.name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {axes.map((a, i) => (
            <tr key={i}>
              <th scope="row">{a}</th>
              {shown.map((s) => (
                <td key={s.name}>{format(s.values[i] ?? 0)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
