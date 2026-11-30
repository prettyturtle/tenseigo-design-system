'use client';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { Button } from '../actions/Button.tsx';
import { IconButton } from '../actions/IconButton.tsx';
import { SegmentedControl } from '../inputs/SegmentedControl.tsx';
import { announce } from '../lib/announce.ts';
import { toneClass, type ChartTone } from '../lib/chart.ts';
import { cn } from '../lib/cn.ts';
import { addDays, addMonths, dayDiff, monthStart, pad2, weekdayOf, zoned } from '../lib/dates.ts';
import { haptic } from '../lib/haptics.ts';
import { rovingIndex } from '../lib/roving.ts';
import { pillSoft } from '../lib/tones.ts';
import { fill, type UiText } from '../lib/uiText.ts';
import { useControllable } from '../lib/useControllable.ts';
import { useHydrated } from '../lib/useHydrated.ts';
import { useUiText } from '../theme/UiTextProvider.tsx';

/* 날짜는 'YYYY-MM-DD', 시각은 timeZone 의 벽시계 'YYYY-MM-DDTHH:mm' 문자열로 셈한다 — 기기 시간대와 상관없이 서버와 브라우저가 같은 칸을 그린다 */

export type EventTone = ChartTone;
export type CalendarView = 'month' | 'week' | 'day';

export interface CalendarEvent {
  id: string;
  title: string;
  /**
   * 하루 종일이면 'YYYY-MM-DD'. 시각이 있으면 timeZone 의 'YYYY-MM-DDTHH:mm', 또는 시간대가 붙은 ISO('…+09:00' · '…Z') — ISO 는 timeZone 의 시각으로 바꿔 그린다
   */
  start: string;
  /** 하루 종일은 끝날(포함), 시각은 끝 시각(그 시각 전까지) */
  end: string;
  /** 주지 않으면 start 에 시각이 없을 때 하루 종일 */
  allDay?: boolean;
  tone?: EventTone;
}

/** 셈하기 좋게 바꾼 일정 — 분은 2000-01-01 0시부터 센 벽시계 분 */
export interface PlacedEvent {
  id: string;
  allDay: boolean;
  startDay: string;
  /** 끝날 (포함) */
  endDay: string;
  start: number;
  end: number;
}

const EPOCH = '2000-01-01';
const DAY_MIN = 1440;
const HAS_ZONE = /(?:[zZ]|[+-]\d{2}:?\d{2})$/;

// hako-debt: 벽시계 분으로 셈해 일광 절약 시간 전환일의 없는 · 겹치는 시각을 따로 다루지 않는다, 그런 시간대를 쓰게 되면 오프셋을 붙인 순간 시각으로 셈
/** 'YYYY-MM-DDTHH:mm' → 벽시계 분 */
export function toMinutes(wall: string): number {
  const [h = 0, m = 0] = (wall.slice(11, 16) || '00:00').split(':').map(Number);
  return dayDiff(EPOCH, wall.slice(0, 10)) * DAY_MIN + h * 60 + m;
}

/** 벽시계 분 → 'YYYY-MM-DDTHH:mm' */
export function fromMinutes(n: number): string {
  const d = Math.floor(n / DAY_MIN);
  const r = n - d * DAY_MIN;
  return `${addDays(EPOCH, d)}T${pad2(Math.floor(r / 60))}:${pad2(r % 60)}`;
}

/** 시간대가 붙은 ISO 는 timeZone 의 벽시계로, 벽시계 · 날짜는 그대로 (초는 버린다) */
export function wallTime(value: string, timeZone: string): string {
  if (value.length > 10 && HAS_ZONE.test(value)) {
    const z = zoned(new Date(value), timeZone);
    return `${z.key}T${z.time}`;
  }
  return value.length > 10 ? value.slice(0, 16) : value;
}

/** 일정 하나를 셈하는 꼴로 — 끝이 시작보다 앞이면 시작에 맞춘다. 0시에 끝나는 일정은 앞날까지만 */
export function placeEvent(ev: Pick<CalendarEvent, 'id' | 'start' | 'end' | 'allDay'>, timeZone: string): PlacedEvent {
  const s = wallTime(ev.start, timeZone);
  const e = wallTime(ev.end, timeZone);
  const allDay = ev.allDay ?? s.length <= 10;
  if (allDay) {
    const startDay = s.slice(0, 10);
    const endDay = e.slice(0, 10) < startDay ? startDay : e.slice(0, 10);
    return { id: ev.id, allDay, startDay, endDay, start: toMinutes(startDay), end: toMinutes(endDay) + DAY_MIN };
  }
  const start = toMinutes(s);
  const end = Math.max(start, toMinutes(e));
  return { id: ev.id, allDay, startDay: s.slice(0, 10), endDay: fromMinutes(Math.max(start, end - 1)).slice(0, 10), start, end };
}

/** day 가 든 주의 7일 — weekStartsOn 0 은 일요일부터 */
export function weekOf(day: string, weekStartsOn: 0 | 1 = 0): string[] {
  const first = addDays(day, -((weekdayOf(day) - weekStartsOn + 7) % 7));
  return Array.from({ length: 7 }, (_, i) => addDays(first, i));
}

/** day 가 든 달의 달력 — 늘 6주 42칸 (달이 바뀌어도 높이가 같다) */
export function monthWeeks(day: string, weekStartsOn: 0 | 1 = 0): string[][] {
  const first = weekOf(monthStart(day), weekStartsOn)[0]!;
  return Array.from({ length: 6 }, (_, w) => Array.from({ length: 7 }, (_, i) => addDays(first, w * 7 + i)));
}

export interface SpanBar {
  id: string;
  lane: number;
  /** 칸 번호 0– · 차지하는 칸 수 */
  col: number;
  span: number;
  /** 앞 · 뒤로 이어짐 (그 쪽 모서리를 둥글리지 않는다) */
  continuesBefore: boolean;
  continuesAfter: boolean;
}

export interface MoreMark {
  col: number;
  day: string;
  count: number;
}

/**
 * 며칠 줄(월 달력의 한 주 · 주 보기의 하루 종일 줄) 배치. 긴 일정부터 가장 윗줄 빈자리에 두고, 칸마다 maxRows 줄까지 보인다.
 * 넘치는 칸은 maxRows − 1 줄까지만 그리고 마지막 줄에 「N개 더」 — 막대는 보이는 칸끼리 이어 그린다
 */
export function layoutSpans(days: readonly string[], events: readonly PlacedEvent[], maxRows = Infinity): { bars: SpanBar[]; more: MoreMark[]; rows: number } {
  const n = days.length;
  const first = days[0]!;
  const last = days[n - 1]!;
  const segs = events
    .filter((e) => e.startDay <= last && e.endDay >= first)
    .map((e) => ({ e, c0: Math.max(0, dayDiff(first, e.startDay)), c1: Math.min(n - 1, dayDiff(first, e.endDay)) }))
    .sort((a, b) => a.c0 - b.c0 || b.c1 - b.c0 - (a.c1 - a.c0) || Number(b.e.allDay) - Number(a.e.allDay) || a.e.start - b.e.start || a.e.id.localeCompare(b.e.id));
  const taken: boolean[][] = [];
  const placed = segs.map((s) => {
    let lane = taken.findIndex((row) => row.slice(s.c0, s.c1 + 1).every((x) => !x));
    if (lane < 0) lane = taken.push(Array<boolean>(n).fill(false)) - 1;
    for (let c = s.c0; c <= s.c1; c++) taken[lane]![c] = true;
    return { ...s, lane };
  });
  const need = Array.from({ length: n }, (_, c) => placed.reduce((m, s) => (s.c0 <= c && c <= s.c1 ? Math.max(m, s.lane + 1) : m), 0));
  const overflow = need.map((r) => r > maxRows);
  const visible = (lane: number, c: number) => (overflow[c] ? lane < maxRows - 1 : true);
  const bars: SpanBar[] = [];
  for (const s of placed) {
    for (let c = s.c0; c <= s.c1; c++) {
      if (!visible(s.lane, c)) continue;
      let end = c;
      while (end + 1 <= s.c1 && visible(s.lane, end + 1)) end++;
      bars.push({ id: s.e.id, lane: s.lane, col: c, span: end - c + 1, continuesBefore: c > s.c0 || s.e.startDay < first, continuesAfter: end < s.c1 || s.e.endDay > last });
      c = end;
    }
  }
  const more = overflow.flatMap((o, c) => (o ? [{ col: c, day: days[c]!, count: placed.filter((s) => s.c0 <= c && c <= s.c1 && s.lane >= maxRows - 1).length }] : []));
  return { bars, more, rows: Math.min(taken.length, maxRows) };
}

export interface TimeBlock {
  id: string;
  /** 그날 0시부터 분 (그날 안으로 자름) */
  top: number;
  bottom: number;
  /** 겹치는 일정끼리 나란히 — 몇 번째 칸 · 모두 몇 칸 */
  col: number;
  cols: number;
  continuesBefore: boolean;
  continuesAfter: boolean;
}

/** 하루 종일 줄에 놓는 일정 — 하루 종일이거나 24시간 이상. 나머지는 시간표에 (밤을 넘기면 두 날에 나눠) */
export const inDayRow = (e: Pick<PlacedEvent, 'allDay' | 'start' | 'end'>) => e.allDay || e.end - e.start >= DAY_MIN;

/** 시간표 한 날의 일정 배치 — 시작 순으로 비어 있는 가장 왼쪽 칸에 두고, 서로 이어서 겹치는 묶음은 같은 칸 수를 나눠 쓴다 */
export function layoutDay(day: string, events: readonly PlacedEvent[]): TimeBlock[] {
  const d0 = toMinutes(day);
  const d1 = d0 + DAY_MIN;
  const segs = events
    .filter((e) => !inDayRow(e) && e.start < d1 && Math.max(e.end, e.start + 1) > d0)
    .map((e) => ({ e, top: Math.max(e.start, d0) - d0, bottom: Math.min(Math.max(e.end, e.start + 1), d1) - d0 }))
    .sort((a, b) => a.top - b.top || b.bottom - a.bottom || a.e.id.localeCompare(b.e.id));
  const out: TimeBlock[] = [];
  let group: TimeBlock[] = [];
  let ends: number[] = [];
  let groupEnd = -1;
  const close = () => {
    for (const b of group) b.cols = ends.length;
    group = [];
    ends = [];
  };
  for (const s of segs) {
    if (s.top >= groupEnd) close();
    let col = ends.findIndex((e) => e <= s.top);
    if (col < 0) col = ends.push(s.bottom) - 1;
    else ends[col] = s.bottom;
    groupEnd = Math.max(groupEnd, s.bottom);
    const b: TimeBlock = { id: s.e.id, top: s.top, bottom: s.bottom, col, cols: 1, continuesBefore: s.e.start < d0, continuesAfter: s.e.end > d1 };
    group.push(b);
    out.push(b);
  }
  close();
  return out;
}

/** 일정을 days 일 · minutes 분 옮긴 새 시작 · 끝 (하루 종일은 날만) */
export function moveEvent(ev: { start: string; end: string }, days: number, minutes: number): { start: string; end: string } {
  if (ev.start.length <= 10) return { start: addDays(ev.start, days), end: addDays(ev.end, days) };
  const d = days * DAY_MIN + minutes;
  return { start: fromMinutes(toMinutes(ev.start) + d), end: fromMinutes(toMinutes(ev.end) + d) };
}

/** 끝 시각만 minutes 분 바꾼 새 시작 · 끝 — 시작에서 minDuration 분보다 짧아지지 않고, 24시간에서 minDuration 분 모자란 데까지 */
export function resizeEvent(ev: { start: string; end: string }, minutes: number, minDuration = 15): { start: string; end: string } {
  const s = toMinutes(ev.start);
  // 24시간이 되면 하루 종일 줄로 옮겨 가 들고 있던 일정을 놓을 수 없다 — 한 눈금 모자라게 멈춘다
  return { start: ev.start, end: fromMinutes(Math.min(s + DAY_MIN - minDuration, Math.max(s + minDuration, toMinutes(ev.end) + minutes))) };
}

/** step 분 눈금으로 반올림 */
export const snapMinutes = (minutes: number, step: number) => Math.round(minutes / step) * step;

/** base 분에서 raw 분 끌었을 때 옮길 분 — 끝이 시간표 눈금(step)에 붙게. 09:10 에서 끌면 09:15 · 09:30 … */
export const snapFrom = (base: number, raw: number, step: number) => snapMinutes(base + raw, step) - base;

export interface EventCalendarProps {
  /** 읽어 주는 이름 (「12월 일정」) */
  label: string;
  events: CalendarEvent[];
  view?: CalendarView;
  defaultView?: CalendarView;
  onViewChange?: (view: CalendarView) => void;
  /** 보이는 날 (YYYY-MM-DD) — 월 보기는 그 달, 주 보기는 그 주 */
  date?: string;
  defaultDate?: string;
  onDateChange?: (date: string) => void;
  /** 오늘 (YYYY-MM-DD). 서버가 알면 넘긴다 — 없으면 화면이 뜬 뒤 timeZone 의 오늘을 표시한다 */
  today?: string;
  /** 지금 시각 (YYYY-MM-DDTHH:mm) — 지금 선. 없으면 화면이 뜬 뒤 timeZone 의 지금, 1분마다 */
  now?: string;
  timeZone?: string;
  /** 주 시작 — 0 일요일 (기본) · 1 월요일 */
  weekStartsOn?: 0 | 1;
  /** 월 보기 한 칸에 보일 줄 수 (넘치면 마지막 줄이 「N개 더」). 기본 3 */
  maxEventsPerDay?: number;
  /** 처음 굴려 둘 시각 (주 · 일 보기). 기본 8 */
  scrollToHour?: number;
  /** 끌기 · 키보드로 옮길 때의 분 눈금. 기본 15 */
  snap?: number;
  /** 보기 바꾸기 · 앞뒤 이동 줄 (기본 true) */
  showToolbar?: boolean;
  /** 주면 일정이 버튼이 된다 */
  onEventSelect?: (id: string) => void;
  /**
   * 주면 주 · 일 보기에서 시각 일정을 끌어 옮기고 아래 끝을 끌어 끝 시각을 바꾼다. 키보드는 Space 로 들고 ↑↓ 시각 · ←→ 날짜(주 보기) · Shift+↑↓ 끝 시각, Space 로 놓기(Esc 취소).
   * 놓을 때 한 번 — 받은 시작 · 끝(timeZone 의 'YYYY-MM-DDTHH:mm')으로 events 를 바꿔 다시 넘긴다
   */
  onEventChange?: (id: string, range: { start: string; end: string }) => void;
  className?: string;
}

const HOURS = Array.from({ length: 24 }, (_, h) => h);
/** 한 시간의 높이 — space.12 */
const HOUR = 'var(--space-12)';

const ymd = (t: UiText, day: string) => fill(t.monthDay, { m: Number(day.slice(5, 7)), d: Number(day.slice(8, 10)) });
const hm = (n: number) => fromMinutes(n).slice(11);

/** 일정의 읽어 주는 이름 — 제목, 날짜, 시각 (하루 종일) */
export function eventLabel(t: UiText, ev: { title: string }, p: PlacedEvent): string {
  if (p.allDay) return p.startDay === p.endDay ? fill(t.calendarEventAllDay, { title: ev.title, date: ymd(t, p.startDay) }) : fill(t.calendarEventDays, { title: ev.title, start: ymd(t, p.startDay), end: ymd(t, p.endDay) });
  return fill(t.calendarEventTime, { title: ev.title, when: whenText(t, p) });
}

/** 「11월 27일 09:00~10:00」 · 날을 넘기면 「11월 27일 22:00 ~ 11월 28일 01:00」 */
function whenText(t: UiText, p: Pick<PlacedEvent, 'start' | 'end'>): string {
  const s = fromMinutes(p.start);
  const e = fromMinutes(p.end);
  const endDay = fromMinutes(Math.max(p.start, p.end - 1)).slice(0, 10);
  if (endDay === s.slice(0, 10)) return fill(t.calendarTimeRange, { date: ymd(t, s.slice(0, 10)), start: s.slice(11), end: e.slice(11) });
  return fill(t.weekRange, { start: `${ymd(t, s.slice(0, 10))} ${s.slice(11)}`, end: `${ymd(t, e.slice(0, 10))} ${e.slice(11)}` });
}

/**
 * 일정 달력 — 월 · 주 · 일 보기. 월은 6주 칸에 하루 종일 · 여러 날 일정을 막대로 잇고 넘치면 「N개 더」, 주 · 일은 시간표에 시각 일정을 시작 · 끝 높이로 놓고 겹치면 나란히.
 * 오늘 표시와 지금 선은 today · now 를 넘겼거나 화면이 뜬 뒤에만 — 서버와 브라우저의 첫 그림이 같다
 */
export function EventCalendar({
  label,
  events,
  view: viewProp,
  defaultView = 'month',
  onViewChange,
  date: dateProp,
  defaultDate,
  onDateChange,
  today: todayProp,
  now: nowProp,
  timeZone = 'Asia/Seoul',
  weekStartsOn = 0,
  maxEventsPerDay = 3,
  scrollToHour = 8,
  snap = 15,
  showToolbar = true,
  onEventSelect,
  onEventChange,
  className,
}: EventCalendarProps) {
  const t = useUiText();
  const hydrated = useHydrated();
  const hintId = useId();
  const [view, setView] = useControllable(viewProp, defaultView, onViewChange);
  const [tick, setTick] = useState(0);
  // 지금 선 — 화면이 뜬 뒤에만, 1분마다 다시 그린다
  useEffect(() => {
    if (!hydrated || nowProp) return;
    const id = setInterval(() => setTick((n) => n + 1), 60_000);
    return () => clearInterval(id);
  }, [hydrated, nowProp]);
  const live = useMemo(() => (hydrated ? zoned(new Date(), timeZone) : null), [hydrated, timeZone, tick]);
  const today = todayProp ?? live?.key ?? null;
  const now = nowProp ?? (live ? `${live.key}T${live.time}` : null);

  const placed = useMemo(() => events.map((e) => ({ ev: e, p: placeEvent(e, timeZone) })), [events, timeZone]);
  const firstDay = placed.reduce<string | null>((a, x) => (a === null || x.p.startDay < a ? x.p.startDay : a), null);
  const [cursorState, setCursorState] = useState(defaultDate ?? todayProp ?? null);
  const cursor = dateProp ?? cursorState ?? today ?? firstDay ?? EPOCH;
  // 보일 날을 모르는 첫 그림(서버 · 하이드레이션 전) — 어림한 달을 보였다가 이번 달로 튀지 않게 화면이 뜰 때까지 숨긴다
  const guessing = dateProp === undefined && cursorState === null && today === null;
  const setCursor = (d: string) => {
    if (dateProp === undefined) setCursorState(d);
    onDateChange?.(d);
  };

  // 끄는 중인 일정 — 놓기 전까지는 화면에만 그린다
  const [drag, setDrag] = useState<{ id: string; start: string; end: string; via: 'pointer' | 'keyboard' } | null>(null);
  const pointer = useRef<{ id: string; mode: 'move' | 'end'; x0: number; y0: number; colPx: number; hourPx: number; origin: { start: string; end: string }; moved: boolean } | null>(null);
  const swallowClick = useRef(false);
  const [focusId, setFocusId] = useState<string | null>(null);
  const refocus = useRef<string | null>(null);
  const body = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);

  const shown = useMemo(
    () =>
      placed.map((x) => {
        if (drag?.id !== x.ev.id) return x;
        const p = placeEvent({ ...x.ev, start: drag.start, end: drag.end }, timeZone);
        return { ev: x.ev, p };
      }),
    [placed, drag, timeZone],
  );
  const byId = useMemo(() => new Map(shown.map((x) => [x.ev.id, x])), [shown]);

  const days = view === 'day' ? [cursor] : view === 'week' ? weekOf(cursor, weekStartsOn) : [];
  const weeks = view === 'month' ? monthWeeks(cursor, weekStartsOn) : [];
  const weekdayNames = weekOf(EPOCH, weekStartsOn).map((d) => t.weekdays[weekdayOf(d)]!);

  // 처음 · 보기를 바꿀 때 시간표를 scrollToHour 로 — 목록 칸 "안"만 굴린다
  useLayoutEffect(() => {
    const s = scroller.current;
    if (!s) return;
    // 반 시간 위부터 — 그 시각 눈금 글자가 위 가장자리에 잘리지 않게
    s.scrollTop = (s.scrollHeight / 24) * (scrollToHour - 0.5);
  }, [view, scrollToHour]);
  useLayoutEffect(() => {
    if (!refocus.current) return;
    body.current?.querySelector<HTMLElement>(`[data-event="${CSS.escape(refocus.current)}"]`)?.focus();
    refocus.current = null;
  });

  const title =
    view === 'month'
      ? fill(t.yearMonth, { y: Number(cursor.slice(0, 4)), m: Number(cursor.slice(5, 7)) })
      : view === 'week'
        ? fill(t.weekRange, { start: ymd(t, days[0]!), end: ymd(t, days[6]!) })
        : fill(t.dateFull, { y: Number(cursor.slice(0, 4)), m: Number(cursor.slice(5, 7)), d: Number(cursor.slice(8, 10)), w: t.weekdays[weekdayOf(cursor)]! });
  const step = (dir: 1 | -1) => setCursor(view === 'month' ? addMonths(monthStart(cursor), dir) : addDays(cursor, dir * (view === 'week' ? 7 : 1)));
  const openDay = (day: string) => {
    setCursor(day);
    setView('day');
  };
  const dayName = (day: string) => {
    const n = shown.filter((x) => x.p.startDay <= day && x.p.endDay >= day).length;
    const base = fill(t.dateFull, { y: Number(day.slice(0, 4)), m: Number(day.slice(5, 7)), d: Number(day.slice(8, 10)), w: t.weekdays[weekdayOf(day)]! }) + (day === today ? t.todayMark : '');
    return n ? fill(t.calendarDayOf, { date: base, n }) : base;
  };

  // 일정 사이 키보드 이동 — 보이는 차례대로 한 곳만 Tab 을 받는다
  const visibleDays = view === 'month' ? [weeks[0]![0]!, weeks[5]![6]!] : [days[0]!, days.at(-1)!];
  const order = shown
    .filter((x) => x.p.startDay <= visibleDays[1]! && x.p.endDay >= visibleDays[0]!)
    .sort((a, b) => a.p.start - b.p.start || a.ev.id.localeCompare(b.ev.id))
    .map((x) => x.ev.id);
  const tabId = focusId && order.includes(focusId) ? focusId : (order[0] ?? null);
  const interactive = !!(onEventSelect || onEventChange);

  const commit = (id: string, range: { start: string; end: string }) => {
    const x = placed.find((v) => v.ev.id === id);
    setDrag(null);
    if (!x) return;
    const before = { start: wallTime(x.ev.start, timeZone), end: wallTime(x.ev.end, timeZone) };
    if (before.start === range.start && before.end === range.end) return;
    onEventChange?.(id, range);
    haptic('selection');
    announce(fill(t.calendarChanged, { title: x.ev.title, when: whenText(t, { start: toMinutes(range.start), end: toMinutes(range.end) }) }));
  };

  // 키보드로 들고 옮길 수 있는 일정 — 주 · 일 보기의 시간표 일정만
  const canChangeOf = (id: string) => {
    const x = byId.get(id);
    return !!x && !!onEventChange && view !== 'month' && !inDayRow(x.p);
  };

  const onEventKey = (e: KeyboardEvent<HTMLElement>, id: string) => {
    const x = byId.get(id);
    if (!x) return;
    const held = drag?.id === id && drag.via === 'keyboard' ? drag : null;
    const canChange = canChangeOf(id);
    if (canChange && (e.key === ' ' || (held && e.key === 'Enter'))) {
      e.preventDefault();
      if (held) commit(id, held);
      else {
        setDrag({ id, start: wallTime(x.ev.start, timeZone), end: wallTime(x.ev.end, timeZone), via: 'keyboard' });
        announce(fill(t.calendarPicked, { label: eventLabel(t, x.ev, x.p) }));
      }
      return;
    }
    if (held) {
      if (e.key === 'Escape') {
        e.preventDefault();
        setDrag(null);
        announce(t.calendarCancelled);
        return;
      }
      const vertical = e.key === 'ArrowUp' || e.key === 'ArrowDown';
      const horizontal = (e.key === 'ArrowLeft' || e.key === 'ArrowRight') && view === 'week' && !e.shiftKey;
      if (!vertical && !horizontal) return;
      e.preventDefault();
      const dir = e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 1;
      const next = vertical && e.shiftKey ? resizeEvent(held, dir * snap, snap) : moveEvent(held, horizontal ? dir : 0, vertical ? dir * snap : 0);
      refocus.current = id;
      setDrag({ ...held, ...next });
      announce(whenText(t, { start: toMinutes(next.start), end: toMinutes(next.end) }), { politeness: 'assertive' });
      return;
    }
    const i = order.indexOf(id);
    const to = rovingIndex(e.key, i, order.length, { orientation: 'both', wrap: false });
    if (to === null) return;
    e.preventDefault();
    setFocusId(order[to]!);
    refocus.current = order[to]!;
  };

  const onBlockPointerDown = (e: PointerEvent<HTMLElement>, id: string) => {
    const x = byId.get(id);
    if (!onEventChange || e.button !== 0 || !x || inDayRow(x.p)) return;
    const layer = (e.currentTarget.closest('[data-layer]') as HTMLElement | null)?.getBoundingClientRect();
    if (!layer) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    swallowClick.current = false;
    const edge = (e.target as HTMLElement).closest('[data-edge]') ? 'end' : 'move';
    pointer.current = { id, mode: edge, x0: e.clientX, y0: e.clientY, colPx: layer.width / days.length, hourPx: layer.height / 24, origin: { start: wallTime(x.ev.start, timeZone), end: wallTime(x.ev.end, timeZone) }, moved: false };
  };
  const onBlockPointerMove = (e: PointerEvent<HTMLElement>) => {
    const p = pointer.current;
    if (!p) return;
    const dx = e.clientX - p.x0;
    const dy = e.clientY - p.y0;
    // 손 떨림(3px)까지는 누르기로 본다
    if (!p.moved && Math.abs(dx) < 3 && Math.abs(dy) < 3) return;
    p.moved = true;
    const minutes = snapFrom(toMinutes(p.mode === 'end' ? p.origin.end : p.origin.start), (dy / (p.hourPx || 1)) * 60, snap);
    const dDays = view === 'week' ? Math.round(dx / (p.colPx || 1)) : 0;
    setDrag({ id: p.id, via: 'pointer', ...(p.mode === 'end' ? resizeEvent(p.origin, minutes, snap) : moveEvent(p.origin, dDays, minutes)) });
  };
  const onBlockPointerUp = () => {
    const p = pointer.current;
    pointer.current = null;
    if (!p?.moved) return;
    swallowClick.current = true;
    if (drag?.id === p.id) commit(p.id, drag);
    else setDrag(null);
  };

  /** 일정 하나의 요소 — 버튼(누르기 · 끌기) 또는 읽기 전용 글 */
  const seen = new Set<string>();
  const eventProps = (id: string) => {
    const isFirst = !seen.has(id);
    seen.add(id);
    const x = byId.get(id)!;
    const name = eventLabel(t, x.ev, x.p);
    const timed = !inDayRow(x.p) && view !== 'month' && !!onEventChange;
    return {
      'data-event': isFirst ? id : undefined,
      'aria-label': name,
      ...(interactive
        ? {
            type: 'button' as const,
            tabIndex: isFirst && id === tabId ? 0 : -1,
            'aria-describedby': timed ? hintId : undefined,
            onClick: () => {
              if (swallowClick.current) swallowClick.current = false;
              else onEventSelect?.(id);
            },
            onFocus: () => setFocusId(id),
            onKeyDown: (e: KeyboardEvent<HTMLElement>) => onEventKey(e, id),
            // 버튼은 Space 를 뗄 때 눌린다 — 들기 · 놓기로 쓴 Space 가 누르기가 되지 않게 (들 수 없는 일정은 Space 가 누르기)
            onKeyUp: (e: KeyboardEvent<HTMLElement>) => e.key === ' ' && canChangeOf(id) && e.preventDefault(),
            onBlur: () => {
              if (refocus.current === id) return;
              if (drag?.id === id && drag.via === 'keyboard') setDrag(null);
            },
            ...(timed
              ? {
                  onPointerDown: (e: PointerEvent<HTMLElement>) => onBlockPointerDown(e, id),
                  onPointerMove: onBlockPointerMove,
                  onPointerUp: onBlockPointerUp,
                  onPointerCancel: () => {
                    pointer.current = null;
                    setDrag(null);
                  },
                }
              : {}),
          }
        : { role: 'img' as const }),
    };
  };
  const Ev = interactive ? 'button' : 'div';

  const spanBar = (b: SpanBar, row: number, compact: boolean) => {
    const x = byId.get(b.id)!;
    const tone = x.ev.tone ?? 'accent';
    const timed = !x.p.allDay && x.p.startDay === x.p.endDay;
    return (
      <Ev
        key={`${b.id}:${b.col}`}
        {...eventProps(b.id)}
        className={cn(
          'mx-1 flex h-5 min-w-0 items-center gap-1 self-center overflow-hidden px-1 text-left text-caption whitespace-nowrap',
          'outline-offset-1 focus-visible:outline-2 focus-visible:outline-focus',
          timed ? 'rounded-sm text-text' : cn('rounded-sm', pillSoft[tone]),
          b.continuesBefore && 'ml-0 rounded-l-none',
          b.continuesAfter && 'mr-0 rounded-r-none',
          interactive && 'cursor-pointer',
        )}
        style={{ gridColumn: `${b.col + 1} / span ${b.span}`, gridRow: row }}
      >
        {timed && <span aria-hidden className={cn('size-2 shrink-0 rounded-full', toneClass[tone].bg)} />}
        {timed && !compact && (
          <span aria-hidden className="shrink-0 text-text-muted tabular-nums">
            {hm(x.p.start)}
          </span>
        )}
        <span aria-hidden className="min-w-0 truncate font-semibold">
          {x.ev.title}
        </span>
      </Ev>
    );
  };

  const moreButton = (m: MoreMark, row: number) => (
    <button
      key={`more:${m.day}`}
      type="button"
      onClick={() => openDay(m.day)}
      aria-label={fill(t.calendarMoreOf, { date: ymd(t, m.day), n: m.count })}
      className="mx-1 flex h-5 min-w-0 cursor-pointer items-center self-center rounded-sm px-1 text-left text-caption font-semibold whitespace-nowrap text-text-muted outline-offset-1 hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-focus"
      style={{ gridColumn: m.col + 1, gridRow: row }}
    >
      <span className="truncate @xl:hidden">{fill(t.calendarMoreShort, { n: m.count })}</span>
      <span className="hidden truncate @xl:inline">{fill(t.calendarMore, { n: m.count })}</span>
    </button>
  );

  const dateNumber = (day: string, outside: boolean) => (
    <span
      aria-hidden
      className={cn(
        'flex size-6 items-center justify-center rounded-full text-caption tabular-nums',
        day === today ? 'bg-accent-strong font-bold text-on-accent' : outside ? 'text-text-subtle' : 'text-text',
      )}
    >
      {Number(day.slice(8, 10))}
    </span>
  );

  const monthView = () => (
    <div role="group" aria-label={title} className="overflow-hidden rounded-md bg-surface ring-1 ring-border">
      <div aria-hidden className="grid grid-cols-7 border-b border-border">
        {weekdayNames.map((w) => (
          <span key={w} className="py-2 text-center text-caption text-text-subtle">
            {w}
          </span>
        ))}
      </div>
      {weeks.map((week, wi) => {
        const { bars, more } = layoutSpans(
          week,
          shown.map((x) => x.p),
          maxEventsPerDay,
        );
        return (
          <div
            key={week[0]}
            className={cn('grid grid-cols-7 pb-1', wi < 5 && 'border-b border-border')}
            style={{ gridTemplateRows: `var(--space-10) repeat(${maxEventsPerDay}, var(--space-6))` }}
          >
            {week.map((day, c) => (
              <span key={`bg:${day}`} aria-hidden className={cn('-mb-1', c > 0 && 'border-l border-border', day.slice(0, 7) !== cursor.slice(0, 7) && 'bg-surface-2')} style={{ gridColumn: c + 1, gridRow: '1 / -1' }} />
            ))}
            {week.map((day, c) => (
              <button
                key={day}
                type="button"
                aria-label={dayName(day)}
                aria-current={day === today ? 'date' : undefined}
                onClick={() => openDay(day)}
                className="flex cursor-pointer items-start justify-center pt-1 -outline-offset-2 focus-visible:outline-2 focus-visible:outline-focus"
                style={{ gridColumn: c + 1, gridRow: 1 }}
              >
                {dateNumber(day, day.slice(0, 7) !== cursor.slice(0, 7))}
              </button>
            ))}
            {bars.map((b) => spanBar(b, b.lane + 2, true))}
            {more.map((m) => moreButton(m, maxEventsPerDay + 1))}
          </div>
        );
      })}
    </div>
  );

  const nowMin = now ? toMinutes(now) : null;
  const timeView = () => {
    const n = days.length;
    const cols = `var(--space-16) repeat(${n}, minmax(0, 1fr))`;
    const allDay = layoutSpans(
      days,
      shown.filter((x) => inDayRow(x.p)).map((x) => x.p),
      view === 'day' ? Infinity : maxEventsPerDay,
    );
    // 한 겹에 모두 그린다 — 다른 날로 끌어도 같은 요소라 포인터를 놓치지 않는다
    const segCount = new Map<string, number>();
    const blocks = days.flatMap((day, di) =>
      layoutDay(
        day,
        shown.map((x) => x.p),
      ).map((b) => {
        const k = segCount.get(b.id) ?? 0;
        segCount.set(b.id, k + 1);
        return { ...b, di, key: `${b.id}#${k}` };
      }),
    );
    return (
      <div role="group" aria-label={title} className="overflow-hidden rounded-md bg-surface ring-1 ring-border">
        <div className="grid border-b border-border" style={{ gridTemplateColumns: cols }}>
          <span aria-hidden />
          {days.map((day) => (
            <button
              key={day}
              type="button"
              aria-label={dayName(day)}
              aria-current={day === today ? 'date' : undefined}
              onClick={() => openDay(day)}
              disabled={view === 'day'}
              className="flex min-w-0 cursor-pointer flex-col items-center gap-1 border-l border-border py-2 -outline-offset-2 focus-visible:outline-2 focus-visible:outline-focus disabled:cursor-default"
            >
              <span aria-hidden className="text-caption text-text-subtle">
                {t.weekdays[weekdayOf(day)]}
              </span>
              {dateNumber(day, false)}
            </button>
          ))}
        </div>
        {(allDay.bars.length > 0 || allDay.more.length > 0) && (
          <div className="grid border-b border-border py-1" style={{ gridTemplateColumns: cols }}>
            <span className="flex items-center justify-end pr-2 text-caption text-text-subtle">{t.calendarAllDay}</span>
            <div className="grid border-l border-border" style={{ gridColumn: '2 / -1', gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))`, gridTemplateRows: `repeat(${Math.max(1, allDay.rows)}, var(--space-6))` }}>
              {allDay.bars.map((b) => spanBar(b, b.lane + 1, false))}
              {allDay.more.map((m) => moreButton(m, maxEventsPerDay))}
            </div>
          </div>
        )}
        <div ref={scroller} className="overflow-y-auto overscroll-y-contain" style={{ maxHeight: `calc(${HOUR} * 10)` }}>
          <div className="relative grid" style={{ gridTemplateColumns: cols, height: `calc(${HOUR} * 24)` }}>
            <div aria-hidden className="relative">
              {HOURS.slice(1).map((h) => (
                <span key={h} className="absolute right-2 -translate-y-1/2 text-caption text-text-subtle tabular-nums" style={{ top: `calc(${HOUR} * ${h})` }}>
                  {`${pad2(h)}:00`}
                </span>
              ))}
            </div>
            {days.map((day) => {
              const d0 = toMinutes(day);
              const showNow = nowMin !== null && nowMin >= d0 && nowMin < d0 + DAY_MIN;
              return (
                <div key={day} aria-hidden className="relative border-l border-border">
                  {HOURS.slice(1).map((h) => (
                    <span key={h} className="absolute inset-x-0 border-t border-border" style={{ top: `calc(${HOUR} * ${h})` }} />
                  ))}
                  {showNow && (
                    <span data-now className="pointer-events-none absolute inset-x-0 z-2 h-px bg-danger" style={{ top: `calc(${HOUR} * ${(nowMin - d0) / 60})` }}>
                      <span className="absolute -top-1 -left-1 size-2 rounded-full bg-danger" />
                    </span>
                  )}
                </div>
              );
            })}
            <div data-layer role="list" aria-label={title} className="pointer-events-none absolute inset-0" style={{ gridColumn: '2 / -1', gridRow: 1 }}>
              {blocks.map((b) => {
                const x = byId.get(b.id)!;
                const tone = x.ev.tone ?? 'accent';
                const dragging = drag?.id === b.id;
                const short = b.bottom - b.top < 45;
                return (
                  <div key={b.key} role="listitem" className="contents">
                    <Ev
                      {...eventProps(b.id)}
                      className={cn(
                        'pointer-events-auto absolute flex min-w-0 overflow-hidden rounded-sm px-1 text-left text-caption',
                        short ? 'items-center gap-1' : 'flex-col',
                        'outline-offset-1 focus-visible:outline-2 focus-visible:outline-focus',
                        pillSoft[tone],
                        b.continuesBefore && 'rounded-t-none',
                        b.continuesAfter && 'rounded-b-none',
                        interactive && 'cursor-pointer',
                        onEventChange && 'touch-none select-none',
                        dragging ? 'z-3 shadow-2' : 'z-1 ring-1 ring-surface',
                      )}
                      style={{
                        top: `calc(${HOUR} * ${b.top / 60})`,
                        height: `max(var(--space-5), calc(${HOUR} * ${(b.bottom - b.top) / 60}))`,
                        left: `calc(100% / ${n} * ${b.di + b.col / b.cols})`,
                        width: `calc(100% / ${n * b.cols} - var(--space-1))`,
                      }}
                    >
                      <span aria-hidden className="min-w-0 truncate font-semibold">
                        {x.ev.title}
                      </span>
                      <span aria-hidden className="min-w-0 truncate tabular-nums">
                        {`${hm(x.p.start)}~${hm(x.p.end)}`}
                      </span>
                      {onEventChange && !b.continuesAfter && <span aria-hidden data-edge="end" className="absolute inset-x-0 bottom-0 h-2 cursor-ns-resize" />}
                    </Ev>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  };

  const prevLabel = view === 'month' ? t.prevMonth : view === 'week' ? t.calendarPrevWeek : t.calendarPrevDay;
  const nextLabel = view === 'month' ? t.nextMonth : view === 'week' ? t.calendarNextWeek : t.calendarNextDay;

  return (
    <div role="group" aria-label={label} className={cn('@container flex min-w-0 flex-col gap-3', className)}>
      {onEventChange && (
        <span id={hintId} className="sr-only">
          {t.calendarChangeHint}
        </span>
      )}
      {showToolbar && (
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1">
            <IconButton label={prevLabel} icon={ChevronLeft} onClick={() => step(-1)} />
            <IconButton label={nextLabel} icon={ChevronRight} onClick={() => step(1)} />
            <Button variant="secondary" size="sm" disabled={!today} onClick={() => today && setCursor(today)}>
              {t.today}
            </Button>
          </div>
          {/* 좁으면 제목이 한 줄을 다 쓰고 버튼은 아래 줄로 */}
          <span aria-live="polite" className={cn('order-first min-w-0 basis-full truncate text-headline text-text tabular-nums @xl:order-none @xl:basis-0 @xl:flex-1', guessing && 'invisible')}>
            {title}
          </span>
          <SegmentedControl
            label={t.calendarView}
            options={[
              { value: 'month', label: t.calendarMonth },
              { value: 'week', label: t.calendarWeek },
              { value: 'day', label: t.calendarDay },
            ]}
            value={view}
            onValueChange={(v) => {
              setDrag(null);
              setView(v as CalendarView);
            }}
          />
        </div>
      )}
      <div ref={body} className={guessing ? 'invisible' : undefined}>
        {view === 'month' ? monthView() : timeView()}
      </div>
    </div>
  );
}
