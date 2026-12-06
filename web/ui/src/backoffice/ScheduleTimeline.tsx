'use client';
import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react';
import { SegmentedControl } from '../inputs/SegmentedControl.tsx';
import { useControllable } from '../inputs/hooks.ts';
import { announce } from '../lib/announce.ts';
import { toneClass, type ChartTone } from '../lib/chart.ts';
import { cn } from '../lib/cn.ts';
import { addDays, dayDiff, monthEnd, monthStart, weekdayOf, zonedDay } from '../lib/dates.ts';
import { fill } from '../lib/uiText.ts';
import { useHydrated } from '../lib/useHydrated.ts';
import { useUiText } from '../theme/UiTextProvider.tsx';
import { ChartTooltip } from './ChartTooltip.tsx';

/* 날짜는 'YYYY-MM-DD' 문자열 그대로 다룬다 (DateRangePicker 와 같다) — 시간대 때문에 하루가 밀리지 않고, 서버와 브라우저가 같은 칸을 그린다 */

export interface ScheduleItem {
  id: string;
  label: string;
  /** 시작일 · 끝일 (끝일 포함) */
  start: string;
  end: string;
  /** 놓일 줄 id. 없으면 첫 줄 */
  lane?: string;
  tone?: ChartTone;
  /** 말풍선에 더 보일 한 줄 (「예약 중」) */
  description?: string;
  /** 진행 0–1 — 막대 아래에 같은 계열 색 줄로 채운다 (간트) */
  progress?: number;
}

export interface ScheduleLane {
  id: string;
  label: string;
}

export type ScheduleZoom = 'month' | 'week';

/** 끌어서 바꾸는 쪽 — 통째로 옮기기 · 시작일 · 끝일 */
export type ScheduleDragMode = 'move' | 'start' | 'end';

/**
 * 기간을 days 일 만큼 옮기거나(move) 한쪽 끝만 바꾼다. 보이는 기간 [min, max] 밖으로 나가지 않고, 시작이 끝을 넘지 않는다.
 * 옮길 때는 길이를 지킨 채 벽에서 멈춘다
 */
export function shiftRange(range: { start: string; end: string }, mode: ScheduleDragMode, days: number, min: string, max: string): { start: string; end: string } {
  if (mode === 'move') {
    const len = dayDiff(range.start, range.end);
    const lo = dayDiff(range.start, min);
    const hi = dayDiff(range.end, max);
    const d = Math.min(Math.max(days, Math.min(0, lo)), Math.max(0, hi));
    return { start: addDays(range.start, d), end: addDays(range.start, d + len) };
  }
  if (mode === 'start') {
    const next = addDays(range.start, days);
    return { start: next < min ? min : next > range.end ? range.end : next, end: range.end };
  }
  const next = addDays(range.end, days);
  return { start: range.start, end: next > max ? max : next < range.start ? range.start : next };
}

// 예전 가져오기 경로 (test/scheduleTimeline) — 정본은 lib/dates
export { dayDiff };

/** 보일 기간 — 기간들의 처음 달 1일부터 마지막 달 끝날까지. 없으면 null */
export function scheduleRange(items: readonly Pick<ScheduleItem, 'start' | 'end'>[]): { start: string; end: string } | null {
  if (!items.length) return null;
  const s = items.reduce((a, x) => (x.start < a ? x.start : a), items[0]!.start);
  const e = items.reduce((a, x) => (x.end > a ? x.end : a), items[0]!.end);
  return { start: monthStart(s), end: monthEnd(e) };
}

/** 눈금 — month 는 매달 1일, week 는 매주 월요일. 기간 안의 것만 */
export function scheduleTicks(start: string, end: string, zoom: ScheduleZoom): string[] {
  const out: string[] = [];
  if (zoom === 'month') {
    for (let d = start.endsWith('-01') ? start : addDays(monthEnd(start), 1); d <= end; d = addDays(monthEnd(d), 1)) out.push(d);
  } else {
    const dow = weekdayOf(start);
    for (let d = addDays(start, (8 - dow) % 7); d <= end; d = addDays(d, 7)) out.push(d);
  }
  return out;
}

/** 한 줄 안에서 겹치는 기간은 아랫줄로 — 시작이 빠른 것부터 비어 있는 가장 윗줄에 둔다. id → 줄 번호, 줄 수 */
export function packRows(items: readonly Pick<ScheduleItem, 'id' | 'start' | 'end'>[]): { row: Map<string, number>; rows: number } {
  const ends: string[] = [];
  const row = new Map<string, number>();
  for (const x of [...items].sort((a, b) => (a.start === b.start ? a.end.localeCompare(b.end) : a.start.localeCompare(b.start)))) {
    let r = ends.findIndex((e) => e < x.start);
    if (r < 0) r = ends.push(x.end) - 1;
    else ends[r] = x.end;
    row.set(x.id, r);
  }
  return { row, rows: Math.max(1, ends.length) };
}

/**
 * 키보드 이동 — ←→ 같은 줄의 앞 · 뒤 기간, ↑↓ 위 · 아래 줄에서 시작이 가장 가까운 기간, Home · End 처음 · 마지막. 갈 곳이 없으면 null.
 * lanes 는 줄마다 시작일 차례로 늘어선 기간
 */
export function scheduleMove(lanes: readonly (readonly Pick<ScheduleItem, 'id' | 'start'>[])[], id: string, key: string): string | null {
  const flat = lanes.flat();
  if (key === 'Home') return flat[0]?.id ?? null;
  if (key === 'End') return flat.at(-1)?.id ?? null;
  const li = lanes.findIndex((l) => l.some((x) => x.id === id));
  if (li < 0) return null;
  const lane = lanes[li]!;
  const i = lane.findIndex((x) => x.id === id);
  if (key === 'ArrowRight') return lane[i + 1]?.id ?? null;
  if (key === 'ArrowLeft') return lane[i - 1]?.id ?? null;
  if (key === 'ArrowDown' || key === 'ArrowUp') {
    const step = key === 'ArrowDown' ? 1 : -1;
    for (let j = li + step; j >= 0 && j < lanes.length; j += step) {
      const other = lanes[j]!;
      if (!other.length) continue;
      const from = lane[i]!.start;
      return other.reduce((best, x) => (Math.abs(dayDiff(x.start, from)) < Math.abs(dayDiff(best.start, from)) ? x : best)).id;
    }
  }
  return null;
}

// 기간 칠 — 옅은 바탕 위 본문 글자(대비 검사를 거친 짝)와 같은 계열의 테두리
const softTone: Record<ChartTone, string> = {
  accent: 'bg-accent-soft inset-ring-accent',
  success: 'bg-success-soft inset-ring-success',
  warning: 'bg-warning-soft inset-ring-warning',
  danger: 'bg-danger-soft inset-ring-danger',
  neutral: 'bg-surface-2 inset-ring-border-strong',
};

export interface ScheduleTimelineProps {
  /** 읽어 주는 이름 (「2027년 공개 일정」) */
  label: string;
  items: ScheduleItem[];
  /** 줄. 없으면 한 줄 */
  lanes?: ScheduleLane[];
  /** 보일 기간 — 없으면 기간들의 처음 달 1일 ~ 마지막 달 끝날 */
  start?: string;
  end?: string;
  zoom?: ScheduleZoom;
  defaultZoom?: ScheduleZoom;
  onZoomChange?: (zoom: ScheduleZoom) => void;
  /** 월 · 주 바꾸기를 위에 둔다 (기본 true) */
  showZoom?: boolean;
  /** 오늘 (YYYY-MM-DD). 서버가 알면 넘긴다 — 없으면 화면이 뜬 뒤 timeZone 의 오늘로 선을 긋는다 */
  today?: string;
  timeZone?: string;
  /** 주면 기간이 버튼이 된다 (누르기 · Enter) */
  onItemSelect?: (id: string) => void;
  /**
   * 주면 기간을 끌어서 옮기고(가운데) 양 끝을 끌어 늘이고 줄인다. 키보드는 Space 로 들고 ←→ 로 하루씩, Shift+←→ 로 끝일을 바꾼 뒤 Space · Enter 로 놓는다(Esc 취소).
   * 놓을 때 한 번 부른다 — 받은 기간으로 items 를 바꿔 다시 넘긴다
   */
  onItemChange?: (id: string, range: { start: string; end: string }) => void;
  className?: string;
}

/**
 * 기간 일정표 — 가로 날짜 축 위에 기간 막대(공개일 · 행사 기간 · 공지 기간)를 줄마다 놓는다. 겹치면 아랫줄로 내린다.
 * 월 · 주로 확대하고, 막대를 가리키거나 포커스하면 말풍선. 오늘 선은 서버가 넘긴 today 가 있거나 화면이 뜬 뒤에만 긋는다
 */
export function ScheduleTimeline({
  label,
  items,
  lanes: lanesProp,
  start: startProp,
  end: endProp,
  zoom: zoomProp,
  defaultZoom = 'month',
  onZoomChange,
  showZoom = true,
  today: todayProp,
  timeZone = 'Asia/Seoul',
  onItemSelect,
  onItemChange,
  className,
}: ScheduleTimelineProps) {
  const t = useUiText();
  const hydrated = useHydrated();
  const [zoom, setZoom] = useControllable(zoomProp, defaultZoom, onZoomChange);
  const [focusId, setFocusId] = useState<string | null>(null);
  const [active, setActive] = useState<{ id: string; x: number; y: number; above: number } | null>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const nameCol = useRef<HTMLDivElement>(null);
  const els = useRef(new Map<string, HTMLElement>());
  const hintId = useId();
  // 끄는 중인 기간 — 놓기 전까지는 화면에만 그리고 부모에게 알리지 않는다
  const [drag, setDrag] = useState<{ id: string; start: string; end: string; via: 'pointer' | 'keyboard' } | null>(null);
  const pointer = useRef<{ id: string; mode: ScheduleDragMode; x0: number; dayPx: number; origin: { start: string; end: string }; moved: boolean } | null>(null);
  // 끌고 난 직후의 click 은 누르기(onItemSelect)가 아니다
  const swallowClick = useRef(false);

  const auto = scheduleRange(items);
  const start = startProp ?? auto?.start ?? '2000-01-01';
  const end = endProp ?? auto?.end ?? start;
  const days = Math.max(1, dayDiff(start, end) + 1);
  const ticks = scheduleTicks(start, end, zoom);
  const today = todayProp ?? (hydrated ? zonedDay(new Date(), timeZone) : null);
  const showToday = today !== null && today >= start && today <= end;

  const lanes = useMemo<ScheduleLane[]>(() => lanesProp ?? [{ id: '', label }], [lanesProp, label]);
  const byLane = useMemo(
    () =>
      lanes.map((l, li) =>
        items.filter((x) => x.end >= start && x.start <= end && (x.lane === l.id || (li === 0 && !lanes.some((o) => o.id === x.lane)))).sort((a, b) => a.start.localeCompare(b.start) || a.end.localeCompare(b.end)),
      ),
    [lanes, items, start, end],
  );
  const packed = useMemo(() => byLane.map((l) => packRows(l)), [byLane]);
  const tabId = focusId && byLane.some((l) => l.some((x) => x.id === focusId)) ? focusId : (byLane.flat()[0]?.id ?? null);

  // 처음 뜰 때 오늘이 보이게 — 목록 칸 "안"만 옆으로 굴린다
  const scrolled = useRef(false);
  useEffect(() => {
    const s = scroller.current;
    const line = s?.querySelector<HTMLElement>('[data-today]');
    if (scrolled.current || !s || !line) return;
    scrolled.current = true;
    s.scrollLeft = Math.max(0, line.offsetLeft - s.clientWidth / 3);
  }, [showToday]);

  const fmt = (day: string) => {
    const [y, m, d] = day.split('-').map(Number) as [number, number, number];
    return fill(t.dateYmd, { y, m, d });
  };
  const at = (day: string): CSSProperties => ({ left: `calc(var(--day) * ${Math.max(0, dayDiff(start, day))})` });

  const point = (id: string) => {
    const el = els.current.get(id);
    const box = content.current;
    if (!el || !box) return;
    const b = box.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    setActive({ id, x: r.left - b.left + Math.min(r.width, b.right - r.left) / 2, y: r.bottom - b.top + 4, above: r.top - b.top - 4 });
  };
  const focus = (id: string) => {
    setFocusId(id);
    els.current.get(id)?.focus();
  };
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!tabId) return;
    if (e.key === 'Escape') return setActive(null);
    const next = scheduleMove(byLane, tabId, e.key);
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(e.key)) e.preventDefault();
    if (next) focus(next);
  };
  const found = active ? items.find((x) => x.id === active.id) : undefined;
  const cur = found && drag?.id === found.id ? { ...found, start: drag.start, end: drag.end } : found;
  // 끄는 동안 말풍선이 막대를 따라가게
  useLayoutEffect(() => {
    if (drag) point(drag.id);
  }, [drag?.start, drag?.end]);

  const commit = (id: string, range: { start: string; end: string }) => {
    const x = items.find((v) => v.id === id);
    setDrag(null);
    if (!x || (x.start === range.start && x.end === range.end)) return;
    onItemChange?.(id, range);
    announce(fill(t.scheduleChanged, { label: x.label, start: fmt(range.start), end: fmt(range.end) }));
  };
  const onBarKey = (e: KeyboardEvent<HTMLElement>, x: ScheduleItem) => {
    if (!onItemChange) return;
    const held = drag?.id === x.id && drag.via === 'keyboard' ? drag : null;
    if (e.key === ' ' || (held && e.key === 'Enter')) {
      e.preventDefault();
      e.stopPropagation();
      if (held) commit(x.id, held);
      else {
        setDrag({ id: x.id, start: x.start, end: x.end, via: 'keyboard' });
        announce(fill(t.schedulePicked, { label: x.label }));
      }
      return;
    }
    if (!held) return;
    e.stopPropagation();
    if (e.key === 'Escape') {
      setDrag(null);
      announce(t.scheduleCancelled);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      setDrag({ ...held, ...shiftRange(held, e.shiftKey ? 'end' : 'move', e.key === 'ArrowRight' ? 1 : -1, start, end) });
    } else if (e.key !== 'Tab') return;
    if (e.key === 'Tab') setDrag(null);
    else e.preventDefault();
  };
  const onBarPointerDown = (e: PointerEvent<HTMLElement>, x: ScheduleItem, len: number) => {
    if (!onItemChange || e.button !== 0) return;
    const edge = (e.target as HTMLElement).closest<HTMLElement>('[data-edge]')?.dataset.edge as ScheduleDragMode | undefined;
    e.currentTarget.setPointerCapture(e.pointerId);
    swallowClick.current = false;
    pointer.current = { id: x.id, mode: edge ?? 'move', x0: e.clientX, dayPx: e.currentTarget.getBoundingClientRect().width / Math.max(1, len), origin: { start: x.start, end: x.end }, moved: false };
  };
  const onBarPointerMove = (e: PointerEvent<HTMLElement>) => {
    const p = pointer.current;
    if (!p) return;
    const dx = e.clientX - p.x0;
    // 손 떨림(3px)까지는 누르기로 본다
    if (!p.moved && Math.abs(dx) < 3) return;
    p.moved = true;
    setDrag({ id: p.id, via: 'pointer', ...shiftRange(p.origin, p.mode, Math.round(dx / (p.dayPx || 1)), start, end) });
  };
  // 말풍선은 최상위 층이라 굴림 칸에 잘리지 않는다 — 옆으로 굴리면 고른 막대의 보이는 부분 가운데로 옮기고, 다 가려지면 닫는다 (끄는 동안은 그대로)
  const onScroll = () => {
    const el = active && !drag ? els.current.get(active.id) : undefined;
    const s = scroller.current;
    const box = content.current;
    if (!active || !el || !s || !box) return;
    const r = el.getBoundingClientRect();
    const v = s.getBoundingClientRect();
    const left = Math.max(r.left, v.left + (nameCol.current?.offsetWidth ?? 0));
    const right = Math.min(r.right, v.right);
    if (right <= left) return setActive(null);
    const x = (left + right) / 2 - box.getBoundingClientRect().left;
    if (Math.abs(x - active.x) > 0.5) setActive({ ...active, x });
  };
  const onBarPointerUp = () => {
    const p = pointer.current;
    pointer.current = null;
    if (!p?.moved) return;
    swallowClick.current = true;
    if (drag?.id === p.id) commit(p.id, drag);
  };

  return (
    <div role="group" aria-label={label} className={cn('flex min-w-0 flex-col gap-3', className)}>
      {onItemChange && (
        <span id={hintId} className="sr-only">
          {t.scheduleChangeHint}
        </span>
      )}
      {showZoom && (
        <div className="flex justify-end">
          <SegmentedControl
            label={t.scheduleZoom}
            options={[
              { value: 'month', label: t.scheduleMonth },
              { value: 'week', label: t.scheduleWeek },
            ]}
            value={zoom}
            onValueChange={(v) => {
              setActive(null);
              setZoom(v as ScheduleZoom);
            }}
          />
        </div>
      )}
      <div ref={scroller} onScroll={onScroll} className="min-w-0 overflow-x-auto overscroll-x-contain rounded-md ring-1 ring-border">
        <div
          ref={content}
          onKeyDown={onKey}
          onPointerLeave={() => setActive(null)}
          className="relative w-max min-w-full"
          style={{ '--day': zoom === 'month' ? 'var(--space-1)' : 'var(--space-6)' } as CSSProperties}
        >
          {/* 날짜 축 */}
          <div aria-hidden className="flex border-b border-border">
            <div ref={nameCol} className="sticky left-0 z-10 w-32 shrink-0 border-r border-border bg-surface" />
            {/* 위 칸은 달 · 주 이름, 아래 칸은 오늘 표시 — 오늘이 눈금 가까이여도 글이 겹치지 않는다 */}
            <div className="relative h-12 shrink-0 bg-surface" style={{ width: `calc(var(--day) * ${days})` }}>
              {ticks.map((d) => {
                const [y, m, dd] = d.split('-').map(Number) as [number, number, number];
                return (
                  <span key={d} className="absolute top-0 flex h-full items-start border-l border-border pt-1 pl-2 text-caption whitespace-nowrap text-text-subtle tabular-nums" style={at(d)}>
                    {zoom === 'month' ? fill(t.yearMonth, { y, m }) : fill(t.monthDay, { m, d: dd })}
                  </span>
                );
              })}
              {showToday && <TodayLine style={at(today!)} label={t.today} withLabel />}
            </div>
          </div>
          {lanes.map((lane, li) => {
            const list = byLane[li]!;
            const { row, rows } = packed[li]!;
            return (
              <div key={lane.id || li} className={cn('flex', li < lanes.length - 1 && 'border-b border-border')}>
                <div aria-hidden className="sticky left-0 z-10 flex w-32 shrink-0 items-start border-r border-border bg-surface px-3 py-3 text-label text-text">
                  <span className="min-w-0 truncate">{lane.label}</span>
                </div>
                <div
                  role="list"
                  aria-label={lane.label}
                  className="relative shrink-0 bg-bg"
                  style={{ width: `calc(var(--day) * ${days})`, height: `calc(var(--space-10) * ${rows} + var(--space-2))` }}
                >
                  {ticks.map((d) => (
                    <span key={d} aria-hidden className="absolute inset-y-0 border-l border-border" style={at(d)} />
                  ))}
                  {showToday && <TodayLine style={at(today!)} label={t.today} />}
                  {list.map((item) => {
                    const x = drag?.id === item.id ? { ...item, start: drag.start, end: drag.end } : item;
                    const s = x.start < start ? start : x.start;
                    const e = x.end > end ? end : x.end;
                    const len = dayDiff(s, e) + 1;
                    const period = fill(t.schedulePeriod, { label: x.label, start: fmt(x.start), end: fmt(x.end) });
                    const pct = x.progress === undefined ? undefined : Math.round(Math.min(1, Math.max(0, x.progress)) * 100);
                    const name = pct === undefined ? period : fill(t.scheduleProgressOf, { label: period, n: pct });
                    const dragging = drag?.id === x.id;
                    const Bar = onItemSelect ? 'button' : 'div';
                    return (
                      <div key={x.id} role="listitem" className="contents">
                        <Bar
                          ref={(el: HTMLElement | null) => {
                            if (el) els.current.set(x.id, el);
                            else els.current.delete(x.id);
                          }}
                          {...(onItemSelect
                            ? {
                                type: 'button' as const,
                                onClick: () => {
                                  if (swallowClick.current) swallowClick.current = false;
                                  else onItemSelect(x.id);
                                },
                              }
                            : {})}
                          {...(onItemChange
                            ? {
                                'aria-describedby': hintId,
                                onKeyDown: (ev: KeyboardEvent<HTMLElement>) => onBarKey(ev, item),
                                // 버튼은 Space 를 뗄 때 눌린다 — 들기 · 놓기로 쓴 Space 가 누르기가 되지 않게
                                onKeyUp: (ev: KeyboardEvent<HTMLElement>) => ev.key === ' ' && ev.preventDefault(),
                                onPointerDown: (ev: PointerEvent<HTMLElement>) => onBarPointerDown(ev, item, len),
                                onPointerMove: onBarPointerMove,
                                onPointerUp: onBarPointerUp,
                                onPointerCancel: () => {
                                  pointer.current = null;
                                  setDrag(null);
                                },
                              }
                            : {})}
                          aria-label={name}
                          tabIndex={x.id === tabId ? 0 : -1}
                          onFocus={() => {
                            setFocusId(x.id);
                            point(x.id);
                          }}
                          onBlur={() => {
                            setActive(null);
                            // 들고 있다가 다른 곳으로 가면 놓지 않고 취소한다
                            if (drag?.via === 'keyboard') setDrag(null);
                          }}
                          onPointerEnter={() => point(x.id)}
                          className={cn(
                            'absolute flex h-8 min-w-2 items-center overflow-hidden rounded-sm px-2 text-left text-caption text-text inset-ring-1',
                            'transition-shadow duration-fast ease-standard focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-focus',
                            softTone[x.tone ?? 'accent'],
                            onItemSelect && 'cursor-pointer',
                            onItemChange && 'touch-none cursor-grab select-none',
                            dragging && 'z-2 shadow-2',
                            active?.id === x.id && !dragging && 'shadow-1',
                          )}
                          style={{ ...at(s), width: `calc(var(--day) * ${len})`, top: `calc(var(--space-10) * ${row.get(x.id) ?? 0} + var(--space-2))` }}
                        >
                          <span aria-hidden className="truncate">
                            {x.label}
                          </span>
                          {pct !== undefined && (
                            <span aria-hidden data-progress className={cn('absolute bottom-0 left-0 h-1', toneClass[x.tone ?? 'accent'].bg)} style={{ width: `${pct}%` }} />
                          )}
                          {onItemChange && (
                            <>
                              <span aria-hidden data-edge="start" className="absolute inset-y-0 left-0 w-2 cursor-ew-resize" />
                              <span aria-hidden data-edge="end" className="absolute inset-y-0 right-0 w-2 cursor-ew-resize" />
                            </>
                          )}
                        </Bar>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
          {cur && active && (
            <ChartTooltip x={active.x} y={active.y} above={active.above} width={content.current?.scrollWidth ?? 0} title={cur.label}>
              <span className="tabular-nums">{fill(t.schedulePeriod, { label: t.rangeLabel, start: fmt(cur.start), end: fmt(cur.end) })}</span>
              <span className="tabular-nums">{fill(t.scheduleDays, { n: dayDiff(cur.start, cur.end) + 1 })}</span>
              {cur.description && <span>{cur.description}</span>}
            </ChartTooltip>
          )}
        </div>
      </div>
    </div>
  );
}

function TodayLine({ style, label, withLabel }: { style: CSSProperties; label: string; withLabel?: boolean }) {
  return (
    <span data-today aria-hidden className="pointer-events-none absolute inset-y-0 z-1 w-px bg-danger" style={style}>
      {withLabel && <span className="absolute bottom-1 left-1 rounded-sm bg-danger px-1 text-caption font-semibold whitespace-nowrap text-on-danger">{label}</span>}
    </span>
  );
}
