'use client';
import { ArrowDown, RotateCw } from 'lucide-react';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { Button } from '../actions/Button.tsx';
import { Spinner } from '../feedback/Spinner.tsx';
import { Icon } from '../icons/Icon.tsx';
import { useAnnounce } from '../lib/announce.ts';
import { cn } from '../lib/cn.ts';
import { SLOP } from '../lib/gesture.ts';
import { haptic } from '../lib/haptics.ts';
import { useMotionTokens } from '../lib/motion.ts';
import { useUiText } from '../theme/UiTextProvider.tsx';

export type PullToRefreshButton = 'auto' | 'always' | 'none';

export interface PullToRefreshProps {
  /** 새로고침 — Promise 를 돌려주면 끝날 때까지 기다림 표시를 둔다. 실패 알림(Toast 등)은 부르는 쪽이 한다 */
  onRefresh: () => Promise<unknown> | void;
  children: ReactNode;
  /** 이만큼(px) 내려오면 놓았을 때 새로고침한다. 기본 64 (space.16) */
  threshold?: number;
  disabled?: boolean;
  /**
   * 끌기 말고 같은 일을 하는 「새로고침」 버튼 — auto(기본)는 마우스 기기에서 보이고 손가락 기기에서는 키보드 포커스가 올 때만 보인다 ·
   * always 늘 보임 · none 화면에 따로 새로고침 버튼이 있을 때만
   */
  refreshButton?: PullToRefreshButton;
  /** 버튼 글자. 기본 「새로고침」 */
  refreshLabel?: string;
  /** 새로고침하는 동안 읽어 주는 말. 기본 「새로고침 중」 */
  refreshingLabel?: string;
  className?: string;
}


/** 끈 거리 → 표시가 내려오는 거리. 끌수록 덜 따라오고 기준의 두 배를 넘지 않는다 (기준의 약 1.4배를 끌면 기준에 닿는다) */
export function pullResist(dy: number, threshold: number): number {
  if (!(dy > 0)) return 0;
  const max = threshold * 2;
  return max * (1 - Math.exp(-dy / max));
}

/** 손가락 밑 요소부터 문서까지 모든 칸이 맨 위인가 — 안쪽 목록이 내려가 있으면 끌기가 아니라 그 목록의 스크롤이다 */
export function isAtTop(chain: Iterable<{ scrollTop: number }>): boolean {
  for (const el of chain) if (el.scrollTop > 0) return false;
  return true;
}

const scrollsY = (el: Element) => el === document.scrollingElement || (/auto|scroll/.test(getComputedStyle(el).overflowY) && el.scrollHeight > el.clientHeight);

/** 손가락 밑 요소부터 이 칸을 굴리는 칸까지 — 이 칸이 스스로 구르면 거기서, 아니면 그 위에서 처음 구르는 칸(문서)까지. 그 바깥의 스크롤은 상관없다 */
function* scrollChain(from: EventTarget | null, root: Element) {
  let el = from instanceof Element ? from : null;
  for (; el && el !== root; el = el.parentElement) yield el;
  for (el = root; el; el = el.parentElement) {
    yield el;
    if (scrollsY(el)) return;
  }
}

/**
 * 당겨서 새로고침 — 목록 맨 위에서 손가락으로 끌어 내리면 표시가 덜 따라 내려오고, 기준을 넘겨 놓으면 onRefresh 가 끝날 때까지 기다림 표시를 둔다.
 * 손가락(터치)만 끌기로 본다 — 마우스 끌기는 글 고르기라 건드리지 않고, 가로 밀기 · 글을 고른 상태에서는 시작하지 않는다.
 * 끌기가 유일한 길이 아니다 — 같은 일을 하는 「새로고침」 버튼이 있다(refreshButton). 동작 줄이기에서는 내용이 내려가지 않고 표시만 나타난다.
 */
export function PullToRefresh({ onRefresh, children, threshold = 64, disabled = false, refreshButton = 'auto', refreshLabel, refreshingLabel, className }: PullToRefreshProps) {
  const ui = useUiText();
  const m = useMotionTokens();
  const root = useRef<HTMLDivElement>(null);
  const [pull, setPull] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const busy = useRef(false);
  const mounted = useRef(true);
  // 손짓 처리기는 한 번만 붙인다 — 바뀌는 값은 여기서 읽는다
  const latest = useRef({ onRefresh, threshold, disabled });
  latest.current = { onRefresh, threshold, disabled };

  const refresh = useCallback(() => {
    if (busy.current) return;
    busy.current = true;
    setRefreshing(true);
    setPull(latest.current.threshold);
    void Promise.resolve()
      .then(() => latest.current.onRefresh())
      .finally(() => {
        busy.current = false;
        if (!mounted.current) return;
        setRefreshing(false);
        setPull(0);
      });
  }, []);

  useEffect(() => {
    mounted.current = true;
    const el = root.current;
    if (!el) return;
    let g: { x: number; y: number; down: boolean; armed: boolean } | null = null;
    const reset = () => {
      if (g?.down) {
        setDragging(false);
        setPull(0);
      }
      g = null;
    };
    const start = (e: TouchEvent) => {
      const t = e.touches[0];
      if (latest.current.disabled || busy.current || e.touches.length !== 1 || !t) return;
      // 글을 고른 채(손잡이를 끄는 중)라면 고르기가 먼저다
      const sel = getSelection();
      if (sel && !sel.isCollapsed) return;
      if (!isAtTop(scrollChain(e.target, el))) return;
      g = { x: t.clientX, y: t.clientY, down: false, armed: false };
    };
    const move = (e: TouchEvent) => {
      const t = e.touches[0];
      if (!g || !t) return;
      if (e.touches.length !== 1) return reset();
      const dx = t.clientX - g.x;
      const dy = t.clientY - g.y;
      if (!g.down) {
        // 가로 밀기(캐러셀 · 줄 밀기)와 위로 굴리기는 놓아 준다
        if ((Math.abs(dx) > SLOP && Math.abs(dx) > Math.abs(dy)) || dy < -SLOP) return void (g = null);
        if (dy <= SLOP) return;
        g.down = true;
        setDragging(true);
      }
      // 브라우저의 위로 튕김 · 자체 새로고침 대신 이 표시가 내려온다
      if (e.cancelable) e.preventDefault();
      const d = pullResist(dy - SLOP, latest.current.threshold);
      const armed = d >= latest.current.threshold;
      if (armed !== g.armed) haptic('selection');
      g.armed = armed;
      setPull(d);
    };
    const end = () => {
      if (!g) return;
      const { down, armed } = g;
      g = null;
      if (!down) return;
      setDragging(false);
      if (armed) refresh();
      else setPull(0);
    };
    el.addEventListener('touchstart', start, { passive: true });
    el.addEventListener('touchmove', move, { passive: false });
    el.addEventListener('touchend', end);
    el.addEventListener('touchcancel', reset);
    return () => {
      mounted.current = false;
      el.removeEventListener('touchstart', start);
      el.removeEventListener('touchmove', move);
      el.removeEventListener('touchend', end);
      el.removeEventListener('touchcancel', reset);
    };
  }, [refresh]);

  const armed = pull >= threshold;
  const shown = refreshing || pull > 0;
  // 동작 줄이기: 내용은 제자리, 표시는 투명도로만 나타난다
  const offset = m.reduced ? 0 : pull;
  const label = refreshLabel ?? ui.pullRefresh;
  // 기다리기 시작할 때 한 번 읽는다 — 부품마다 영역을 두면 막 생긴 영역이라 안 읽히거나 두 번 읽힌다
  useAnnounce(refreshing ? (refreshingLabel ?? ui.pullRefreshing) : undefined);

  return (
    <div ref={root} className={cn('relative', className)} aria-busy={refreshing || undefined}>
      {refreshButton !== 'none' && (
        <div className={cn('flex justify-end', refreshButton === 'auto' && 'pointer-coarse:sr-only pointer-coarse:focus-within:not-sr-only')}>
          <Button variant="ghost" size="sm" leadingIcon={RotateCw} loading={refreshing} onClick={refresh} disabled={disabled}>
            {label}
          </Button>
        </div>
      )}
      <div className="relative">
        <div
          aria-hidden
          className={cn(
            'pointer-events-none absolute inset-x-0 top-0 z-1 flex justify-center',
            !dragging && 'transition-[translate,opacity] duration-base ease-standard',
            !shown && '-translate-y-full opacity-0',
          )}
          style={shown ? { translate: `0 ${(m.reduced ? threshold : offset) - threshold}px`, opacity: refreshing ? 1 : Math.min(1, pull / threshold) } : undefined}
        >
          <span className="mt-3 grid size-10 place-items-center rounded-full bg-surface-raised text-accent-strong shadow-2">
            {refreshing ? (
              <Spinner size="sm" decorative />
            ) : (
              <Icon icon={ArrowDown} size="md" className={cn('transition-transform duration-fast ease-standard', armed && 'rotate-180')} />
            )}
          </span>
        </div>
        {/* 끌지 않을 때는 이동을 아예 걸지 않는다 — translate 가 있으면 안의 position:fixed 요소가 이 칸을 기준으로 붙는다 */}
        <div className={cn(!dragging && 'transition-[translate] duration-base ease-standard')} style={offset > 0 ? { translate: `0 ${offset}px` } : undefined}>
          {children}
        </div>
      </div>
    </div>
  );
}
