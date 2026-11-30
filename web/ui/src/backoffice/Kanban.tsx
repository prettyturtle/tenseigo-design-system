'use client';
import { GripVertical, Plus } from 'lucide-react';
import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import { Button } from '../actions/Button.tsx';
import { IconButton } from '../actions/IconButton.tsx';
import { Card } from '../data-display/Card.tsx';
import { Badge } from '../feedback/Badge.tsx';
import { useAnnounce } from '../lib/announce.ts';
import { cn } from '../lib/cn.ts';
import { reorderKeyAction } from '../lib/reorder.ts';
import { rovingIndex } from '../lib/roving.ts';
import { fill } from '../lib/uiText.ts';
import { useUiText } from '../theme/UiTextProvider.tsx';

export interface KanbanColumn {
  id: string;
  title: string;
  /** 이 열에 둘 카드 최대 수 — 넘으면 수 표시가 경고 색이 된다. 옮기기를 막지는 않는다 */
  limit?: number;
}

export interface KanbanItem {
  id: string;
  /** 손잡이 이름과 화면 읽기 안내에 쓰는 카드 이름 */
  label: string;
  /** 놓인 열 id. 열 안 순서는 items 배열 순서 */
  column: string;
}

export interface KanbanPosition {
  column: string;
  index: number;
}

export interface KanbanMove {
  id: string;
  from: KanbanPosition;
  to: KanbanPosition;
}

export interface KanbanProps<T extends KanbanItem> {
  /** 보드의 읽어 주는 이름 (「1학기 장면 작업」) */
  label: string;
  columns: KanbanColumn[];
  items: T[];
  /** 놓았을 때 새 items 와 옮긴 내용 — 부모가 items 를 바꿔야 카드가 옮겨진다 */
  onMove: (items: T[], move: KanbanMove) => void;
  /** 카드 내용 (손잡이 오른쪽). 없으면 label 한 줄 */
  renderItem?: (item: T) => ReactNode;
  /** 주면 열 아래에 「카드 추가」 버튼 */
  onAdd?: (column: string) => void;
  /** 열 아래 칸을 직접 채운다 (입력칸 등) — onAdd 버튼 대신 */
  renderAdd?: (column: KanbanColumn) => ReactNode;
  /** 빈 열 안내 */
  emptyText?: string;
  disabled?: boolean;
  className?: string;
}

/** 열마다 카드 — items 순서 그대로. 없는 열을 가리키는 카드는 빠진다 */
export function groupByColumn<T extends KanbanItem>(columns: readonly KanbanColumn[], items: readonly T[]): Map<string, T[]> {
  const out = new Map<string, T[]>(columns.map((c) => [c.id, []]));
  for (const it of items) out.get(it.column)?.push(it);
  return out;
}

/** 카드의 지금 자리 (열 안 몇 번째) */
export function positionOf(items: readonly KanbanItem[], id: string): KanbanPosition | null {
  const it = items.find((x) => x.id === id);
  if (!it) return null;
  return { column: it.column, index: items.filter((x) => x.column === it.column).findIndex((x) => x.id === id) };
}

/** 카드 id 를 to 열의 to.index 번째(그 카드를 뺀 열 기준)로 옮긴 새 배열. 다른 열의 순서는 그대로 */
export function moveCard<T extends KanbanItem>(items: readonly T[], id: string, to: KanbanPosition): T[] {
  const it = items.find((x) => x.id === id);
  if (!it) return items.slice();
  const rest = items.filter((x) => x.id !== id);
  const slots = rest.flatMap((x, i) => (x.column === to.column ? [i] : []));
  const at = to.index <= 0 && slots.length ? slots[0]! : to.index < slots.length ? slots[to.index]! : slots.length ? slots.at(-1)! + 1 : rest.length;
  rest.splice(at, 0, it.column === to.column ? it : { ...it, column: to.column });
  return rest;
}

/**
 * 든 카드의 키보드 이동 — ←→ 옆 열(끝에서 멈춤, 자리는 그 열 길이 안으로), ↑↓ 열 안 한 칸, Home · End 열의 처음 · 끝.
 * counts 는 열마다 든 카드를 뺀 카드 수 — 자리는 0 ~ counts[col]. 받지 않는 키면 null
 */
export function kanbanKeyTarget(key: string, at: { col: number; index: number }, counts: readonly number[]): { col: number; index: number } | null {
  const col = rovingIndex(key, at.col, counts.length, { orientation: 'horizontal', wrap: false, homeEnd: false });
  if (col !== null) return { col, index: Math.min(at.index, counts[col]!) };
  const index = rovingIndex(key, at.index, counts[at.col]! + 1, { orientation: 'vertical', wrap: false });
  return index === null ? null : { col: at.col, index };
}

/** 끄는 카드의 가운데(y)보다 위에 있는 카드 수 = 놓일 자리. centers 는 그 열의 다른 카드 가운데(화면 좌표) */
export function slotAt(centers: readonly number[], y: number): number {
  return centers.filter((c) => c < y).length;
}

/** x 가 든 열, 열 사이 틈이면 가장 가까운 열 */
export function columnAt(boxes: readonly { left: number; right: number }[], x: number): number {
  let best = 0;
  let dist = Infinity;
  boxes.forEach((b, i) => {
    const d = x < b.left ? b.left - x : x > b.right ? x - b.right : 0;
    if (d < dist) [best, dist] = [i, d];
  });
  return best;
}

interface Held {
  id: string;
  from: KanbanPosition;
  to: KanbanPosition;
  mode: 'pointer' | 'keyboard';
}

/** 보드 가장자리에서 이만큼 안이면 옆으로 굴린다 (space.12) */
const EDGE = 48;
const SCROLL_STEP = 12;

/**
 * 칸반 보드 — 열(상태)마다 카드를 세로로 쌓고, 손잡이를 끌어 열 안 순서와 열을 바꾼다. 놓을 자리에 점선 칸이 보인다.
 * 키보드: 손잡이에서 Space 로 들고 ←→ 로 옆 열, ↑↓ 로 열 안 자리를 옮긴 뒤 Space 로 놓는다. Esc 는 취소. 좁은 화면은 보드가 옆으로 굴러간다
 */
export function Kanban<T extends KanbanItem>({ label, columns, items, onMove, renderItem, onAdd, renderAdd, emptyText, disabled, className }: KanbanProps<T>) {
  const t = useUiText();
  const uid = useId();
  const hintId = `${uid}-hint`;
  const board = useRef<HTMLDivElement>(null);
  const lists = useRef(new Map<string, HTMLUListElement>());
  const cards = useRef(new Map<string, HTMLLIElement>());
  const handles = useRef(new Map<string, HTMLButtonElement>());
  const [held, setHeldState] = useState<Held | null>(null);
  // 포인터 이벤트는 그림보다 먼저 올 수 있어 마지막 값을 ref 에도 둔다
  const heldRef = useRef<Held | null>(null);
  const setHeld = (h: Held | null) => {
    heldRef.current = h;
    setHeldState(h);
  };
  const pointer = useRef<{ id: number; x0: number; y0: number; x: number; y: number; box: DOMRect; frame: number } | null>(null);
  const [drift, setDrift] = useState<{ x: number; y: number } | null>(null);
  // 키보드로 옮긴 카드는 다른 열의 새 요소가 된다 — 새 손잡이로 포커스를 되돌리고, 그 사이의 blur 는 취소로 치지 않는다
  const refocus = useRef<string | null>(null);
  const say = useAnnounce();
  const loud = (m: string) => say(m, { politeness: 'assertive' });

  const titleOf = (column: string) => columns.find((c) => c.id === column)?.title ?? column;
  const where = (p: KanbanPosition) => ({ column: titleOf(p.column), n: p.index + 1 });
  // 키보드로 든 동안은 옮겨 본 순서를 그대로 그린다
  const shown = held?.mode === 'keyboard' ? moveCard(items, held.id, held.to) : items;
  const byColumn = groupByColumn(columns, shown);

  useLayoutEffect(() => {
    if (!refocus.current) return;
    handles.current.get(refocus.current)?.focus({ preventScroll: false });
    refocus.current = null;
  });
  useEffect(() => () => cancelAnimationFrame(pointer.current?.frame ?? 0), []);

  const finish = (h: Held | null, commit: boolean) => {
    const p = pointer.current;
    if (p) cancelAnimationFrame(p.frame);
    pointer.current = null;
    setDrift(null);
    setHeld(null);
    if (!h) return;
    const it = items.find((x) => x.id === h.id);
    if (!it) return;
    const changed = h.to.column !== h.from.column || h.to.index !== h.from.index;
    if (h.mode === 'keyboard') refocus.current = h.id;
    if (commit && changed) {
      onMove(moveCard(items, h.id, h.to), { id: h.id, from: h.from, to: h.to });
      loud(fill(t.kanbanDropped, where(h.to)));
    } else if (h.mode === 'keyboard') {
      loud(commit ? fill(t.kanbanDropped, where(h.to)) : fill(t.kanbanCancelled, where(h.from)));
    }
  };

  /** 포인터 아래의 열 · 자리 — 지금 화면 좌표로 잰다 (점선 칸이 끼어든 모양 그대로) */
  const target = (h: Held, x: number, y: number): KanbanPosition => {
    const boxes = columns.map((c) => lists.current.get(c.id)?.getBoundingClientRect() ?? { left: 0, right: 0 });
    const col = columns[columnAt(boxes, x)]!;
    const centers = (byColumn.get(col.id) ?? [])
      .filter((c) => c.id !== h.id)
      .map((c) => {
        const r = cards.current.get(c.id)?.getBoundingClientRect();
        return r ? r.top + r.height / 2 : 0;
      });
    return { column: col.id, index: slotAt(centers, y) };
  };

  const pointerMove = (x: number, y: number) => {
    const p = pointer.current;
    const h = heldRef.current;
    if (!p || !h) return;
    p.x = x;
    p.y = y;
    setDrift({ x, y });
    const to = target(h, x, y);
    if (to.column !== h.to.column || to.index !== h.to.index) setHeld({ ...h, to });
  };

  // hako-debt: 보드 가로 스크롤만 굴린다, 세로로 긴 열(화면 밖까지)을 끌어 옮기는 일이 잦아지면 화면 세로 굴리기도
  const scrollLoop = () => {
    const p = pointer.current;
    const s = board.current;
    if (!p || !s) return;
    const box = s.getBoundingClientRect();
    const dir = p.x < box.left + EDGE ? -1 : p.x > box.right - EDGE ? 1 : 0;
    if (dir) {
      const before = s.scrollLeft;
      s.scrollLeft += dir * SCROLL_STEP;
      if (s.scrollLeft !== before) pointerMove(p.x, p.y);
    }
    p.frame = requestAnimationFrame(scrollLoop);
  };

  const onPointerDown = (e: PointerEvent<HTMLButtonElement>, it: T) => {
    if (disabled || e.button !== 0 || heldRef.current) return;
    const from = positionOf(items, it.id);
    const li = cards.current.get(it.id);
    if (!from || !li) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    pointer.current = { id: e.pointerId, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, box: li.getBoundingClientRect(), frame: 0 };
    pointer.current.frame = requestAnimationFrame(scrollLoop);
    setDrift({ x: e.clientX, y: e.clientY });
    setHeld({ id: it.id, from, to: from, mode: 'pointer' });
  };

  const onHandleKey = (e: KeyboardEvent<HTMLButtonElement>, it: T) => {
    if (disabled) return;
    const mine = held?.mode === 'keyboard' && held.id === it.id ? held : null;
    const keyTo = (key: string, at: KanbanPosition) => {
      const others = groupByColumn(columns, items.filter((x) => x.id !== it.id));
      const counts = columns.map((c) => others.get(c.id)!.length);
      const next = kanbanKeyTarget(key, { col: columns.findIndex((c) => c.id === at.column), index: at.index }, counts);
      return next && { column: columns[next.col]!.id, index: next.index };
    };
    const act = reorderKeyAction(e.key, mine, keyTo, (a, b) => a.column === b.column && a.index === b.index);
    // 다른 카드를 들고 있거나 끄는 중에는 들지 않는다
    if (!act || (act.kind === 'pick' && held)) return;
    if (act.kind === 'pick') {
      const from = positionOf(items, it.id);
      if (!from) return;
      e.preventDefault();
      setHeld({ id: it.id, from, to: from, mode: 'keyboard' });
      loud(fill(t.kanbanPicked, { label: it.label, ...where(from) }));
      return;
    }
    e.preventDefault();
    if (act.kind === 'move') {
      refocus.current = it.id;
      setHeld({ ...mine!, to: act.to });
      loud(fill(t.kanbanMoving, where(act.to)));
    } else if (act.kind !== 'stay') finish(mine, act.kind === 'drop');
  };

  const p = pointer.current;
  const lifted: CSSProperties | undefined =
    held?.mode === 'pointer' && p && drift
      ? { position: 'fixed', left: p.box.left + drift.x - p.x0, top: p.box.top + drift.y - p.y0, width: p.box.width, zIndex: 50, pointerEvents: 'none' }
      : undefined;

  return (
    <div role="group" aria-label={label} className={cn('min-w-0', className)}>
      {/* relative — 열 안의 화면 밖 글자(sr-only)가 보드 스크롤 밖으로 새어 문서를 넓히지 않게 */}
      <div ref={board} className="relative flex min-w-0 items-start gap-4 overflow-x-auto overscroll-x-contain pb-2">
        {columns.map((col) => {
          const list = byColumn.get(col.id) ?? [];
          const n = list.length;
          const over = col.limit !== undefined && n > col.limit;
          const countText = col.limit === undefined ? fill(t.kanbanCount, { n }) : fill(over ? t.kanbanOverLimit : t.kanbanCountLimit, { n, max: col.limit });
          const placeholderAt = held?.mode === 'pointer' && held.to.column === col.id ? held.to.index : -1;
          const rest = list.filter((x) => !(held?.mode === 'pointer' && x.id === held.id));
          const slot = (key: string) => (
            <li key={key} aria-hidden className="rounded-lg border-2 border-dashed border-border-strong bg-surface" style={{ height: p?.box.height }} />
          );
          let k = 0;
          return (
            <section key={col.id} aria-labelledby={`${uid}-${col.id}`} className="relative flex w-72 max-w-full shrink-0 flex-col gap-3 rounded-lg bg-surface-2 p-3">
              <div className="flex min-h-6 items-center gap-2 px-1">
                <span id={`${uid}-${col.id}`} className="min-w-0 flex-1 truncate text-label font-semibold text-text">
                  {col.title}
                </span>
                <span aria-hidden>
                  <Badge tone={over ? 'warning' : 'neutral'}>{col.limit === undefined ? String(n) : `${n}/${col.limit}`}</Badge>
                </span>
                <span className="sr-only">{countText}</span>
              </div>
              <div className="flex flex-col">
                <ul
                  ref={(el) => {
                    if (el) lists.current.set(col.id, el);
                    else lists.current.delete(col.id);
                  }}
                  aria-label={fill(t.kanbanColumnOf, { title: col.title, n })}
                  className="flex flex-col gap-2"
                >
                  {list.map((it) => {
                    const isHeld = held?.id === it.id;
                    const before = !(held?.mode === 'pointer' && isHeld) && k++ === placeholderAt ? slot('slot') : null;
                    return [
                      before,
                      <li
                        key={it.id}
                        ref={(el) => {
                          if (el) cards.current.set(it.id, el);
                          else cards.current.delete(it.id);
                        }}
                        data-dragging={isHeld || undefined}
                        style={isHeld && held?.mode === 'pointer' ? lifted : undefined}
                        className={cn('min-w-0 rounded-lg', isHeld && 'shadow-3')}
                      >
                        <Card padding="none">
                          <div className="flex min-w-0 items-start gap-1 p-2">
                            <IconButton
                              ref={(el) => {
                                if (el) handles.current.set(it.id, el);
                                else handles.current.delete(it.id);
                              }}
                              label={fill(t.kanbanHandle, { label: it.label })}
                              icon={GripVertical}
                              size="sm"
                              disabled={disabled}
                              aria-describedby={hintId}
                              pressed={held?.mode === 'keyboard' && isHeld}
                              className={cn('touch-none', held?.mode === 'pointer' && isHeld ? 'cursor-grabbing' : 'cursor-grab')}
                              onPointerDown={(e) => onPointerDown(e, it)}
                              onPointerMove={(e) => {
                                if (pointer.current?.id === e.pointerId) pointerMove(e.clientX, e.clientY);
                              }}
                              onPointerUp={(e) => {
                                if (pointer.current?.id === e.pointerId) finish(heldRef.current, true);
                              }}
                              onPointerCancel={() => finish(heldRef.current, false)}
                              onKeyDown={(e) => onHandleKey(e, it)}
                              onBlur={() => {
                                if (refocus.current === it.id) return;
                                if (held?.mode === 'keyboard' && isHeld) finish(held, false);
                              }}
                            />
                            <div className="min-w-0 flex-1 py-1">{renderItem ? renderItem(it) : <span className="text-body text-text">{it.label}</span>}</div>
                          </div>
                        </Card>
                      </li>,
                    ];
                  })}
                  {placeholderAt >= rest.length && slot('slot-end')}
                </ul>
                {!list.length && placeholderAt < 0 && (
                  <p className="flex min-h-12 items-center justify-center rounded-lg border border-dashed border-border-strong px-3 text-caption text-text-subtle">
                    {emptyText ?? t.kanbanEmpty}
                  </p>
                )}
              </div>
              {renderAdd
                ? renderAdd(col)
                : onAdd && (
                    <Button variant="ghost" size="sm" leadingIcon={Plus} disabled={disabled} onClick={() => onAdd(col.id)} className="self-start">
                      {t.kanbanAdd}
                    </Button>
                  )}
            </section>
          );
        })}
      </div>
      <span id={hintId} className="sr-only">
        {t.kanbanHint}
      </span>
    </div>
  );
}
