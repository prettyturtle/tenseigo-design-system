'use client';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { motion, type PanInfo } from 'motion/react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { IconButton } from '../actions/IconButton.tsx';
import { Image } from '../data-display/Image.tsx';
import { useAnnounce } from '../lib/announce.ts';
import { PresenceReset, useMotionTokens } from '../lib/motion.ts';
import { fill } from '../lib/uiText.ts';
import { useUiText } from '../theme/UiTextProvider.tsx';
import { modalHandlers, useModalDialog, usePresence } from './modal.ts';

export interface LightboxImage {
  src: string;
  /** 대체 글 — 크게 볼 그림이라 비우지 않는다 */
  alt: string;
  /** 그림 아래 한 줄 설명 */
  caption?: ReactNode;
}

/** close: 닫기 버튼 · escape: Esc·뒤로 가기 · swipe: 아래로 밀어 닫기 */
export type LightboxCloseReason = 'close' | 'escape' | 'swipe';

export interface LightboxProps {
  images: LightboxImage[];
  /** 주면 제어 모드 — 열림은 부모 상태 */
  open?: boolean;
  defaultOpen?: boolean;
  onRequestClose?: (reason: LightboxCloseReason) => void;
  /** 지금 보는 그림 (제어). 그림을 눌러 열 때 그 순서를 넘긴다 */
  index?: number;
  defaultIndex?: number;
  onIndexChange?: (index: number) => void;
  /** 창의 읽어 주는 이름. 기본 「이미지 크게 보기」 */
  label?: string;
  onClosed?: () => void;
}

/** 손을 뗀 순간 이만큼 넘게 끌었거나(그림 칸 대비) 빠르게 튕겼으면 — 튕김 속도는 Sheet 와 같다 */
const CLOSE_RATIO = 0.25;
const PAGE_RATIO = 0.2;
const FLICK_VELOCITY = 600;

/** 끌기를 놓은 순간의 뜻. 세로가 더 크면 아래로만 닫기, 가로가 더 크면 왼쪽 = 다음 · 오른쪽 = 이전 */
export function swipeIntent({ dx, dy, vx, vy, width, height }: { dx: number; dy: number; vx: number; vy: number; width: number; height: number }): 'prev' | 'next' | 'close' | null {
  if (Math.abs(dy) > Math.abs(dx)) return dy > 0 && (dy > height * CLOSE_RATIO || vy > FLICK_VELOCITY) ? 'close' : null;
  if (dx < 0 && (-dx > width * PAGE_RATIO || vx < -FLICK_VELOCITY)) return 'next';
  if (dx > 0 && (dx > width * PAGE_RATIO || vx > FLICK_VELOCITY)) return 'prev';
  return null;
}

/**
 * 그림을 눌러 화면 가득 크게 보는 창. Dialog 처럼 최상위 층 모달이라 뒤 화면이 막히고 구르지 않으며, 닫히면 연 그림으로 포커스가 돌아간다.
 * 닫기 버튼 · Esc · 아래로 밀기로 닫고, 여러 장이면 이전/다음 버튼 · ←→ 키 · 옆으로 밀기로 넘긴다(끝에서는 처음으로 돈다).
 */
export function Lightbox({ open: openProp, defaultOpen = false, onRequestClose, index: indexProp, defaultIndex = 0, onIndexChange, ...props }: LightboxProps) {
  // 서버와 하이드레이션 첫 그림은 비워 둔다 (처음부터 열린 창도)
  const presence = usePresence(openProp, defaultOpen, onRequestClose, props.onClosed);
  const [ownIndex, setOwnIndex] = useState(defaultIndex);
  const index = indexProp ?? ownIndex;
  if (!presence.shown || props.images.length === 0) return null;
  return createPortal(
    <PresenceReset>
      <LightboxSurface
        {...props}
        open={presence.open}
        index={Math.min(Math.max(index, 0), props.images.length - 1)}
        onIndexChange={(i) => {
          if (indexProp === undefined) setOwnIndex(i);
          onIndexChange?.(i);
        }}
        onRequestClose={presence.requestClose}
        onExited={presence.exited}
      />
    </PresenceReset>,
    document.body,
  );
}

function LightboxSurface({
  images,
  open,
  index,
  onIndexChange,
  onRequestClose,
  label,
  onExited,
}: Omit<LightboxProps, 'open' | 'index' | 'onIndexChange' | 'onRequestClose' | 'defaultOpen' | 'defaultIndex'> & {
  open: boolean;
  index: number;
  onIndexChange: (i: number) => void;
  onRequestClose: (reason: LightboxCloseReason) => void;
  onExited: () => void;
}) {
  const t = useUiText();
  const m = useMotionTokens();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const image = images[index]!;
  const many = images.length > 1;
  // 끝에서 다음은 처음으로 돈다 — 끝에서 버튼을 막으면 그 버튼에 있던 포커스가 사라진다
  const go = (to: number) => {
    const next = (to + images.length) % images.length;
    if (next !== index) onIndexChange(next);
  };

  useModalDialog(dialogRef, open, { initialFocus: (d) => d.querySelector<HTMLElement>('[data-autofocus]') ?? d });

  // 넘길 때마다 몇 번째 그림인지 · 대체 글을 읽어 준다 (연 순간은 창 이름을 읽으므로 넘길 때만)
  const announce = useAnnounce();
  const shownIndex = useRef(index);
  useEffect(() => {
    if (shownIndex.current === index) return;
    shownIndex.current = index;
    announce([many ? fill(t.lightboxPosition, { n: index + 1, total: images.length }) : '', image.alt].filter(Boolean).join(' '));
  }, [index]);

  const dragEnd = (_: unknown, info: PanInfo) => {
    const box = stageRef.current;
    const intent = swipeIntent({
      dx: info.offset.x,
      dy: info.offset.y,
      vx: info.velocity.x,
      vy: info.velocity.y,
      width: box?.offsetWidth ?? 1,
      height: box?.offsetHeight ?? 1,
    });
    if (intent === 'close') onRequestClose('swipe');
    else if (intent === 'next') go(index + 1);
    else if (intent === 'prev') go(index - 1);
  };

  const stageMotion = m.reduced
    ? { initial: { opacity: 0 }, variants: { in: { opacity: 1, transition: m.fade }, out: { opacity: 0, transition: { ...m.fade, duration: m.duration('fast') } } } }
    : {
        initial: { opacity: 0, scale: 0.96 },
        variants: {
          in: { opacity: 1, scale: 1, transition: { ...m.spring('gentle'), opacity: { duration: m.duration('base'), ease: m.ease('standard') } } },
          out: { opacity: 0, scale: 0.97, transition: { duration: m.duration('fast'), ease: m.ease('exit') } },
        },
      };

  return (
    <dialog
      ref={dialogRef}
      aria-label={label ?? t.lightboxLabel}
      className="fixed inset-0 m-0 size-full max-h-none max-w-none overflow-hidden overscroll-contain border-0 bg-transparent p-0 text-text outline-none backdrop:bg-transparent"
      // 이 창 것이 아닌 이벤트(안에서 연 다른 창 · 옮겨 온 토스트 · 안쪽 부품이 이미 쓴 키)는 거른다
      {...modalHandlers({
        open,
        onEscape: () => onRequestClose('escape'),
        onKey: (e) => {
          if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
          e.preventDefault();
          go(index + (e.key === 'ArrowRight' ? 1 : -1));
        },
      })}
    >
      <motion.div
        aria-hidden
        className="fixed inset-0 bg-bg"
        initial={{ opacity: 0 }}
        animate={{ opacity: open ? 1 : 0 }}
        transition={{ duration: m.duration(open ? 'base' : 'fast'), ease: m.ease(open ? 'standard' : 'exit') }}
      />
      <motion.div
        className="relative flex size-full flex-col pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]"
        initial={stageMotion.initial}
        animate={open ? 'in' : 'out'}
        variants={stageMotion.variants}
        onAnimationComplete={(def) => {
          if (def === 'out') onExited();
        }}
      >
        <div className="flex shrink-0 items-center justify-between gap-2 px-2 py-2">
          <p aria-hidden className="ps-3 text-label text-text-muted tabular-nums">
            {many && fill(t.lightboxCount, { n: index + 1, total: images.length })}
          </p>
          <IconButton label={t.close} icon={X} data-autofocus onClick={() => onRequestClose('close')} />
        </div>
        <div ref={stageRef} className="relative min-h-0 flex-1 px-4">
          {/* 끌어서 넘기고 아래로 밀어 닫는다 — 손을 떼면 제자리로 돌아온다. 동작 줄이기에서는 끌리지 않고 버튼·키만 (Sheet 와 같음) */}
          <motion.div
            className="size-full touch-pinch-zoom"
            drag={!m.reduced}
            dragDirectionLock
            dragSnapToOrigin
            dragElastic={0.6}
            onDragEnd={dragEnd}
          >
            <Image key={image.src} src={image.src} alt={image.alt} fill fit="contain" radius="none" draggable={false} />
          </motion.div>
        </div>
        {/* hako-debt: 집어서·두 번 눌러 확대가 없다(브라우저 화면 확대만 허용), 사진 자세히 보기가 필요한 화면이 생기면 확대·이동을 더한다 */}
        {(many || image.caption) && (
          <div className="flex shrink-0 items-center gap-2 px-2 py-2">
            {many && <IconButton label={t.lightboxPrev} icon={ChevronLeft} size="lg" onClick={() => go(index - 1)} />}
            <p className="min-w-0 flex-1 text-center text-caption text-text-muted">{image.caption}</p>
            {many && <IconButton label={t.lightboxNext} icon={ChevronRight} size="lg" onClick={() => go(index + 1)} />}
          </div>
        )}
      </motion.div>
    </dialog>
  );
}
