'use client';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { IconButton } from '../actions/IconButton.tsx';
import { cn } from '../lib/cn.ts';
import { haptic } from '../lib/haptics.ts';
import { usePress } from '../lib/usePress.ts';
import { useHydrated } from '../lib/useHydrated.ts';
import { fill, UI_TEXT, type UiText } from '../lib/uiText.ts';
import { useUiText } from '../theme/UiTextProvider.tsx';
import { addLocalDays as addDays, addLocalMonths as addMonths, localDay as toISODate, localMonthGrid as calendarDays, parseLocalDay as parseISODate, sameLocalDay as sameDay } from '../lib/dates.ts';
import { useControllable } from './hooks.ts';

// 날짜는 시간대와 무관한 'YYYY-MM-DD' 문자열로 주고받는다 — 세 플랫폼이 같은 값을 쓴다. 셈은 lib/dates 의 기기 시간대 도우미이고, 예전 이름으로도 내보낸다
export { addDays, addMonths, calendarDays, parseISODate, sameDay, toISODate };
/** 달력 날짜(기기 시간대의 연·월·일)를 사전의 틀(dateFull)로 — Intl 을 쓰지 않아 서버·브라우저가 같은 글자를 그린다 */
export const formatDate = (d: Date, t: UiText = UI_TEXT.ko) => fill(t.dateFull, { y: d.getFullYear(), m: d.getMonth() + 1, d: d.getDate(), w: t.weekdays[d.getDay()] ?? '' });

/** 달력 칸 키보드 — ←→ 하루, ↑↓ 한 주, PageUp·PageDown 한 달, Home·End 주의 처음·끝. 다른 키는 undefined */
export function calendarMove(key: string, d: Date): Date | undefined {
  switch (key) {
    case 'ArrowLeft':
      return addDays(d, -1);
    case 'ArrowRight':
      return addDays(d, 1);
    case 'ArrowUp':
      return addDays(d, -7);
    case 'ArrowDown':
      return addDays(d, 7);
    case 'PageUp':
      return addMonths(d, -1);
    case 'PageDown':
      return addMonths(d, 1);
    case 'Home':
      return addDays(d, -d.getDay());
    case 'End':
      return addDays(d, 6 - d.getDay());
    default:
      return undefined;
  }
}

/** 간 날을 고를 수 없을 때 찾아갈 쪽 — Home · End 는 주 안쪽으로(지난주 · 다음 주로 넘지 않게), 나머지는 간 쪽으로 */
export const calendarSearchStep = (key: string, from: Date, to: Date): 1 | -1 => (key === 'Home' ? 1 : key === 'End' ? -1 : to < from ? -1 : 1);

/** d 가 고를 수 없는 날이면 step 쪽으로 하루씩 가서 처음 고를 수 있는 날. 한 해 안에 없으면 undefined */
export function enabledDateFrom(d: Date, step: 1 | -1, disabled: (d: Date) => boolean): Date | undefined {
  let x = d;
  for (let i = 0; i <= 366; i++, x = addDays(x, step)) if (!disabled(x)) return x;
  return undefined;
}

function DayButton({ date, inMonth, selected, inRange, today, disabled, focused, autoFocus, marked, markedLabel, fluid, compact, onPick, onHover }: { date: Date; inMonth: boolean; selected: boolean; inRange?: boolean; today: boolean; disabled: boolean; focused: boolean; autoFocus?: boolean; marked?: boolean; markedLabel?: string; fluid?: boolean; compact?: boolean; onPick: () => void; onHover?: () => void }) {
  const { pressProps } = usePress<HTMLButtonElement>({ disabled });
  const t = useUiText();
  const name = formatDate(date, t);
  return (
    <button
      type="button"
      data-date={toISODate(date)}
      tabIndex={focused ? 0 : -1}
      aria-label={marked ? fill(markedLabel ?? t.calendarMarked, { date: name }) : name}
      aria-pressed={selected || !!inRange}
      aria-current={today ? 'date' : undefined}
      data-autofocus={autoFocus || undefined}
      disabled={disabled}
      onClick={onPick}
      onPointerEnter={onHover}
      {...pressProps}
      className={cn(
        'pressable grid',
        // 넓은 칸에서는 DatePicker 와 같은 44 동그라미, 칸이 좁아지면(320 폭) 폭만 칸에 맞춘다. 촘촘한 달력(백오피스 기간)은 32
        fluid ? 'h-(--size-touch) w-full max-w-(--size-touch) justify-self-center' : compact ? 'size-8 justify-self-center' : 'size-(--size-touch)',
        'cursor-pointer place-items-center rounded-full text-label tabular-nums',
        'disabled-state outline-offset-1 focus-visible:outline-2 focus-visible:outline-focus',
        selected ? 'bg-accent-strong font-semibold text-on-accent' : cn('font-normal hover:bg-surface-2', inMonth ? 'text-text' : 'text-text-subtle'),
        today && !selected && 'inset-ring inset-ring-accent-strong',
      )}
    >
      {date.getDate()}
      {marked && <span aria-hidden className={cn('absolute bottom-1 left-1/2 size-1 -translate-x-1/2 rounded-full', selected ? 'bg-current' : 'bg-accent-strong')} />}
    </button>
  );
}

export interface CalendarMonthProps {
  /** 보여 줄 달을 정하는 날. null 이면 아직 모른다(서버 그림) — 같은 크기의 빈 칸만 그린다 */
  focusDate: Date | null;
  /** Tab 을 받는 날 칸 (없으면 날 칸은 Tab 을 받지 않는다) */
  tabDate?: Date;
  /** 이전·다음 달 버튼의 tabIndex */
  navTabIndex?: number;
  selected?: Date;
  today: Date | null;
  isDisabled: (d: Date) => boolean;
  isMarked?: (d: Date) => boolean;
  markedLabel?: string;
  /** 칸 너비를 부모에 맞춘다 (Calendar). 없으면 칸마다 44 (DatePicker 겹침) */
  fluid?: boolean;
  /** compact = 칸마다 32 (백오피스 기간 고르기 — 화살표 셈은 같다) */
  density?: 'default' | 'compact';
  /**
   * 기간 'YYYY-MM-DD' — 주면 시작 · 끝 칸을 고른 칸처럼 칠하고 사이를 띠로 잇는다. 끝을 아직 안 골랐으면 hover 까지를 미리 보여 준다.
   * 띠는 칸 사이까지 이어지도록 칸 바깥(열 전체)에 깐다
   */
  range?: { start: string | null; end: string | null; hover?: string | null };
  /** 날 칸에 포인터가 올라오거나(날) 달력을 떠날 때(null) — 기간 미리 보기용 */
  onHover?: (d: Date | null) => void;
  /** Tab 을 받는 날 칸에 data-autofocus — 열릴 때 그 칸에 포커스를 주는 겹침(Popover) 안에서 */
  autoFocusTab?: boolean;
  onPick: (d: Date) => void;
  onMonth: (n: number) => void;
  onGridKeyDown: (e: KeyboardEvent<HTMLDivElement>) => void;
}

/** 달 이름 + 이전·다음 달 + 요일 + 42칸. DatePicker 의 겹침과 Calendar 가 같이 쓴다 */
export function CalendarMonth({ focusDate, tabDate, navTabIndex, selected, today, isDisabled, isMarked, markedLabel, fluid, density = 'default', range, onHover, autoFocusTab, onPick, onMonth, onGridKeyDown }: CalendarMonthProps) {
  const t = useUiText();
  const title = focusDate ? fill(t.yearMonth, { y: focusDate.getFullYear(), m: focusDate.getMonth() + 1 }) : '';
  const compact = density === 'compact';
  // 끝을 아직 안 골랐으면 시작 ~ 포인터 자리까지 (앞으로 가면 둘을 바꿔) 미리 보여 준다
  const preview = !!range?.start && !range.end && !!range.hover;
  const lo = preview ? (range.hover! < range.start! ? range.hover! : range.start) : (range?.start ?? null);
  const hi = preview ? (range.hover! < range.start! ? range.start : range.hover!) : (range?.end ?? null);
  const span = !!lo && !!hi && hi !== lo;
  // 기간 칸은 32 칸 위아래로 2 씩 띠를 더 깐다(백오피스 기간 고르기의 36 줄) — 눈금(space) 밖이라 spacing 배수로 적는다
  const empty = fluid ? 'h-(--size-touch)' : compact ? (range ? 'h-[calc(var(--spacing)*9)]' : 'h-8') : 'size-(--size-touch)';
  return (
    <>
      <div className="mb-1 flex items-center justify-between gap-2 pl-2">
        <span className="text-label" aria-live="polite">
          {title}
        </span>
        <div className="flex gap-1">
          <IconButton label={t.prevMonth} icon={ChevronLeft} size="sm" tabIndex={navTabIndex} disabled={!focusDate} onClick={() => onMonth(-1)} />
          <IconButton label={t.nextMonth} icon={ChevronRight} size="sm" tabIndex={navTabIndex} disabled={!focusDate} onClick={() => onMonth(1)} />
        </div>
      </div>
      <div role="group" aria-label={title || undefined} onKeyDown={onGridKeyDown} onPointerLeave={onHover && (() => onHover(null))} className="grid grid-cols-7">
        {t.weekdays.map((w, i) => (
          <span key={i} aria-hidden className="grid h-8 place-items-center text-caption text-text-muted">
            {w}
          </span>
        ))}
        {focusDate
          ? calendarDays(focusDate).map((d) => {
              const day = toISODate(d);
              const edge = day === lo || day === hi;
              const inside = span && day > lo! && day < hi!;
              const button = (
                <DayButton
                  key={day}
                  date={d}
                  inMonth={d.getMonth() === focusDate.getMonth()}
                  selected={range ? edge : sameDay(d, selected)}
                  inRange={inside}
                  today={sameDay(d, today)}
                  disabled={isDisabled(d)}
                  focused={sameDay(d, tabDate)}
                  autoFocus={autoFocusTab && sameDay(d, tabDate)}
                  marked={isMarked?.(d)}
                  markedLabel={markedLabel}
                  fluid={fluid}
                  compact={compact}
                  onPick={() => onPick(d)}
                  onHover={onHover && (() => onHover(d))}
                />
              );
              if (!range) return button;
              return (
                <div
                  key={day}
                  className={cn('grid py-[calc(var(--spacing)*0.5)]', inside && 'bg-accent-soft', span && day === lo && 'bg-linear-to-r from-transparent from-50% to-accent-soft to-50%', span && day === hi && 'bg-linear-to-l from-transparent from-50% to-accent-soft to-50%')}
                >
                  {button}
                </div>
              );
            })
          : Array.from({ length: 42 }, (_, i) => <span key={i} aria-hidden className={empty} />)}
      </div>
    </>
  );
}

export interface CalendarProps {
  /** 읽어 주는 이름 (화면에는 보이지 않는다 — 제목은 화면이 단다) */
  label: string;
  /** 고른 날 'YYYY-MM-DD' */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** 고를 수 있는 처음·마지막 날 'YYYY-MM-DD' */
  min?: string;
  max?: string;
  /** 고를 수 없는 날 'YYYY-MM-DD' (쉬는 날 등) */
  disabledDates?: string[];
  /** 점을 찍어 둘 날 'YYYY-MM-DD' (일정 · 학습한 날) */
  marked?: string[];
  /** 점 찍힌 날의 읽어 주는 이름 틀 — {date} 자리에 날짜. 기본은 사전의 calendarMarked */
  markedLabel?: string;
  /** 오늘 'YYYY-MM-DD'. 서버에서 그리는 화면은 넘긴다 — 없으면 하이드레이션 뒤 기기 날짜 */
  today?: string;
  /** 보이는 달이 바뀔 때 'YYYY-MM' (그 달의 일정을 불러올 때) */
  onMonthChange?: (month: string) => void;
  className?: string;
}

/**
 * 화면에 펼쳐 둔 한 달 달력 — 일정 화면에서 날 하나를 고른다. DatePicker 의 달력과 같은 칸 · 같은 키보드이고,
 * 점 찍힌 날(일정) · 고를 수 없는 날을 더 받는다. 서버 그림에서는 지금 시각을 읽지 않는다 — 고른 날도 today 도 없으면 빈 칸을 그리고 화면이 뜬 뒤 이달로 채운다.
 */
export function Calendar({ label, value: valueProp, defaultValue = '', onValueChange, min, max, disabledDates, marked, markedLabel, today: todayProp, onMonthChange, className }: CalendarProps) {
  const [value, setValue] = useControllable(valueProp, defaultValue, onValueChange);
  const selected = parseISODate(value);
  const minD = parseISODate(min);
  const maxD = parseISODate(max);
  const hydrated = useHydrated();
  const today = parseISODate(todayProp) ?? (hydrated ? new Date() : null);
  const off = new Set(disabledDates);
  const dots = new Set(marked);
  const isDisabled = (d: Date) => (!!minD && d < minD) || (!!maxD && d > maxD) || off.has(toISODate(d));
  const clamp = (d: Date) => (minD && d < minD ? minD : maxD && d > maxD ? maxD : d);

  const [focusDate, setFocusDate] = useState<Date | null>(() => selected ?? parseISODate(todayProp) ?? null);
  const root = useRef<HTMLDivElement>(null);
  const focusGrid = useRef(false);
  useEffect(() => {
    if (!focusDate) setFocusDate(clamp(new Date()));
    // 처음 한 번만 — 날짜를 모른 채 그렸으면 화면이 뜬 뒤 이달로
  }, []);
  // 바깥에서 고른 날을 바꾸면 그 달을 보여 준다
  useEffect(() => {
    if (selected && !sameDay(selected, focusDate)) setFocusDate(selected);
  }, [value]);

  const monthKey = focusDate ? toISODate(focusDate).slice(0, 7) : '';
  const shown = useRef(monthKey);
  useEffect(() => {
    if (monthKey && monthKey !== shown.current) onMonthChange?.(monthKey);
    shown.current = monthKey;
  }, [monthKey]);

  // Tab 을 받는 칸 — 보고 있는 날이 고를 수 없는 날이면 그 달의 처음 고를 수 있는 날
  const tabDate = (focusDate && (isDisabled(focusDate) ? calendarDays(focusDate).find((d) => d.getMonth() === focusDate.getMonth() && !isDisabled(d)) : focusDate)) || undefined;
  useEffect(() => {
    if (focusGrid.current && tabDate) root.current?.querySelector<HTMLButtonElement>(`[data-date="${toISODate(tabDate)}"]`)?.focus({ preventScroll: true });
  }, [tabDate && toISODate(tabDate)]);

  const pick = (d: Date) => {
    if (isDisabled(d)) return;
    haptic('selection');
    focusGrid.current = true;
    setFocusDate(d);
    setValue(toISODate(d));
  };
  const onGridKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const from = tabDate;
    const to = from && calendarMove(e.key, from);
    if (!from || !to) return;
    e.preventDefault();
    const next = enabledDateFrom(clamp(to), calendarSearchStep(e.key, from, to), isDisabled);
    if (!next) return;
    focusGrid.current = true;
    setFocusDate(next);
  };

  return (
    <div ref={root} role="group" aria-label={label} className={cn('w-full min-w-0 text-text', className)}>
      <CalendarMonth
        focusDate={focusDate}
        tabDate={tabDate}
        selected={selected}
        today={today}
        isDisabled={isDisabled}
        isMarked={(d) => dots.has(toISODate(d))}
        markedLabel={markedLabel}
        fluid
        onPick={pick}
        onMonth={(n) => {
          if (!focusDate) return;
          focusGrid.current = false;
          setFocusDate(clamp(addMonths(focusDate, n)));
        }}
        onGridKeyDown={onGridKeyDown}
      />
    </div>
  );
}
