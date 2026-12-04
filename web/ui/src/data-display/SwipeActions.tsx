'use client';
import { MoreHorizontal } from 'lucide-react';
import { createContext, useContext, useEffect, useId, useMemo, useRef, useState, type MouseEvent, type PointerEvent, type ReactNode } from 'react';
import { Button } from '../actions/Button.tsx';
import { IconButton } from '../actions/IconButton.tsx';
import type { LucideIcon } from '../icons/Icon.tsx';
import { cn } from '../lib/cn.ts';
import { SLOP } from '../lib/gesture.ts';
import { haptic } from '../lib/haptics.ts';
import { useMotionTokens } from '../lib/motion.ts';
import { SwipeRowContext } from './swipeRow.ts';
import { fill } from '../lib/uiText.ts';
import { Menu } from '../overlays/Menu.tsx';
import { useUiText } from '../theme/UiTextProvider.tsx';

export interface SwipeAction {
  id: string;
  label: string;
  icon?: LucideIcon;
  /** danger = 삭제처럼 되돌리기 어려운 일 · accent = 주요 · neutral = 그 밖 (기본) */
  tone?: 'danger' | 'accent' | 'neutral';
  onAction: () => void;
}

export interface SwipeActionsProps {
  /** 줄 이름 — 메뉴 단추의 읽어 주는 이름에 쓴다 (예: 장면 제목) */
  label: string;
  children: ReactNode;
  /** 왼쪽으로 밀면 오른쪽 끝에서 드러나는 동작. 첫 번째가 가장 바깥(끝까지 밀기의 동작) */
  trailing?: SwipeAction[];
  /** 오른쪽으로 밀면 왼쪽 끝에서 드러나는 동작 */
  leading?: SwipeAction[];
  /** 왼쪽으로 끝까지 밀면 trailing 첫 동작을 바로 한다 */
  fullSwipe?: boolean;
  /** 목록(List · ul) 안이면 li */
  as?: 'div' | 'li';
  /** 고른 줄 — 「더 보기」 칸까지 줄 전체가 accentSoft 바탕. 안의 ListItem 은 selected={false} 여도 aria-current 가 된다 (ListItem 에 selected 를 줘도 같다). 일반 내용이면 바탕만 — aria 는 부르는 쪽이 */
  selected?: boolean;
  disabled?: boolean;
  className?: string;
}

export interface SwipeWidths {
  leading: number;
  trailing: number;
  /** 줄 전체 너비 */
  row: number;
}

/** 이보다 빠르게 튕기면 거리가 짧아도 그쪽으로 (px/s) */
const FLING = 500;
/** 줄 너비의 이 비율을 넘겨 밀면 끝까지 밀기 */
const FULL_RATIO = 0.6;
/** 동작 너비를 넘겨 끌 때 따라오는 비율 */
const RESIST = 0.3;

/** 놓았을 때 — 어느 쪽을 열지, 끝까지 밀기인지. offset 은 왼쪽이 음수 */
export function settleSwipe(offset: number, velocity: number, w: SwipeWidths, fullSwipe: boolean): { open: 'leading' | 'trailing' | null; full: boolean } {
  if (fullSwipe && w.trailing > 0 && -offset > w.row * FULL_RATIO) return { open: null, full: true };
  if (offset < 0 && w.trailing > 0) {
    if (velocity > FLING) return { open: null, full: false };
    if (velocity < -FLING || -offset > w.trailing / 2) return { open: 'trailing', full: false };
  }
  if (offset > 0 && w.leading > 0) {
    if (velocity < -FLING) return { open: null, full: false };
    if (velocity > FLING || offset > w.leading / 2) return { open: 'leading', full: false };
  }
  return { open: null, full: false };
}

/** 끈 거리 → 줄이 놓일 자리. 동작이 없는 쪽으로는 움직이지 않고, 동작 너비를 넘으면 덜 따라온다 (끝까지 밀기면 줄 너비까지) */
export function dragOffset(raw: number, w: SwipeWidths, fullSwipe: boolean): number {
  const max = raw < 0 ? w.trailing : w.leading;
  if (!max || raw === 0) return 0;
  const mag = Math.abs(raw);
  const sign = raw < 0 ? -1 : 1;
  if (raw < 0 && fullSwipe) return -Math.min(mag, w.row);
  return mag <= max ? raw : sign * (max + (mag - max) * RESIST);
}

const GroupContext = createContext<{ openId: string | null; setOpenId: (id: string | null) => void } | null>(null);

/** 안에 든 SwipeActions 중 한 줄만 열려 있게 한다 — 다른 줄을 밀면 열린 줄이 닫힌다 */
export function SwipeGroup({ children }: { children: ReactNode }) {
  const [openId, setOpenId] = useState<string | null>(null);
  const value = useMemo(() => ({ openId, setOpenId }), [openId]);
  return <GroupContext value={value}>{children}</GroupContext>;
}

const variantOf = { danger: 'danger', accent: 'primary', neutral: 'secondary' } as const;

// 올림 · 누름 겹 — 안의 ListItem(data-swipe-target)을 올리거나 누르면 밀리는 줄 한 겹 전체에 깐다. 글자 아래(-z-1), 「더 보기」 칸까지.
// 올림은 누르지 않을 때만 — 두 규칙의 세기가 같아 마우스로 누르면 뒤에 오는 올림(반)이 누름을 덮는다
const STATE_LAYER =
  'isolate before:pointer-events-none before:absolute before:inset-0 before:-z-1 before:bg-surface-2 before:opacity-0 before:transition-opacity before:duration-instant before:ease-standard [@media(hover:hover)]:has-[[data-swipe-target]:hover:not([data-pressed])]:before:opacity-50 has-[[data-swipe-target][data-pressed]]:before:opacity-100';

/**
 * 목록 한 줄을 밀어 동작(삭제 · 보관 …)을 드러낸다. 놓으면 snappy 스프링으로 열리거나 닫히고, SwipeGroup 안에서는 한 줄만 열린다.
 * 밀기가 유일한 길이 아니다 — 줄 끝 「더 보기」 메뉴에 같은 동작이 모두 있다(키보드 · 화면 읽기 · 마우스).
 */
export function SwipeActions({ label, children, trailing = [], leading = [], fullSwipe = false, as: Tag = 'div', selected = false, disabled, className }: SwipeActionsProps) {
  const t = useUiText();
  const m = useMotionTokens();
  const id = useId();
  const group = useContext(GroupContext);
  const root = useRef<HTMLElement>(null);
  const leadRef = useRef<HTMLDivElement>(null);
  const trailRef = useRef<HTMLDivElement>(null);
  const [offset, setOffset] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [open, setOpenState] = useState<'leading' | 'trailing' | null>(null);
  const widths = useRef<SwipeWidths>({ leading: 0, trailing: 0, row: 0 });
  const gesture = useRef<{ pointer: number; x: number; y: number; base: number; axis: 'x' | 'y' | null; lastX: number; lastT: number; v: number; full: boolean } | null>(null);
  const swallowClick = useRef(false);
  const content = useRef<HTMLDivElement>(null);

  const setOpen = (side: 'leading' | 'trailing' | null) => {
    setOpenState(side);
    setOffset(side === 'leading' ? widths.current.leading : side === 'trailing' ? -widths.current.trailing : 0);
    if (side) group?.setOpenId(id);
    else if (group?.openId === id) group.setOpenId(null);
  };

  // 같은 묶음의 다른 줄이 열리면 닫는다
  useEffect(() => {
    if (group && group.openId !== id && open) {
      setOpenState(null);
      setOffset(0);
    }
  }, [group?.openId]);
  // 열려 있는 동안 바깥을 누르면 닫는다
  useEffect(() => {
    if (!open) return;
    const down = (e: globalThis.PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(null);
    };
    addEventListener('pointerdown', down, true);
    return () => removeEventListener('pointerdown', down, true);
  }, [open]);

  const measure = () => {
    widths.current = { leading: leadRef.current?.offsetWidth ?? 0, trailing: trailRef.current?.offsetWidth ?? 0, row: root.current?.offsetWidth ?? 0 };
  };

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (disabled || e.button !== 0 || (!leading.length && !trailing.length)) return;
    measure();
    swallowClick.current = false;
    gesture.current = { pointer: e.pointerId, x: e.clientX, y: e.clientY, base: offset, axis: null, lastX: e.clientX, lastT: e.timeStamp, v: 0, full: false };
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const g = gesture.current;
    if (!g || g.pointer !== e.pointerId) return;
    const dx = e.clientX - g.x;
    const dy = e.clientY - g.y;
    if (!g.axis) {
      if (Math.abs(dx) > SLOP && Math.abs(dx) > Math.abs(dy)) {
        g.axis = 'x';
        e.currentTarget.setPointerCapture(e.pointerId);
        setDragging(true);
      } else if (Math.abs(dy) > SLOP) g.axis = 'y';
    }
    if (g.axis !== 'x') return;
    const dt = e.timeStamp - g.lastT;
    if (dt > 0) g.v = ((e.clientX - g.lastX) / dt) * 1000;
    g.lastX = e.clientX;
    g.lastT = e.timeStamp;
    const next = dragOffset(g.base + dx, widths.current, fullSwipe);
    const full = settleSwipe(next, 0, widths.current, fullSwipe).full;
    if (full !== g.full) haptic('selection');
    g.full = full;
    setOffset(next);
  };
  const onPointerEnd = (e: PointerEvent<HTMLDivElement>) => {
    const g = gesture.current;
    if (!g || g.pointer !== e.pointerId) return;
    gesture.current = null;
    if (g.axis !== 'x') return;
    setDragging(false);
    swallowClick.current = true;
    const r = settleSwipe(offset, e.type === 'pointercancel' ? 0 : g.v, widths.current, fullSwipe);
    if (r.full && trailing[0]) {
      setOpen(null);
      trailing[0].onAction();
    } else setOpen(r.open);
  };
  // 민 직후의 누름과, 열린 줄을 누른 것은 줄의 누름이 아니라 닫기다
  const onClickCapture = (e: MouseEvent<HTMLDivElement>) => {
    // 「더 보기」 단추와 메뉴는 열린 줄에서도 그대로 눌린다
    const onRow = content.current?.contains(e.target as Node) ?? false;
    // 마우스로 민 뒤 따라오는 누름은 삼키기만 한다 — 닫으면 방금 민 줄이 바로 닫힌다
    if (swallowClick.current) {
      e.preventDefault();
      e.stopPropagation();
      swallowClick.current = false;
      return;
    }
    if (open && onRow) {
      e.preventDefault();
      e.stopPropagation();
      setOpen(null);
    }
  };

  const run = (a: SwipeAction) => {
    setOpen(null);
    a.onAction();
  };
  const all = [...leading, ...trailing];
  const stretched = offset < 0 && -offset > widths.current.trailing;

  const panel = (actions: SwipeAction[], side: 'leading' | 'trailing') => (
    <div
      ref={side === 'leading' ? leadRef : trailRef}
      aria-hidden
      className={cn('absolute inset-y-0 flex gap-1 p-1', side === 'leading' ? 'left-0' : 'right-0 flex-row-reverse')}
      style={side === 'trailing' && stretched ? { width: -offset } : undefined}
    >
      {actions.map((a, i) => (
        <Button
          key={a.id}
          tabIndex={-1}
          variant={variantOf[a.tone ?? 'neutral']}
          leadingIcon={a.icon}
          className={cn('h-full', side === 'trailing' && i === 0 && stretched && 'flex-1')}
          onClick={() => run(a)}
        >
          {a.label}
        </Button>
      ))}
    </div>
  );

  const rowContext = useMemo(() => ({ selected }), [selected]);

  return (
    <Tag ref={root as never} className={cn('relative min-w-0 overflow-hidden', className)}>
      {leading.length > 0 && panel(leading, 'leading')}
      {trailing.length > 0 && panel(trailing, 'trailing')}
      <div
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
        onClickCapture={onClickCapture}
        style={{ translate: offset ? `${offset}px 0` : undefined }}
        className={cn(
          'relative flex min-w-0 touch-pan-y items-center',
          selected ? 'bg-accent-soft' : 'bg-surface has-[[data-swipe-target][aria-current]]:bg-accent-soft',
          STATE_LAYER,
          !dragging && !m.reduced && 'transition-[translate] spring-snappy',
        )}
      >
        <div ref={content} className="min-w-0 flex-1">
          <SwipeRowContext value={rowContext}>{children}</SwipeRowContext>
        </div>
        {all.length > 0 && (
          <div className="shrink-0 pr-2">
            <Menu
              label={fill(t.swipeMoreOf, { label })}
              items={all.map((a) => ({ value: a.id, label: a.label, icon: a.icon, danger: a.tone === 'danger' }))}
              onSelect={(v) => {
                const a = all.find((x) => x.id === v);
                if (a) run(a);
              }}
              trigger={(p) => <IconButton {...p} label={fill(t.swipeMoreOf, { label })} icon={MoreHorizontal} size="sm" disabled={disabled} />}
            />
          </div>
        )}
      </div>
    </Tag>
  );
}
