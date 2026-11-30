'use client';
import { GripVertical, ImagePlus, X } from 'lucide-react';
import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import { FileTrigger } from '../actions/FileTrigger.tsx';
import { IconButton } from '../actions/IconButton.tsx';
import { moveItem } from '../backoffice/SortableList.tsx';
import { Image } from '../data-display/Image.tsx';
import { Badge } from '../feedback/Badge.tsx';
import { Icon } from '../icons/Icon.tsx';
import { useAnnounce } from '../lib/announce.ts';
import { cn } from '../lib/cn.ts';
import { haptic } from '../lib/haptics.ts';
import { reorderKeyAction } from '../lib/reorder.ts';
import { rovingIndex } from '../lib/roving.ts';
import { usePress } from '../lib/usePress.ts';
import { fill } from '../lib/uiText.ts';
import { useUiText } from '../theme/UiTextProvider.tsx';
import { useControllable } from './hooks.ts';
import { FieldFrame, type FieldStatus } from './TextField.tsx';

export interface PhotoItem {
  id: string;
  /** 보여 줄 주소 — 새로 고른 파일은 부품이 만든 blob: 주소 */
  src: string;
  /** 대체 글 (없으면 「사진 n」) */
  alt?: string;
  /** 이번에 고른 파일 (올릴 때 쓴다). 이미 올린 사진은 없다 */
  file?: File;
}

/** 칸 격자에서 끄는 사진이 놓일 자리 — 포인터에서 가장 가까운 칸 가운데 */
export function nearestTile(centers: readonly { x: number; y: number }[], x: number, y: number): number {
  let best = 0;
  let dist = Infinity;
  centers.forEach((c, i) => {
    const d = (c.x - x) ** 2 + (c.y - y) ** 2;
    if (d < dist) [dist, best] = [d, i];
  });
  return best;
}

/** 더 받을 수 있는 만큼만 — 넘친 수도 돌려준다 */
export function takeWithin<T>(files: readonly T[], have: number, max: number): { take: T[]; over: number } {
  const room = Math.max(0, max - have);
  return { take: files.slice(0, room), over: Math.max(0, files.length - room) };
}

export interface PhotoAttachProps {
  label: string;
  value?: PhotoItem[];
  defaultValue?: PhotoItem[];
  /** 사진을 더하고 · 빼고 · 순서를 바꿀 때. 첫 사진이 대표다 */
  onValueChange?: (items: PhotoItem[]) => void;
  /** 최대 장수 (기본 10) — 칸 아래 오른쪽에 n/max */
  max?: number;
  /** 받을 형식 (기본 image/*) */
  accept?: string[];
  /** 모바일에서 바로 카메라로 */
  capture?: 'user' | 'environment';
  help?: ReactNode;
  reserveHelp?: boolean;
  status?: FieldStatus;
  /** 라벨을 눈에서만 숨김 */
  hideLabel?: boolean;
  disabled?: boolean;
  /** 첫 사진에 「대표」 표시 (기본 true) */
  cover?: boolean;
  labelHelp?: ReactNode;
  className?: string;
}

/** 부품이 만든 미리보기 주소 중 값에서 빠진 것 — 놓아줄 것 */
export function droppedUrls(made: Iterable<string>, items: readonly PhotoItem[]): string[] {
  const live = new Set(items.map((it) => it.src));
  return [...made].filter((u) => !live.has(u));
}

// 포커스를 돌려줄 곳이 사진이 아니라 추가 칸일 때
const ADD = '\0add';

interface Drag {
  from: number;
  to: number;
  mode: 'pointer' | 'keyboard';
  dx: number;
  dy: number;
}

/**
 * 사진 첨부 칸 — 맨 앞 「사진 추가」 칸(FileTrigger)과 사진 격자. 사진마다 빼기(×) · 순서 손잡이, 첫 사진은 「대표」, 아래에 n/최대.
 * 순서는 손잡이를 끌거나, 손잡이에서 Space 로 들고 화살표(← ↑ 앞 · → ↓ 뒤 · Home · End)로 옮긴 뒤 Space 로 놓는다(Esc 취소) — SortableList 와 같은 규칙 · 같은 안내.
 * 새로 고른 파일의 미리보기 주소(blob:)는 부품이 만들고, 값에서 빠지면 놓아준다. value 나 onValueChange 를 준 부모는 부품이 사라져도 주소가 살아 있고,
 * 그 사진을 버릴 때 부모가 놓아준다.
 */
export function PhotoAttach({ label, value: valueProp, defaultValue = [], onValueChange, max = 10, accept = ['image/*'], capture, help, reserveHelp, status = 'default', hideLabel, disabled, cover = true, labelHelp, className }: PhotoAttachProps) {
  const t = useUiText();
  const auto = useId();
  const labelId = `${auto}-label`;
  const helpId = `${auto}-help`;
  const hintId = `${auto}-hint`;
  const [items, setItems] = useControllable(valueProp, defaultValue, onValueChange);
  const [drag, setDragState] = useState<Drag | null>(null);
  const dragRef = useRef<Drag | null>(null);
  const setDrag = (d: Drag | null) => {
    dragRef.current = d;
    setDragState(d);
  };
  const tiles = useRef(new Map<string, HTMLLIElement>());
  const handles = useRef(new Map<string, HTMLButtonElement>());
  const centers = useRef<{ x: number; y: number }[]>([]);
  const start = useRef({ x: 0, y: 0, id: -1 });
  const refocus = useRef<string | null>(null);
  const addButton = useRef<HTMLButtonElement>(null);
  const made = useRef(new Set<string>());
  // 값을 부모도 들고 있는가 — value 를 주거나, onValueChange 로 받아 간 사진(blob: 주소)을 부모가 쥐고 있을 수 있다
  const parentHolds = useRef(false);
  parentHolds.current = valueProp !== undefined || !!onValueChange;
  const seq = useRef(0);
  const announce = useAnnounce();
  const say = (m: string) => announce(m, { politeness: 'assertive' });
  const full = items.length >= max;
  const name = (it: PhotoItem, i: number) => it.alt || fill(t.photoName, { n: i + 1 });

  // 부품이 만든 미리보기 주소는 값에서 빠질 때 놓아준다 — 빼기를 들고 있는 쪽이 받아들인 뒤라야 미리보기가 깨지지 않는다
  useEffect(() => {
    for (const u of droppedUrls(made.current, items)) {
      made.current.delete(u);
      URL.revokeObjectURL(u);
    }
  }, [items]);
  // 사라질 때는 값을 부품만 들고 있을 때만 — 부모가 받아 간 사진은 다시 그려질 때 쓰인다
  useEffect(
    () => () => {
      if (!parentHolds.current) made.current.forEach((u) => URL.revokeObjectURL(u));
    },
    [],
  );
  useLayoutEffect(() => {
    if (refocus.current === ADD) addButton.current?.focus({ preventScroll: true });
    else if (refocus.current) handles.current.get(refocus.current)?.focus({ preventScroll: true });
    refocus.current = null;
  }, [items]);

  const add = (files: File[]) => {
    const { take, over } = takeWithin(files, items.length, max);
    if (over) announce(fill(t.photoMax, { max }));
    if (!take.length) return;
    const added = take.map((file) => {
      const src = URL.createObjectURL(file);
      made.current.add(src);
      return { id: `photo-${++seq.current}-${file.name}`, src, file };
    });
    haptic('selection');
    setItems([...items, ...added]);
  };
  const remove = (i: number) => {
    // 지운 자리의 다음(없으면 앞) 사진 손잡이, 마지막 사진이면 추가 칸으로 포커스 — 포커스가 길을 잃지 않게
    refocus.current = (items[i + 1] ?? items[i - 1])?.id ?? ADD;
    setItems(items.filter((_, j) => j !== i));
  };

  const measure = () => {
    centers.current = items.map((it) => {
      const r = tiles.current.get(it.id)!.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    });
  };
  const finish = (d: Drag | null, commit: boolean) => {
    setDrag(null);
    start.current.id = -1;
    if (!d) return;
    if (commit && d.to !== d.from) {
      refocus.current = d.mode === 'keyboard' ? items[d.from]!.id : null;
      setItems(moveItem(items, d.from, d.to));
      say(fill(t.sortDropped, { from: d.from + 1, to: d.to + 1 }));
    } else if (d.mode === 'keyboard') say(commit ? fill(t.sortDropped, { from: d.from + 1, to: d.to + 1 }) : fill(t.sortCancelled, { from: d.from + 1 }));
  };

  const onHandleKeyDown = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    if (disabled) return;
    const held = drag?.mode === 'keyboard' ? drag : null;
    // 격자지만 자리는 한 줄 차례 — ←↑ 앞, →↓ 뒤
    const act = reorderKeyAction(e.key, held, (key, at) => rovingIndex(key, at, items.length, { orientation: 'both', wrap: false }));
    // 포인터로 끄는 중에는 키로 들지 않는다
    if (!act || (act.kind === 'pick' && drag)) return;
    e.preventDefault();
    if (act.kind === 'pick') {
      setDrag({ from: i, to: i, mode: 'keyboard', dx: 0, dy: 0 });
      say(fill(t.sortPicked, { label: name(items[i]!, i), from: i + 1 }));
    } else if (act.kind === 'move') {
      setDrag({ ...held!, to: act.to });
      say(fill(t.sortMoving, { to: act.to + 1 }));
    } else if (act.kind !== 'stay') finish(held, act.kind === 'drop');
  };
  const onHandlePointerDown = (e: PointerEvent<HTMLButtonElement>, i: number) => {
    if (disabled || e.button !== 0 || dragRef.current) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    measure();
    start.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
    setDrag({ from: i, to: i, mode: 'pointer', dx: 0, dy: 0 });
  };
  const onHandlePointerMove = (e: PointerEvent<HTMLButtonElement>) => {
    const d = dragRef.current;
    if (!d || d.mode !== 'pointer' || start.current.id !== e.pointerId) return;
    const dx = e.clientX - start.current.x;
    const dy = e.clientY - start.current.y;
    const c = centers.current[d.from]!;
    setDrag({ ...d, dx, dy, to: nearestTile(centers.current, c.x + dx, c.y + dy) });
  };

  const addPress = usePress<HTMLButtonElement>({ disabled: disabled || full });

  return (
    <FieldFrame label={label} hideLabel={hideLabel} labelId={labelId} helpId={helpId} help={help} reserveHelp={reserveHelp} status={status} disabled={disabled} labelHelp={labelHelp} aside={`${items.length}/${max}`} group className={className}>
      <ul aria-labelledby={labelId} aria-describedby={helpId} className="grid grid-cols-[repeat(auto-fill,minmax(calc(var(--size-touch)*2),1fr))] gap-2">
        <li>
          <FileTrigger accept={accept} multiple={max - items.length > 1} capture={capture} onSelect={add}>
            <button
              ref={addButton}
              type="button"
              disabled={disabled || full}
              {...addPress.pressProps}
              className={cn(
                'pressable grid aspect-square w-full cursor-pointer place-content-center justify-items-center gap-1 rounded-md bg-surface-2 text-caption text-text-muted select-none',
                'border border-dashed',
                status === 'error' ? 'border-danger' : 'border-border-strong',
                'outline-offset-2 focus-visible:outline-2 focus-visible:outline-focus disabled-state',
              )}
            >
              <Icon icon={ImagePlus} size={24} />
              {t.photoAdd}
            </button>
          </FileTrigger>
        </li>
        {items.map((it, i) => {
          const dragging = drag?.from === i;
          const target = !!drag && drag.to === i && drag.to !== drag.from;
          return (
            <li
              key={it.id}
              ref={(el) => {
                if (el) tiles.current.set(it.id, el);
                else tiles.current.delete(it.id);
              }}
              className={cn('relative', dragging ? 'z-10' : 'z-0')}
              style={dragging && drag.mode === 'pointer' ? { translate: `${drag.dx}px ${drag.dy}px` } : undefined}
            >
              <Image
                src={it.src}
                alt={name(it, i)}
                ratio={1}
                radius="md"
                className={cn('transition-[opacity,box-shadow] duration-fast ease-standard', dragging && 'shadow-3', dragging && drag.mode === 'keyboard' && 'opacity-60')}
              />
              {/* 놓일 자리 — 점선 칸 (SortableList 와 같은 표시) */}
              {target && <span aria-hidden className="pointer-events-none absolute inset-0 rounded-md border-2 border-dashed border-border-strong bg-surface-2/60" />}
              {cover && i === 0 && (
                <Badge tone="accent" size="sm" className="pointer-events-none absolute bottom-1 left-1">
                  {t.photoCover}
                </Badge>
              )}
              <IconButton
                ref={(el) => {
                  if (el) handles.current.set(it.id, el);
                  else handles.current.delete(it.id);
                }}
                label={fill(t.sortHandle, { label: name(it, i) })}
                icon={GripVertical}
                size="sm"
                variant="tonal"
                disabled={disabled}
                aria-describedby={hintId}
                pressed={drag?.mode === 'keyboard' && dragging}
                className={cn('absolute top-1 left-1 touch-none', drag?.mode === 'pointer' && dragging ? 'cursor-grabbing' : 'cursor-grab')}
                onPointerDown={(e) => onHandlePointerDown(e, i)}
                onPointerMove={onHandlePointerMove}
                onPointerUp={(e) => start.current.id === e.pointerId && finish(dragRef.current, true)}
                onPointerCancel={() => finish(dragRef.current, false)}
                onKeyDown={(e) => onHandleKeyDown(e, i)}
                onBlur={() => drag?.mode === 'keyboard' && dragging && finish(drag, false)}
              />
              <IconButton label={fill(t.fileRemove, { name: name(it, i) })} icon={X} size="sm" variant="tonal" disabled={disabled} className="absolute top-1 right-1" onClick={() => remove(i)} />
            </li>
          );
        })}
      </ul>
      <span id={hintId} className="sr-only">
        {t.sortHint}
      </span>
    </FieldFrame>
  );
}
