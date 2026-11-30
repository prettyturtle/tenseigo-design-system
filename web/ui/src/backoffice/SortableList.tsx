'use client';
import { GripVertical } from 'lucide-react';
import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import { IconButton } from '../actions/IconButton.tsx';
import { useAnnounce } from '../lib/announce.ts';
import { cn } from '../lib/cn.ts';
import { reorderKeyAction } from '../lib/reorder.ts';
import { rovingIndex } from '../lib/roving.ts';
import { fill } from '../lib/uiText.ts';
import { useUiText } from '../theme/UiTextProvider.tsx';

export interface SortableItem {
  id: string;
  /** 손잡이 이름과 화면 읽기 안내에 쓰는 항목 이름 (예: 장면 제목) */
  label: string;
}

export interface SortableListProps<T extends SortableItem> {
  items: T[];
  /** 놓았을 때 새 순서 — 부모가 items 를 바꿔야 순서가 바뀐다 */
  onReorder: (items: T[]) => void;
  /** 한 줄의 내용 (손잡이 오른쪽) */
  renderItem: (item: T, index: number) => ReactNode;
  /** 목록의 읽어 주는 이름 (예: 장면 순서) */
  label: string;
  /** 끌어서 목록 끝에 닿으면 목록(또는 화면)을 굴린다. 기본 true */
  autoScroll?: boolean;
  disabled?: boolean;
  className?: string;
}

/** 항목 하나를 from 에서 to 로 옮긴 새 배열 */
export function moveItem<T>(list: readonly T[], from: number, to: number): T[] {
  const next = list.slice();
  const [it] = next.splice(from, 1);
  if (it !== undefined) next.splice(Math.max(0, Math.min(to, next.length)), 0, it);
  return next;
}

/** 키보드로 든 항목의 다음 자리 — 위아래 화살표 · Home · End. 다른 키면 null */
export function keyTarget(key: string, at: number, length: number): number | null {
  return rovingIndex(key, at, length, { orientation: 'vertical', wrap: false });
}

/** 끄는 항목의 가운데(y)가 이웃의 가운데를 넘으면 그 자리로 — centers 는 끌기 전 각 줄의 가운데 */
export function dropIndex(centers: readonly number[], from: number, y: number): number {
  let to = from;
  while (to + 1 < centers.length && y > centers[to + 1]!) to++;
  if (to === from) while (to - 1 >= 0 && y < centers[to - 1]!) to--;
  return to;
}

/** from 이 to 로 갈 때 줄 i 가 비켜 줄 거리 — 끄는 줄 높이(+틈)만큼 위나 아래로 */
export function shiftFor(i: number, from: number, to: number, step: number): number {
  if (from < to && i > from && i <= to) return -step;
  if (to < from && i >= to && i < from) return step;
  return 0;
}

interface Drag {
  from: number;
  to: number;
  /** 끄는 줄을 옮긴 거리(px) — 키보드면 자리 사이 거리 */
  dy: number;
  mode: 'pointer' | 'keyboard';
}

/** 화면 가장자리에서 이만큼 안이면 굴리기 시작 (space.12) */
const EDGE = 48;
const SCROLL_STEP = 12;

function scrollParent(el: HTMLElement | null): HTMLElement {
  for (let p = el?.parentElement; p; p = p.parentElement) {
    const o = getComputedStyle(p).overflowY;
    if ((o === 'auto' || o === 'scroll') && p.scrollHeight > p.clientHeight) return p;
  }
  return document.scrollingElement as HTMLElement;
}

/**
 * 손잡이를 끌어 순서를 바꾸는 목록 (장면·문제 순서). 끄는 동안 다른 줄이 비켜 주고, 놓일 자리에 점선 칸이 보인다.
 * 키보드: 손잡이에서 Space 로 들고 ↑↓(Home·End)로 옮긴 뒤 Space 로 놓는다. Esc 는 취소. 바뀐 자리는 화면 읽기에 알린다.
 */
export function SortableList<T extends SortableItem>({ items, onReorder, renderItem, label, autoScroll = true, disabled, className }: SortableListProps<T>) {
  const t = useUiText();
  const hintId = useId();
  const listRef = useRef<HTMLUListElement>(null);
  const rows = useRef(new Map<string, HTMLLIElement>());
  const handles = useRef(new Map<string, HTMLButtonElement>());
  const [drag, setDragState] = useState<Drag | null>(null);
  // 포인터 이벤트는 그림보다 먼저 올 수 있어 마지막 값을 ref 에도 둔다
  const dragRef = useRef<Drag | null>(null);
  const setDrag = (d: Drag | null) => {
    dragRef.current = d;
    setDragState(d);
  };
  // 놓는 순간 한 번은 비켜 주기 전환을 끈다 — 줄이 새 자리로 옮겨 가며 원래 자리에서 다시 미끄러져 오지 않게
  const [settling, setSettling] = useState(false);
  // 들기 · 옮기기 · 놓기는 하던 일을 멈추고 들어야 하는 소식이라 바로 읽는다 (예전 부품 안 영역도 assertive)
  const announce = useAnnounce();
  const say = (message: string) => announce(message, { politeness: 'assertive' });
  /** 끌기 전 줄 좌표(화면 기준) · 줄 간격 · 끄는 줄 높이 · 화면 좌표를 목록 안 좌표로 바꾸는 값 */
  const geo = useRef({ tops: [] as number[], centers: [] as number[], step: 0, height: 0, origin: 0 });
  const pointer = useRef<{ id: number; startY: number; y: number; scroller: HTMLElement; startScroll: number; frame: number } | null>(null);
  const refocus = useRef<string | null>(null);

  const measure = (from: number) => {
    const rects = items.map((it) => rows.current.get(it.id)!.getBoundingClientRect());
    const r = rects[from]!;
    const next = rects[from + 1] ?? rects[from - 1];
    const gap = next ? Math.abs((next.top > r.top ? next.top - r.bottom : r.top - next.bottom)) : 0;
    const first = rows.current.get(items[0]!.id)!;
    geo.current = { tops: rects.map((x) => x.top), centers: rects.map((x) => x.top + x.height / 2), step: r.height + gap, height: r.height, origin: rects[0]!.top - first.offsetTop };
  };

  /** 줄 from 이 자리 to 에 놓일 때의 위쪽 좌표 (끌기 전 좌표계) */
  const slotTop = (from: number, to: number) => {
    const { tops, height } = geo.current;
    if (to <= from) return tops[to]!;
    return tops[to]! + (geo.current.centers[to]! - tops[to]!) * 2 - height;
  };

  const finish = (d: Drag | null, commit: boolean) => {
    const p = pointer.current;
    if (p) cancelAnimationFrame(p.frame);
    pointer.current = null;
    setDrag(null);
    if (!d) return;
    const it = items[d.from];
    if (commit && d.to !== d.from && it) {
      setSettling(true);
      refocus.current = d.mode === 'keyboard' ? it.id : null;
      onReorder(moveItem(items, d.from, d.to));
      say(fill(t.sortDropped, { from: d.from + 1, to: d.to + 1 }));
    } else if (d.mode === 'keyboard') {
      say(commit ? fill(t.sortDropped, { from: d.from + 1, to: d.to + 1 }) : fill(t.sortCancelled, { from: d.from + 1 }));
    }
  };

  useLayoutEffect(() => {
    if (refocus.current) handles.current.get(refocus.current)?.focus({ preventScroll: true });
    refocus.current = null;
  }, [items]);
  useEffect(() => {
    if (!settling) return;
    const f = requestAnimationFrame(() => setSettling(false));
    return () => cancelAnimationFrame(f);
  }, [settling]);
  useEffect(() => () => cancelAnimationFrame(pointer.current?.frame ?? 0), []);

  const pointerMove = (y: number) => {
    const p = pointer.current;
    if (!p) return;
    p.y = y;
    const d = dragRef.current;
    if (!d) return;
    const dy = y - p.startY + (p.scroller.scrollTop - p.startScroll);
    setDrag({ ...d, dy, to: dropIndex(geo.current.centers, d.from, geo.current.centers[d.from]! + dy) });
  };

  // hako-debt: 가장 가까운 세로 스크롤 하나만 고정 속도로 굴린다, 가로 목록·중첩 스크롤에서 쓰게 되면 속도 가변·다중 스크롤로
  const scrollLoop = () => {
    const p = pointer.current;
    if (!p || !autoScroll) return;
    const s = p.scroller;
    const box = s === document.scrollingElement ? { top: 0, bottom: innerHeight } : s.getBoundingClientRect();
    const dir = p.y < box.top + EDGE ? -1 : p.y > box.bottom - EDGE ? 1 : 0;
    if (dir) {
      const before = s.scrollTop;
      s.scrollTop += dir * SCROLL_STEP;
      if (s.scrollTop !== before) pointerMove(p.y);
    }
    p.frame = requestAnimationFrame(scrollLoop);
  };

  const onHandlePointerDown = (e: PointerEvent<HTMLButtonElement>, index: number) => {
    if (disabled || e.button !== 0 || dragRef.current) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    measure(index);
    const scroller = scrollParent(listRef.current);
    pointer.current = { id: e.pointerId, startY: e.clientY, y: e.clientY, scroller, startScroll: scroller.scrollTop, frame: 0 };
    pointer.current.frame = requestAnimationFrame(scrollLoop);
    setDrag({ from: index, to: index, dy: 0, mode: 'pointer' });
  };

  const onHandleKeyDown = (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (disabled) return;
    const held = drag?.mode === 'keyboard' ? drag : null;
    const act = reorderKeyAction(e.key, held, (key, at) => keyTarget(key, at, items.length));
    // 포인터로 끄는 중에는 키로 들지 않는다
    if (!act || (act.kind === 'pick' && drag)) return;
    e.preventDefault();
    if (act.kind === 'pick') {
      measure(index);
      setDrag({ from: index, to: index, dy: 0, mode: 'keyboard' });
      say(fill(t.sortPicked, { label: items[index]!.label, from: index + 1 }));
    } else if (act.kind === 'move') {
      setDrag({ ...held!, to: act.to, dy: slotTop(held!.from, act.to) - geo.current.tops[held!.from]! });
      say(fill(t.sortMoving, { to: act.to + 1 }));
    } else if (act.kind !== 'stay') finish(held, act.kind === 'drop');
  };


  return (
    <div className={cn('relative min-w-0', className)}>
      <ul ref={listRef} aria-label={label} className="relative flex flex-col gap-2">
        {drag && (
          <li
            aria-hidden
            className={cn(
              'pointer-events-none absolute inset-x-0 rounded-md border-2 border-dashed border-border-strong bg-surface-2',
              !settling && 'transition-[top] duration-base ease-standard',
            )}
            style={{ top: slotTop(drag.from, drag.to) - geo.current.origin, height: geo.current.height }}
          />
        )}
        {items.map((it, i) => {
          const isActive = drag?.from === i;
          const y = drag ? (isActive ? drag.dy : shiftFor(i, drag.from, drag.to, geo.current.step)) : 0;
          return (
            <li
              key={it.id}
              ref={(el) => {
                if (el) rows.current.set(it.id, el);
                else rows.current.delete(it.id);
              }}
              data-dragging={isActive || undefined}
              style={{ translate: y ? `0 ${y}px` : undefined }}
              className={cn(
                'relative flex min-h-(--list-min-height) min-w-0 items-center gap-2 rounded-md bg-surface py-1 pr-3 pl-1 shadow-[inset_0_0_0_1px_var(--color-border)]',
                isActive ? 'z-10 shadow-3' : 'z-0',
                // 끄는 줄은 손을 바로 따라가고, 비켜 주는 줄만 움직임이 있다. 키보드로 옮길 때는 든 줄도 자리로 미끄러진다
                !settling && (!isActive || drag?.mode === 'keyboard') && 'transition-[translate] duration-base ease-standard',
              )}
            >
              <IconButton
                ref={(el) => {
                  if (el) handles.current.set(it.id, el);
                  else handles.current.delete(it.id);
                }}
                label={fill(t.sortHandle, { label: it.label })}
                icon={GripVertical}
                size="sm"
                disabled={disabled}
                aria-describedby={hintId}
                pressed={drag?.mode === 'keyboard' && isActive}
                className={cn('touch-none', drag?.mode === 'pointer' && isActive ? 'cursor-grabbing' : 'cursor-grab')}
                onPointerDown={(e) => onHandlePointerDown(e, i)}
                onPointerMove={(e) => {
                  if (pointer.current?.id === e.pointerId) pointerMove(e.clientY);
                }}
                onPointerUp={(e) => {
                  if (pointer.current?.id === e.pointerId) finish(dragRef.current, true);
                }}
                onPointerCancel={() => finish(dragRef.current, false)}
                onKeyDown={(e) => onHandleKeyDown(e, i)}
                onBlur={() => {
                  if (drag?.mode === 'keyboard' && isActive) finish(drag, false);
                }}
              />
              <div className="min-w-0 flex-1">{renderItem(it, i)}</div>
            </li>
          );
        })}
      </ul>
      <span id={hintId} className="sr-only">
        {t.sortHint}
      </span>
    </div>
  );
}
