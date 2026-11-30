'use client';
import { Bandage } from 'lucide-react';
import { useMemo, type HTMLAttributes } from 'react';
import { Icon } from '../icons/Icon.tsx';
import { cn } from '../lib/cn.ts';
import { addDays, daysInMonth, localDay, weekdayOf } from '../lib/dates.ts';
import { haptic } from '../lib/haptics.ts';
import { usePress } from '../lib/usePress.ts';
import { useHydrated } from '../lib/useHydrated.ts';
import { fill, UI_TEXT, type UiText } from '../lib/uiText.ts';
import { useUiText } from '../theme/UiTextProvider.tsx';

export type HeatLevel = 0 | 1 | 2 | 3;
export type WeekStart = 0 | 1;

/** 학습량을 0(없음) · 1(조금) · 2(보통) · 3(많이) 단계로. thresholds 는 2단계 · 3단계가 시작하는 값 */
export function heatLevel(value: number, thresholds: [number, number]): HeatLevel {
  if (!(value > 0)) return 0;
  if (value < thresholds[0]) return 1;
  if (value < thresholds[1]) return 2;
  return 3;
}

/** 한 달 달력 칸 (YYYY-MM). 앞뒤 빈 칸은 null, 칸 수는 7의 배수 */
export function monthCells(month: string, weekStartsOn: WeekStart): Array<string | null> {
  const start = `${month}-01`;
  const [y = 1970, m = 1] = month.split('-').map(Number);
  const cells: Array<string | null> = Array.from({ length: (weekdayOf(start) - weekStartsOn + 7) % 7 }, () => null);
  for (let i = 0; i < daysInMonth(y, m); i++) cells.push(addDays(start, i));
  while (cells.length % 7) cells.push(null);
  return cells;
}

/** endDate 가 든 주까지 weeks 주. 열 = 한 주(7칸), endDate 뒤(미래)는 null */
export function weekColumns(endDate: string, weeks: number, weekStartsOn: WeekStart): Array<Array<string | null>> {
  const lastStart = addDays(endDate, -((weekdayOf(endDate) - weekStartsOn + 7) % 7));
  return Array.from({ length: weeks }, (_, w) => {
    const start = addDays(lastStart, -(weeks - 1 - w) * 7);
    return Array.from({ length: 7 }, (_, i) => {
      const day = addDays(start, i);
      return day > endDate ? null : day;
    });
  });
}

/** ISO 날짜시간(2026-11-27T09:00Z)도 받아 YYYY-MM-DD 로. 형식이 틀리거나 없는 날(13월 · 32일)이면 null */
export const normalizeDate = (s: string): string | null => {
  const d = s.slice(0, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(d) && !Number.isNaN(Date.parse(d)) ? d : null;
};

/** 단계별 칸 색 — 계절 포인트를 면에 섞는다. 1·2단계 위 글자는 color.text, 3단계는 accentStrong 위 onAccent (모든 모드에서 4.5 이상) */
const levelClass: Record<HeatLevel, string> = {
  0: 'bg-surface-2 text-text-muted',
  1: 'bg-[color-mix(in_srgb,var(--color-accent)_20%,var(--color-surface))] text-text',
  2: 'bg-[color-mix(in_srgb,var(--color-accent)_45%,var(--color-surface))] text-text',
  3: 'bg-accent-strong text-on-accent',
};
/** 단계별 칸 색 — 같은 단계 색을 쓰는 두 축 열지도(HeatmapGrid)도 이것을 쓴다 */
export const heatLevelClass = levelClass;

/** 단계 이름 0–3 — 화면 언어 사전에서 (heatLevelLabels(useUiText())[level]) */
export const heatLevelLabels = (t: Pick<UiText, 'heatLevel0' | 'heatLevel1' | 'heatLevel2' | 'heatLevel3'>) =>
  [t.heatLevel0, t.heatLevel1, t.heatLevel2, t.heatLevel3] as const;

/** @deprecated 한국어로 고정된 예전 상수 — heatLevelLabels(useUiText()) 를 쓴다 */
export const HEAT_LEVEL_LABELS = heatLevelLabels(UI_TEXT.ko);

export interface HeatmapDay {
  /** YYYY-MM-DD */
  date: string;
  /** 그날 학습량 (분, 문항 수 …) */
  value: number;
}

export interface CalendarHeatmapProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onSelect'> {
  data: HeatmapDay[];
  /** month = 한 달 달력(날짜를 누를 수 있음) · weeks = 최근 몇 주를 작은 칸으로(읽기 전용 요약) */
  layout?: 'month' | 'weeks';
  /** month 레이아웃의 달 (YYYY-MM). 기본은 today 의 달 */
  month?: string;
  /** weeks 레이아웃의 주 수 */
  weeks?: number;
  /** 오늘 (YYYY-MM-DD). 뒤 날짜는 미래로 흐리게. 기본은 기기 날짜 */
  today?: string;
  /** 고른 날짜 — 상태는 부모가 가진다 */
  selected?: string;
  /** 주면 month 레이아웃의 날짜를 누를 수 있다 */
  onSelect?: (date: string) => void;
  /** 2단계 · 3단계가 시작하는 값 */
  thresholds?: [number, number];
  /** 읽어 줄 단위 (분, 문항) */
  unit?: string;
  weekStartsOn?: WeekStart;
  /** 일요일부터 7개 */
  weekdayLabels?: readonly string[];
  /** 읽어 주는 이름 */
  label?: string;
  legend?: boolean;
  /** 달마다 줄 수가 달라도 늘 6주(42칸)로 — 달을 넘겨도 아래가 들썩이지 않는다 */
  fixedWeeks?: boolean;
  /** 보건실 쉬는 날(빠진 날을 표로 메운 날, YYYY-MM-DD) — 칸에 보건실 표시, 범례에 한 칸 */
  restDays?: readonly string[];
}


function DayCell({
  date,
  value,
  level,
  isToday,
  future,
  selected,
  onSelect,
  unit,
  rest,
}: {
  date: string;
  value: number;
  level: HeatLevel;
  isToday: boolean;
  future: boolean;
  selected: boolean;
  onSelect?: (date: string) => void;
  unit: string;
  rest?: boolean;
}) {
  const { pressProps } = usePress<HTMLButtonElement>({ disabled: future });
  const t = useUiText();
  const base = cn(
    // max-w-full: 칸 줄이 7×40 보다 좁으면(320 폭) 최소 높이 40 이 비율을 따라 폭까지 40 으로 키워 이웃 칸을 덮었다 — 폭은 칸 줄에 맞추고 높이만 40 을 지킨다
    'relative grid aspect-square min-h-(--heatmap-day-min) max-w-full min-w-0 place-items-center rounded-md text-caption tabular-nums select-none',
    future ? 'text-text-subtle shadow-[inset_0_0_0_1px_var(--color-border)]' : levelClass[level],
    selected && 'shadow-[inset_0_0_0_2px_var(--color-text)]',
    isToday && 'font-bold after:absolute after:bottom-1 after:size-1 after:rounded-full after:bg-current',
  );
  const name = `${fill(t.monthDay, { m: Number(date.slice(5, 7)), d: Number(date.slice(8, 10)) })}${isToday ? t.todayMark : ''}, ${value > 0 ? fill(t.heatStudied, { n: value, unit }) : future ? t.notYet : t.noRecord}${rest ? `, ${t.restDay}` : ''}`;
  const day = Number(date.slice(8, 10));
  // 글자 색을 따라가서 어느 단계 칸 위에서도 보인다
  const restMark = rest && (
    <span aria-hidden className="absolute top-1 right-1 size-3 [&>svg]:size-full">
      <Icon icon={Bandage} size="sm" />
    </span>
  );
  if (!onSelect) {
    return (
      <span className={cn(base, 'transition-colors duration-base ease-standard')}>
        {restMark}
        <span aria-hidden>{day}</span>
        <span className="sr-only">{name}</span>
      </span>
    );
  }
  return (
    <button
      type="button"
      aria-label={name}
      aria-pressed={selected}
      disabled={future}
      onClick={() => {
        haptic('selection');
        onSelect(date);
      }}
      {...pressProps}
      // 누르는 영역을 칸 사이 틈(space.1)의 절반씩 넓힌다 — 칸 40 이면 44, 더 좁아져도 이웃 칸과 겹치지 않는다
      className={cn(base, "pressable cursor-pointer outline-offset-2 before:absolute before:-inset-[calc(var(--space-1)/2)] before:content-[''] focus-visible:outline-2 focus-visible:outline-focus disabled:cursor-default")}
    >
      {restMark}
      <span aria-hidden>{day}</span>
    </button>
  );
}

/** 학습 기록 달력. 그날 공부한 양만큼 계절 포인트 색이 진해진다. */
export function CalendarHeatmap({
  data,
  layout = 'month',
  month,
  weeks = 12,
  today: todayProp,
  selected,
  onSelect,
  thresholds = [15, 30],
  unit: unitProp,
  weekStartsOn = 0,
  weekdayLabels: weekdayLabelsProp,
  label: labelProp,
  legend = true,
  fixedWeeks = false,
  restDays,
  className,
  ...rest
}: CalendarHeatmapProps) {
  const t = useUiText();
  const unit = unitProp ?? t.heatUnit;
  const weekdayLabels = weekdayLabelsProp ?? t.weekdays;
  const label = labelProp ?? t.heatLabel;
  const hydrated = useHydrated();
  // 기기 날짜는 하이드레이션 뒤에만 — 서버에서 그리는 앱은 today 를 넘긴다. 그 전에는 같은 크기의 빈 칸만 그린다
  const today = (todayProp && normalizeDate(todayProp)) ?? (todayProp === undefined && hydrated ? localDay(new Date()) : null);
  const values = useMemo(() => new Map(data.map((d) => [d.date, d.value])), [data]);
  const order = Array.from({ length: 7 }, (_, i) => weekdayLabels[(i + weekStartsOn) % 7]);
  const restSet = useMemo(() => new Set(restDays ?? []), [restDays]);
  // 몇 주 칸은 작아서 그림 대신 가운데 점 — 범례도 같은 모양
  const restDot = (level: HeatLevel) =>
    cn('relative after:absolute after:inset-0 after:m-auto after:size-1 after:rounded-full', level === 3 ? 'after:bg-on-accent' : 'after:bg-accent-strong');

  const legendRow = legend && (
    <div aria-hidden className="mt-3 flex items-center justify-end gap-1 text-caption text-text-subtle">
      <span className="mr-1">{t.heatLess}</span>
      {([0, 1, 2, 3] as const).map((l) => (
        <i key={l} className={cn('size-(--heatmap-cell) rounded-sm', levelClass[l])} />
      ))}
      <span className="ml-1">{t.heatMore}</span>
      {restSet.size > 0 && (
        <>
          {layout === 'weeks' ? (
            <i className={cn('ml-3 size-(--heatmap-cell) rounded-sm', levelClass[0], restDot(0))} />
          ) : (
            <span className="ml-3 size-3 [&>svg]:size-full">
              <Icon icon={Bandage} size="sm" />
            </span>
          )}
          <span className="ml-1">{t.restDay}</span>
        </>
      )}
    </div>
  );

  if (layout === 'weeks') {
    const cols = today ? weekColumns(today, weeks, weekStartsOn) : Array.from({ length: weeks }, () => Array.from({ length: 7 }, () => null as string | null));
    const days = cols.flat().filter((d): d is string => !!d);
    const active = days.filter((d) => (values.get(d) ?? 0) > 0).length;
    const total = days.reduce((n, d) => n + (values.get(d) ?? 0), 0);
    const restCount = days.filter((d) => restSet.has(d)).length;
    const summary = fill(t.heatSummary, { label, weeks, days: active, total, unit });
    return (
      <div className={cn('min-w-0', className)} {...rest}>
        <div role="img" aria-label={restCount ? `${summary}, ${fill(t.restDaySummary, { n: restCount })}` : summary} className="flex gap-1 overflow-hidden">
          {cols.map((col, i) => (
            <div key={i} className="grid shrink-0 grid-rows-7 gap-1">
              {col.map((d, j) => {
                const level = heatLevel(d ? (values.get(d) ?? 0) : 0, thresholds);
                return <i key={j} className={cn('size-(--heatmap-cell) rounded-sm', d ? levelClass[level] : 'invisible', d === today && 'shadow-[inset_0_0_0_1px_var(--color-text)]', d && restSet.has(d) && restDot(level))} />;
              })}
            </div>
          ))}
        </div>
        {legendRow}
      </div>
    );
  }

  const cells = month || today ? monthCells(month ?? today!.slice(0, 7), weekStartsOn) : Array.from({ length: 35 }, () => null);
  while (fixedWeeks && cells.length < 42) cells.push(null);
  return (
    <div className={cn('min-w-0', className)} {...rest}>
      <div role="group" aria-label={label} className="grid gap-1">
        <div aria-hidden className="grid grid-cols-7 gap-1">
          {order.map((w, i) => (
            <span key={i} className="text-center text-caption text-text-subtle">
              {w}
            </span>
          ))}
        </div>
        {Array.from({ length: cells.length / 7 }, (_, r) => (
          <div key={r} className="grid grid-cols-7 gap-1">
            {cells.slice(r * 7, r * 7 + 7).map((d, i) => {
              if (!d) return <span key={i} aria-hidden />;
              const v = values.get(d) ?? 0;
              return (
                <DayCell
                  key={d}
                  date={d}
                  value={v}
                  level={heatLevel(v, thresholds)}
                  isToday={d === today}
                  future={!!today && d > today}
                  selected={d === selected}
                  onSelect={onSelect}
                  unit={unit}
                  rest={restSet.has(d)}
                />
              );
            })}
          </div>
        ))}
      </div>
      {legendRow}
    </div>
  );
}
