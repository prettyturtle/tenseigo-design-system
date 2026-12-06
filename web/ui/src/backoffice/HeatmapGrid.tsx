'use client';
import { useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import { heatLevel, heatLevelClass } from '../data-display/CalendarHeatmap.tsx';
import { cn } from '../lib/cn.ts';
import { formatNumber } from '../lib/format.ts';
import { rovingIndex } from '../lib/roving.ts';
import { fill } from '../lib/uiText.ts';
import { useElementWidth } from '../lib/useElementWidth.ts';
import { useUiLocaleTag, useUiText } from '../theme/UiTextProvider.tsx';
import { ChartTooltip } from './ChartTooltip.tsx';

/** 단계 경계 — 가장 큰 값의 1/3 · 2/3 (올림). 값이 없으면 [1, 2] */
export function autoThresholds(values: readonly (readonly number[])[]): [number, number] {
  const max = Math.max(0, ...values.flat());
  if (max <= 0) return [1, 2];
  return [Math.ceil(max / 3), Math.ceil((max * 2) / 3)];
}

/** 두 축 칸 키보드 — 화살표 한 칸, Home · End 는 그 줄의 처음 · 끝. 고른 칸이 없으면 첫 칸. 다른 키면 undefined (규칙은 lib/roving 을 줄 · 열에 한 번씩) */
export function heatmapKey(key: string, cur: { r: number; c: number } | null, rows: number, cols: number): { r: number; c: number } | undefined {
  if (rows <= 0 || cols <= 0) return undefined;
  const { r, c } = cur ?? { r: 0, c: 0 };
  const nc = rovingIndex(key, c, cols, { orientation: 'horizontal', wrap: false });
  const nr = rovingIndex(key, r, rows, { orientation: 'vertical', wrap: false, homeEnd: false });
  if (nc === null && nr === null) return undefined;
  return cur ? { r: nr ?? r, c: nc ?? c } : { r: 0, c: 0 };
}

export interface HeatmapGridProps {
  /** 읽어 주는 이름 (예: 요일별 시간대 학습) — 숨은 표의 제목도 된다 */
  label: string;
  /** 줄 이름 (예: 월 ~ 일) */
  rows: string[];
  /** 열 이름 (예: 0시 ~ 23시) */
  columns: string[];
  /** values[줄][열] */
  values: number[][];
  /** 2단계 · 3단계가 시작하는 값. 기본: 가장 큰 값의 1/3 · 2/3 */
  thresholds?: [number, number];
  /** 값 뒤에 붙는 단위 (예: 명) */
  unit?: string;
  format?: (n: number) => string;
  /** 열 이름을 몇 칸마다 보일지. 기본: 열이 12개를 넘으면 3칸마다 */
  columnLabelEvery?: number;
  /** 아래 「적게 ··· 많이」 범례. 기본 true */
  legend?: boolean;
  className?: string;
}

/**
 * 두 축 열지도 — 요일 × 시간처럼 줄과 열이 만나는 칸마다 값의 크기를 CalendarHeatmap 과 같은 네 단계 색으로 칠한다.
 * 칸을 가리키거나 Tab 으로 들어와 화살표로 고르면 값이 뜨고, 읽기 프로그램에는 같은 값을 표로 준다
 */
export function HeatmapGrid({ label, rows, columns, values, thresholds, unit = '', format: formatProp, columnLabelEvery, legend = true, className }: HeatmapGridProps) {
  const t = useUiText();
  const locale = useUiLocaleTag();
  const format = formatProp ?? ((n: number) => formatNumber(n, { locale, maximumFractionDigits: 1 }));
  const [active, setActive] = useState<{ r: number; c: number } | null>(null);
  const [ref, w] = useElementWidth<HTMLDivElement>();
  const bounds = thresholds ?? autoThresholds(values);
  const every = columnLabelEvery ?? (columns.length > 12 ? 3 : 1);
  const value = (r: number, c: number) => values[r]?.[c] ?? 0;
  const text = (n: number) => `${format(n)}${unit}`;

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') return setActive(null);
    const next = heatmapKey(e.key, active, rows.length, columns.length);
    if (!next) return;
    e.preventDefault();
    setActive(next);
  };
  // 말풍선 자리 — 고른 칸을 재서 그 위에(첫 줄이면 아래에) 띄운다. 줄 이름 칸 폭이 글자를 따르므로 셈 대신 잰다
  const box = useRef<HTMLDivElement>(null);
  const [tip, setTip] = useState<{ x: number; y: number; above?: number } | null>(null);
  useLayoutEffect(() => {
    const el = active && box.current?.querySelector<HTMLElement>(`[data-cell="${active.r}-${active.c}"]`);
    if (!el || !box.current) return setTip(null);
    const b = box.current.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    const x = r.left - b.left + r.width / 2;
    // 첫 줄은 아래에 띄우고, 화면 아래로 넘치면 칸 위로 올린다
    setTip(active.r === 0 ? { x, y: r.bottom - b.top + 4, above: r.top - b.top - 4 } : { x, y: r.top - b.top - 56 });
  }, [active, w]);

  return (
    <div className={cn('min-w-0', className)}>
      <div
        role="img"
        aria-label={fill(t.heatGridHint, { label })}
        tabIndex={0}
        onKeyDown={onKey}
        onBlur={() => setActive(null)}
        onPointerLeave={() => setActive(null)}
        ref={(el) => {
          box.current = el;
          ref.current = el;
        }}
        className="relative rounded-sm outline-offset-2 focus-visible:outline-2 focus-visible:outline-focus"
      >
        <div aria-hidden className="grid gap-1" style={{ gridTemplateColumns: `max-content repeat(${columns.length}, minmax(0, 1fr))` }}>
          {rows.map((row, r) => (
            <div key={row} className="contents">
              <span className="flex items-center pr-2 text-caption text-text-subtle">{row}</span>
              {columns.map((col, c) => {
                const v = value(r, c);
                const on = active?.r === r && active.c === c;
                return (
                  <span
                    key={col}
                    data-cell={`${r}-${c}`}
                    onPointerEnter={() => setActive({ r, c })}
                    className={cn('h-6 min-w-0 rounded-sm transition-shadow duration-fast ease-standard', heatLevelClass[heatLevel(v, bounds)], on && 'shadow-[inset_0_0_0_2px_var(--color-text)]')}
                  />
                );
              })}
            </div>
          ))}
          <span />
          {columns.map((col, c) => (
            <span key={col} className="min-w-0 overflow-visible text-caption whitespace-nowrap text-text-subtle tabular-nums">
              {c % every === 0 ? col : ''}
            </span>
          ))}
        </div>
        {active && tip && w > 0 && (
          <ChartTooltip x={tip.x} y={tip.y} above={tip.above} width={w} title={`${rows[active.r]} · ${columns[active.c]}`}>
            <span className="font-semibold tabular-nums">{text(value(active.r, active.c))}</span>
          </ChartTooltip>
        )}
      </div>
      {legend && (
        <div aria-hidden className="mt-3 flex items-center justify-end gap-1 text-caption text-text-subtle">
          <span className="mr-1">{t.heatLess}</span>
          {([0, 1, 2, 3] as const).map((l) => (
            <i key={l} className={cn('size-(--heatmap-cell) rounded-sm', heatLevelClass[l])} />
          ))}
          <span className="ml-1">{t.heatMore}</span>
        </div>
      )}
      <div className="sr-only">
        <table>
          <caption>{label}</caption>
          <thead>
            <tr>
              <th scope="col">{t.chartItem}</th>
              {columns.map((col) => (
                <th key={col} scope="col">
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, r) => (
              <tr key={row}>
                <th scope="row">{row}</th>
                {columns.map((col, c) => (
                  <td key={col}>{text(value(r, c))}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
