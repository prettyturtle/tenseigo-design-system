'use client';
import { X } from 'lucide-react';
import { animate as animateValue, motion, useDragControls, useMotionValue, type PanInfo } from 'motion/react';
import { useEffect, useId, useLayoutEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { IconButton } from '../actions/IconButton.tsx';
import { cn } from '../lib/cn.ts';
import { PresenceReset, useMotionTokens } from '../lib/motion.ts';
import { usePress } from '../lib/usePress.ts';
import { modalHandlers, useModalDialog, usePresence } from './modal.ts';
import { useElementAnimate } from '../lib/useElementAnimate.ts';
import { useControllable } from '../inputs/hooks.ts';
import { useUiText } from '../theme/UiTextProvider.tsx';

export type SheetCloseReason = 'handle' | 'drag' | 'close' | 'outside' | 'escape';
/** 멈춤 높이 — half(절반) · full(가장 높이) 또는 0–1 비율. 기준은 시트가 가질 수 있는 가장 큰 높이(화면 − 48) */
export type SheetSnapPoint = 'half' | 'full' | number;

export interface SheetProps {
  /** 주면 제어 모드 — 열림은 부모 상태 */
  open?: boolean;
  /** 비제어 시작값. 비제어에서는 닫기 요청이 오면 스스로 닫힌다 */
  defaultOpen?: boolean;
  /** 닫아 달라는 요청 — 손잡이 누름 · 끌어내림 · 닫기 버튼 · 바깥 누름 · Esc. 제어 모드에서는 부모가 open 을 false 로 바꿔 닫는다 */
  onRequestClose?: (reason: SheetCloseReason) => void;
  title?: ReactNode;
  description?: ReactNode;
  /** 제목이 없을 때 읽어 주는 이름 */
  label?: string;
  children?: ReactNode;
  /** 아래에 붙는 버튼 자리 (내용이 길어 스크롤돼도 남는다) */
  footer?: ReactNode;
  /** false 면 바깥 누름·끌어내림·손잡이로 닫히지 않는다 (버튼으로만). 바깥을 누르면 살짝 튄다 */
  dismissible?: boolean;
  /** 제목 줄 오른쪽 닫기(×) 버튼 */
  showClose?: boolean;
  /** true 면 화면이 아니라 가장 가까운 relative 부모 안에 뜬다 (휴대폰 틀 미리보기 · 카드 안 시연). 모달이 아니다 */
  contained?: boolean;
  /**
   * bottom(기본): 아래에서 올라오는 시트. right: 오른쪽에서 나오는 패널(웹 넓은 화면 — 백오피스 상세 패널 등). left: 그 거울(왼쪽에서 나오는 서랍 — 문서 사이트 메뉴 등).
   * right·left 는 화면 높이를 다 쓰고 폭은 sheet.maxWidth 까지, 손잡이·끌기 대신 닫기(×) 버튼이 늘 있다
   */
  side?: 'bottom' | 'right' | 'left';
  /**
   * 주면 내용 길이와 상관없이 이 높이들 중 하나로 멈춘다 (낮은 것부터). 손잡이를 끌어 높이를 옮기고, 손잡이를 누르면 다음 높이로.
   * 가장 낮은 높이에서 더 끌어내리면 닫힌다. 둘 이상이면 닫기(×)가 기본으로 보인다 — 손잡이가 닫기 대신 높이를 바꾸기 때문. side="right"·"left" 에서는 쓰지 않는다
   */
  snapPoints?: SheetSnapPoint[];
  /** 지금 멈춘 높이의 자리(snapPoints 를 낮은 것부터 늘어놓은 순서). 주면 제어 모드 */
  snapIndex?: number;
  /** 비제어 시작 자리 (기본 0 — 가장 낮은 높이) */
  defaultSnapIndex?: number;
  onSnapIndexChange?: (index: number) => void;
  onClosed?: () => void;
  className?: string;
}

/** 끌어내린 거리가 시트 높이의 이 비율을 넘거나 빠르게 튕기면 닫는다 */
const CLOSE_RATIO = 0.3;
const CLOSE_VELOCITY = 600;

/** 멈춤 높이를 px 로 — 낮은 것부터, 같은 높이는 하나로. 쓸 수 있는 값이 없으면 가장 큰 높이 하나 */
export function resolveSnapHeights(points: readonly SheetSnapPoint[], max: number): number[] {
  const fractions = points.map((p) => (p === 'full' ? 1 : p === 'half' ? 0.5 : Math.min(p, 1))).filter((f) => f > 0);
  const heights = [...new Set(fractions.map((f) => Math.round(f * max)))].sort((a, b) => a - b);
  return heights.length ? heights : [Math.round(max)];
}

export interface SnapRelease {
  heights: readonly number[];
  /** 놓은 순간의 높이 (가장 낮은 높이 ~ 가장 큰 높이) */
  height: number;
  /** 가장 낮은 높이보다 더 끌어내린 거리 */
  overshoot: number;
  /** 놓는 순간의 빠르기 (px/s, 아래로 +) */
  velocity: number;
  dismissible: boolean;
}

/** 끌다 놓으면 멈출 자리. 빠르게 튕기면 튕긴 쪽의 다음 높이로, 아니면 가까운 높이로. 가장 낮은 높이 아래로 충분히 내리면 닫는다 */
export function settleSnap({ heights, height, overshoot, velocity, dismissible }: SnapRelease): number | 'close' {
  if (overshoot > 0) return dismissible && (overshoot > heights[0]! * CLOSE_RATIO || velocity > CLOSE_VELOCITY) ? 'close' : 0;
  if (velocity < -CLOSE_VELOCITY) {
    const up = heights.findIndex((x) => x > height);
    return up < 0 ? heights.length - 1 : up;
  }
  if (velocity > CLOSE_VELOCITY) {
    const down = heights.findLastIndex((x) => x < height);
    return down < 0 ? (dismissible ? 'close' : 0) : down;
  }
  let best = 0;
  heights.forEach((x, i) => {
    if (Math.abs(x - height) < Math.abs(heights[best]! - height)) best = i;
  });
  return best;
}

/** 손잡이를 누르면 다음 높이로, 가장 높으면 가장 낮은 높이로 */
export const cycleSnap = (index: number, count: number) => (count > 1 ? (index + 1) % count : 0);

/** auto: 휴대폰(굵은 포인터 · sm 보다 좁은 화면)에서만 시트. popover(기본): 지금처럼 칸 옆에 뜬다. sheet: 늘 시트 */
export type SheetPresentation = 'auto' | 'popover' | 'sheet';

export const usesSheet = (presentation: SheetPresentation | undefined, phone: boolean) => presentation === 'sheet' || (presentation === 'auto' && phone);

/**
 * 고르기 목록·메뉴를 시트로 열지. auto 는 화면이 뜬 뒤에 정한다 — 서버와 첫 그림은 늘 겹침(popover)이라 하이드레이션이 같다.
 * 휴대폰 판정은 굵은 포인터(손가락) 또는 breakpoint.sm 보다 좁은 화면
 */
export function useSheetPresentation(presentation: SheetPresentation | undefined): boolean {
  const [phone, setPhone] = useState(false);
  useEffect(() => {
    if (presentation !== 'auto') return;
    const sm = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--breakpoint-sm')) || 640;
    const mq = window.matchMedia(`(pointer: coarse), (max-width: ${sm - 0.02}px)`);
    const on = () => setPhone(mq.matches);
    on();
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, [presentation]);
  return usesSheet(presentation, phone);
}

const cssPx = (name: string) => parseFloat(getComputedStyle(document.documentElement).getPropertyValue(name)) || 0;

/**
 * 아래에서 올라오는 시트. gentle 스프링으로 올라오고, 손잡이를 끌어내리거나 눌러서(버튼 대체) 닫는다.
 * 아래 안전 영역(홈 표시줄)만큼 안쪽 여백이 늘어난다. 넓은 화면에서는 가운데에 최대 폭으로 놓인다.
 * side="right" 면 오른쪽에서, side="left" 면 왼쪽에서 나오는 같은 바탕의 패널이 된다(웹 넓은 화면용).
 */
export function Sheet({ open: openProp, defaultOpen = false, onRequestClose, ...props }: SheetProps) {
  // 서버와 하이드레이션 첫 그림은 비워 둔다 (처음부터 열린 시트 · contained 도) — 그 뒤에 그린다
  const presence = usePresence(openProp, defaultOpen, onRequestClose, props.onClosed);
  if (!presence.shown) return null;
  const surface = (
    <PresenceReset>
      <SheetSurface {...props} open={presence.open} onRequestClose={presence.requestClose} onExited={presence.exited} />
    </PresenceReset>
  );
  return props.contained ? surface : createPortal(surface, document.body);
}

function SheetSurface({
  open,
  onRequestClose,
  title,
  description,
  label,
  children,
  footer,
  dismissible = true,
  showClose: showCloseProp,
  contained = false,
  side = 'bottom',
  snapPoints,
  snapIndex: snapIndexProp,
  defaultSnapIndex = 0,
  onSnapIndexChange,
  className,
  onExited,
}: Omit<SheetProps, 'open' | 'onRequestClose' | 'defaultOpen'> & { open: boolean; onRequestClose: (reason: SheetCloseReason) => void; onExited: () => void }) {
  const t = useUiText();
  const m = useMotionTokens();
  const rootRef = useRef<HTMLElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const [bounceScope, animate] = useElementAnimate<HTMLDivElement>();
  const drag = useDragControls();
  const handlePress = usePress<HTMLButtonElement>();
  const dragged = useRef(false);
  const id = useId();
  const left = side === 'left';
  // 옆에서 나오는 패널(right · left) — 화면 높이를 다 쓰고 손잡이 대신 닫기(×)
  const edge = side === 'right' || left;

  // ── 멈춤 높이 (snapPoints) — 없으면 아래 값들은 쓰이지 않고 시트는 전과 같다 ──
  const snap = !edge && snapPoints?.length ? snapPoints : undefined;
  const areaRef = useRef<HTMLDivElement>(null);
  const [maxHeight, setMaxHeight] = useState(0);
  const snapKey = snap?.join(',') ?? '';
  const heights = snap && maxHeight > 0 ? resolveSnapHeights(snap, maxHeight) : [];
  const cycles = heights.length > 1;
  const [snapIndexRaw, setSnapIndex] = useControllable(snapIndexProp, defaultSnapIndex, onSnapIndexChange);
  const snapIndex = Math.min(Math.max(snapIndexRaw, 0), Math.max(heights.length - 1, 0));
  const panelHeight = useMotionValue(0);
  const panelY = useMotionValue(0);
  const placed = useRef(false);
  const showClose = showCloseProp ?? (cycles && dismissible);

  // 쓸 수 있는 가장 큰 높이 = 시트가 놓인 칸 − 위 여백(패널의 max-h 와 같은 값). 칸 크기가 바뀌면 다시 잰다
  useLayoutEffect(() => {
    const area = areaRef.current;
    if (!snap || !area) return;
    const measure = () => setMaxHeight(area.clientHeight - cssPx(contained ? '--space-6' : '--space-12'));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(area);
    return () => ro.disconnect();
  }, [snapKey, contained]);

  const target = heights[snapIndex];
  useLayoutEffect(() => {
    if (target === undefined) return;
    if (!placed.current || m.reduced) {
      placed.current = true;
      panelHeight.set(target);
    } else animateValue(panelHeight, target, m.spring('gentle'));
    if (!m.reduced && panelY.get() !== 0) animateValue(panelY, 0, m.spring('gentle'));
  }, [target, m, panelHeight, panelY]);

  const settleTo = (i: number) => {
    if (i !== snapIndex) setSnapIndex(i);
    else if (target !== undefined) {
      // 같은 자리로 돌아오면 위 효과가 돌지 않으므로 여기서 되돌린다
      animateValue(panelHeight, target, m.spring('gentle'));
      animateValue(panelY, 0, m.spring('gentle'));
    }
  };

  const startSnapDrag = (e: ReactPointerEvent) => {
    if (!heights.length) return;
    const startY = e.clientY;
    const startHeight = panelHeight.get();
    const min = heights[0]!;
    const max = heights.at(-1)!;
    let overshoot = 0;
    let last = { y: startY, t: e.timeStamp };
    let velocity = 0;
    const move = (ev: PointerEvent) => {
      const dy = ev.clientY - startY;
      if (Math.abs(dy) > 2) dragged.current = true;
      const dt = ev.timeStamp - last.t;
      if (dt > 0) velocity = ((ev.clientY - last.y) / dt) * 1000;
      last = { y: ev.clientY, t: ev.timeStamp };
      const h = startHeight - dy;
      overshoot = Math.max(min - h, 0);
      panelHeight.set(Math.min(Math.max(h, min), max));
      // 닫히지 않는 시트는 가장 낮은 높이 아래로 조금만 따라온다 (dragElastic 0.2 와 같은 느낌)
      panelY.set(dismissible ? overshoot : overshoot * 0.2);
    };
    const end = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', end);
      window.removeEventListener('pointercancel', end);
      if (!dragged.current) return;
      const next = settleSnap({ heights, height: panelHeight.get(), overshoot, velocity, dismissible });
      if (next === 'close') onRequestClose('drag');
      else settleTo(next);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', end);
    window.addEventListener('pointercancel', end);
  };

  // 칸 안에 담긴 시트(contained)는 모달이 아니다 — 뒤 화면을 잠그지 않고 층에만 오른다
  useModalDialog(rootRef, open, {
    modal: !contained,
    initialFocus: () => panelRef.current!.querySelector<HTMLElement>('[data-autofocus]') ?? panelRef.current!,
    // 면은 포커스 선을 그리지 않는 바탕이다 — 키보드로 옮겨 가면 그때 항목에 포커스 선이 생긴다
    quietFocus: (target) => target === panelRef.current,
  });

  const bounce = () => {
    if (!bounceScope.current) return;
    const t = { duration: m.duration('base'), ease: m.ease('standard') };
    if (m.reduced) animate(bounceScope.current, { opacity: [1, 0.8, 1] }, t);
    else animate(bounceScope.current, edge ? { x: [0, left ? 8 : -8, 0] } : { y: [0, -8, 0] }, t);
  };

  const dragEnd = (_: unknown, info: PanInfo) => {
    const h = panelRef.current?.offsetHeight ?? 1;
    if (dismissible && (info.offset.y > h * CLOSE_RATIO || info.velocity.y > CLOSE_VELOCITY)) onRequestClose('drag');
  };

  const hidden = edge ? { x: left ? '-100%' : '100%' } : { y: '100%' };
  const shown = edge ? { x: 0 } : { y: 0 };
  const panelMotion = m.reduced
    ? { initial: { opacity: 0 }, variants: { in: { opacity: 1, transition: m.fade }, out: { opacity: 0, transition: { ...m.fade, duration: m.duration('fast') } } } }
    : {
        initial: hidden,
        variants: {
          in: { ...shown, transition: m.spring('gentle') },
          out: { ...hidden, transition: { duration: m.duration('base'), ease: m.ease('exit') } },
        },
      };

  const Root = contained ? 'div' : 'dialog';
  return (
    <Root
      ref={(el: HTMLElement | null) => {
        rootRef.current = el;
      }}
      role={contained ? 'dialog' : undefined}
      aria-labelledby={title ? `${id}-t` : undefined}
      aria-label={title ? undefined : label}
      aria-describedby={description ? `${id}-d` : undefined}
      className={cn(
        // overflow-clip: showModal 이 시트 안 첫 버튼에 포커스를 주며 화면 밖(아래)으로 밀린 패널 쪽으로 대화창을 스크롤해서,
        // 막(dim)이 위에서 내려오는 것처럼 보였다 — clip 은 스크롤 자체를 막는다
        'm-0 max-h-none max-w-none overflow-clip border-0 bg-transparent p-0 text-text outline-none backdrop:bg-transparent',
        contained ? 'absolute inset-0 z-10 size-full' : 'fixed inset-0 size-full',
        !open && 'pointer-events-none',
      )}
      // 이 시트 것이 아닌 이벤트(안에서 연 다이얼로그 · 옮겨 온 토스트 · 안쪽 부품이 이미 쓴 키)는 거른다. 닫히지 않는 시트는 바깥을 누르면 살짝 튄다
      {...modalHandlers({
        open,
        onEscape: () => onRequestClose('escape'),
        onOutside: () => (dismissible ? onRequestClose('outside') : bounce()),
        panelRef,
        trap: !contained,
        stopEscape: true,
      })}
    >
      <motion.div
        aria-hidden
        className="absolute inset-0 bg-scrim"
        initial={{ opacity: 0 }}
        animate={{ opacity: open ? 1 : 0 }}
        transition={{ duration: m.duration(open ? 'slow' : 'base'), ease: m.ease('standard') }}
      />
      <div ref={areaRef} className={cn('absolute inset-0 flex', edge ? (left ? 'justify-start' : 'justify-end') : cn('items-end justify-center', !contained && 'sm:px-4'))}>
        <div ref={bounceScope} className={cn('flex w-full max-w-(--sheet-max-width) flex-col', edge ? 'h-full' : 'max-h-full')}>
          <motion.div
            ref={panelRef}
            tabIndex={-1}
            initial={panelMotion.initial}
            animate={open ? 'in' : 'out'}
            variants={panelMotion.variants}
            style={snap ? { height: panelHeight, y: panelY } : undefined}
            data-snap={snap ? snapIndex : undefined}
            onAnimationComplete={(def) => {
              if (def === 'out') onExited();
            }}
            // 닫히지 않는 시트는 끌리지도 않는다 — 끌리면 닫힐 것처럼 보인다. 멈춤 높이가 있으면 아래 startSnapDrag 가 직접 끈다
            drag={m.reduced || edge || !dismissible || snap ? false : 'y'}
            dragListener={false}
            dragControls={drag}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0.04, bottom: dismissible ? 1 : 0.2 }}
            onDragStart={() => {
              dragged.current = true;
            }}
            onDragEnd={dragEnd}
            className={cn(
              'flex w-full flex-col bg-surface-raised shadow-3 ring-1 ring-border outline-none',
              edge ? (left ? 'h-full rounded-r-xl' : 'h-full rounded-l-xl') : cn('max-h-[calc(100dvh-var(--space-12))] rounded-t-xl', contained && 'max-h-[calc(100%-var(--space-6))]'),
              className,
            )}
          >
            <div
              className="shrink-0 touch-none px-5"
              onPointerDown={(e) => {
                dragged.current = false;
                if (m.reduced) return;
                if (snap) startSnapDrag(e);
                else drag.start(e);
              }}
            >
              {edge ? null : dismissible || cycles ? (
                <button
                  type="button"
                  aria-label={cycles ? (cycleSnap(snapIndex, heights.length) > snapIndex ? t.sheetExpand : t.sheetCollapse) : t.closeSheet}
                  {...handlePress.pressProps}
                  onClick={() => {
                    if (!dragged.current) {
                      if (cycles) settleTo(cycleSnap(snapIndex, heights.length));
                      else onRequestClose('handle');
                    }
                    dragged.current = false;
                  }}
                  onKeyDown={
                    cycles
                      ? (e) => {
                          if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
                          e.preventDefault();
                          settleTo(Math.min(Math.max(snapIndex + (e.key === 'ArrowUp' ? 1 : -1), 0), heights.length - 1));
                        }
                      : undefined
                  }
                  className="group hit-area pressable grid h-6 w-full cursor-grab place-items-center rounded-sm outline-none [--press-scale:1] active:cursor-grabbing"
                >
                  <span className="h-1 w-10 rounded-full bg-border-strong transition-colors duration-fast group-focus-visible:shadow-[0_0_0_2px_var(--color-surface-raised),0_0_0_4px_var(--color-focus)]" />
                </button>
              ) : (
                // 버튼으로만 닫히는 시트는 손잡이를 그리지 않는다(잡을 수 있어 보이면 안 된다). 줄 높이는 그대로 둬 내용 자리가 같다
                <div aria-hidden className="h-6" />
              )}
              {(title || showClose || edge) && (
                <div className={cn('flex items-start gap-3 pb-1', edge ? 'pt-4' : 'pt-1')}>
                  <div className="min-w-0 flex-1 pt-2">
                    {title && (
                      <h2 id={`${id}-t`} className="text-headline">
                        {title}
                      </h2>
                    )}
                    {description && (
                      <p id={`${id}-d`} className="mt-1 text-label font-normal text-text-muted">
                        {description}
                      </p>
                    )}
                  </div>
                  {(showClose || edge) && <IconButton label={t.close} icon={X} size="md" onClick={() => onRequestClose('close')} className="-mr-2" />}
                </div>
              )}
            </div>
            {/* 내용이 길면 이 칸이 세로로 굴러간다 — 잘린 글이 아니라 일부러 굴리는 칸(잘림 검사가 건너뛴다) */}
            <div data-scroll-region="y" className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pt-3 pb-5">
              {children}
            </div>
            {footer && (
              <div className="shrink-0 border-t border-border px-5 pt-3 pb-[calc(var(--space-4)+env(safe-area-inset-bottom))]">{footer}</div>
            )}
            {!footer && <div aria-hidden className="h-[env(safe-area-inset-bottom)] shrink-0" />}
          </motion.div>
        </div>
      </div>
    </Root>
  );
}


