'use client';
import { AnimatePresence, motion, useIsPresent } from 'motion/react';
import { useCallback, useId, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { Button } from '../actions/Button.tsx';
import { cn } from '../lib/cn.ts';
import { useMotionTokens } from '../lib/motion.ts';
import { fill } from '../lib/uiText.ts';
import { useUiText } from '../theme/UiTextProvider.tsx';
import { openerElement, placeFloating, trapTab, useEscapeLayer, useMounted, type FloatingPlacement, type FloatingPosition } from './floating.ts';

export interface TourStep {
  /** 비출 요소 — ref 또는 CSS 선택자. 없거나 못 찾으면 비춤 없이 카드만 화면 가운데 */
  target?: RefObject<HTMLElement | null> | string;
  title: ReactNode;
  body?: ReactNode;
  /** 카드를 대상의 아래(기본)·위 어디에 둘지 — 자리가 모자라면 반대로 뒤집는다 */
  placement?: FloatingPlacement;
}

/** done: 마지막 단계에서 확인 · skip: 건너뛰기 · escape: Esc */
export type TourCloseReason = 'done' | 'skip' | 'escape';

export interface TourProps {
  steps: TourStep[];
  /** 제어 모드만 — 열림과 단계는 부모가 가진다 */
  open: boolean;
  step: number;
  onStepChange: (step: number) => void;
  onClose: (reason: TourCloseReason) => void;
  prevLabel?: string;
  nextLabel?: string;
  /** 마지막 단계의 버튼. 기본 화면 언어의 「확인」 */
  doneLabel?: string;
  skipLabel?: string;
}

interface Rect {
  top: number;
  left: number;
  width: number;
  height: number;
}

/** 대상 둘레 여백(space.2)과 카드 간격·화면 가장자리 거리 — Popover 와 같은 값 */
const PAD = 8;
const GAP = 8;
const MARGIN = 12;

/**
 * 비출 자리(대상을 pad 만큼 넓힘)와 카드 자리. 카드는 Popover 와 같은 규칙(placeFloating)으로 대상 옆에 붙고, 대상이 없으면 화면 가운데.
 * 순수 함수라 iOS·Android 가 그대로 옮긴다.
 */
export function tourLayout({
  target,
  card,
  viewport,
  placement,
  pad,
  gap,
  margin,
}: {
  target: Rect | null;
  card: { width: number; height: number };
  viewport: { width: number; height: number };
  placement: FloatingPlacement;
  pad: number;
  gap: number;
  margin: number;
}): { spot: Rect | null; card: FloatingPosition } {
  if (!target) {
    return {
      spot: null,
      card: { top: Math.round(Math.max(margin, (viewport.height - card.height) / 2)), left: Math.round(Math.max(margin, (viewport.width - card.width) / 2)), placement },
    };
  }
  const spot = { top: target.top - pad, left: target.left - pad, width: target.width + pad * 2, height: target.height + pad * 2 };
  return { spot, card: placeFloating({ anchor: spot, panel: card, viewport, placement, align: 'center', gap, margin }) };
}

const resolve = (t: TourStep['target']): HTMLElement | null =>
  typeof t === 'string' ? document.querySelector<HTMLElement>(t) : (t?.current ?? null);

/**
 * 처음 쓰는 사람에게 화면의 요소를 하나씩 비춰 주는 안내(코치마크). 대상만 뚫린 막 위에 카드(제목 · 설명 · 이전/다음/건너뛰기 · 「1/3」)가 붙는다.
 * 굴리거나 창 크기가 바뀌면 따라 움직이고, 카드로 포커스가 들어가며 Tab 은 카드 안을 돈다. Esc 는 건너뛰기.
 */
export function Tour(props: TourProps) {
  const mounted = useMounted();
  if (!mounted) return null;
  return createPortal(<AnimatePresence>{props.open && props.steps.length > 0 && <TourSurface key="tour" {...props} />}</AnimatePresence>, document.body);
}

function TourSurface({ steps, step, onStepChange, onClose, prevLabel, nextLabel, doneLabel, skipLabel }: TourProps) {
  const t = useUiText();
  const m = useMotionTokens();
  const id = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const [layout, setLayout] = useState<{ spot: Rect | null; card: FloatingPosition } | null>(null);
  const close = useRef(onClose);
  close.current = onClose;
  // 닫히는 움직임 동안에도 카드가 남아 있다 — 그 사이의 Esc · 단추로 onClose 를 두 번 부르지 않는다. 부를 때 미리 잠그지 않는다: 부모가 닫기를 받아 주지 않으면 투어가 멈춘다
  const present = useIsPresent();
  const leaving = useRef(false);
  leaving.current = !present;
  const finish = useCallback((reason: TourCloseReason) => {
    if (leaving.current) return;
    close.current(reason);
  }, []);
  // Esc 는 맨 위 층일 때만 — 카드 안 메뉴가 열려 있으면 메뉴가 먼저 닫힌다
  useEscapeLayer(true, undefined, () => finish('escape'));

  const i = Math.min(Math.max(step, 0), steps.length - 1);
  const current = steps[i]!;
  const last = i === steps.length - 1;

  // 최상위 층에 올리고, 닫히면 연 자리로 포커스를 돌려준다
  useLayoutEffect(() => {
    const root = rootRef.current!;
    const opener = openerElement();
    if (!root.matches(':popover-open')) root.showPopover();
    return () => {
      if (opener?.isConnected) opener.focus({ preventScroll: true });
    };
  }, []);


  const target = current.target;
  const placement = current.placement ?? 'bottom';
  useLayoutEffect(() => {
    const el = resolve(target);
    const update = () => {
      const card = cardRef.current;
      if (!card) return;
      const r = el?.isConnected ? el.getBoundingClientRect() : null;
      const next = tourLayout({
        target: r ? { top: r.top, left: r.left, width: r.width, height: r.height } : null,
        card: { width: card.offsetWidth, height: card.offsetHeight },
        viewport: { width: document.documentElement.clientWidth, height: window.innerHeight },
        placement,
        pad: PAD,
        gap: GAP,
        margin: MARGIN,
      });
      setLayout((p) => (p && JSON.stringify(p) === JSON.stringify(next) ? p : next));
    };
    // 화면 밖이면 가운데로 굴려 온다 — 굴러가는 동안 scroll 이 자리를 다시 잰다
    if (el) {
      const r = el.getBoundingClientRect();
      if (r.top < 0 || r.bottom > window.innerHeight || r.left < 0 || r.right > document.documentElement.clientWidth)
        el.scrollIntoView({ block: 'center', inline: 'nearest', behavior: m.reduced ? 'auto' : 'smooth' });
    }
    update();
    const ro = new ResizeObserver(update);
    if (cardRef.current) ro.observe(cardRef.current);
    if (el) ro.observe(el);
    window.addEventListener('scroll', update, true);
    window.addEventListener('resize', update);
    return () => {
      ro.disconnect();
      window.removeEventListener('scroll', update, true);
      window.removeEventListener('resize', update);
    };
  }, [i, target, placement, m.reduced]);

  // 단계마다 카드를 새로 그리므로(key) 자리를 잡은 뒤 주요 버튼으로 포커스 — 화면 읽기 프로그램이 새 카드 이름부터 읽는다
  const placed = layout !== null;
  useLayoutEffect(() => {
    if (placed) cardRef.current?.querySelector<HTMLElement>('[data-autofocus]')?.focus({ preventScroll: true });
  }, [placed, i]);

  const go = useCallback((to: number) => !leaving.current && onStepChange(Math.min(Math.max(to, 0), steps.length - 1)), [onStepChange, steps.length]);
  const spot = layout?.spot ?? null;
  const fade = { duration: m.duration('base'), ease: m.ease('standard') };

  return (
    <motion.div
      ref={rootRef}
      popover="manual"
      className="fixed inset-0 m-0 size-full max-h-none max-w-none overflow-visible border-0 bg-transparent p-0 text-text outline-none"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1, transition: fade }}
      exit={{ opacity: 0, transition: { duration: m.duration('fast'), ease: m.ease('exit') } }}
    >
      {/* 뒤 화면을 누르지 못하게 막는 칸 — 휠·손가락 굴림은 그대로 화면을 굴린다 */}
      <div aria-hidden className="fixed inset-0" />
      {spot ? (
        <div
          aria-hidden
          className="pointer-events-none fixed rounded-md transition-[top,left,width,height] duration-base ease-standard"
          // 대상 자리만 뚫고 나머지를 막 색으로 덮는다 — 그림자를 화면 끝까지 퍼뜨린다
          style={{ top: spot.top, left: spot.left, width: spot.width, height: spot.height, boxShadow: '0 0 0 100vmax var(--color-scrim)' }}
        />
      ) : (
        <div aria-hidden className="pointer-events-none fixed inset-0 bg-scrim" />
      )}
      {/* 자리를 잡기 전에는 투명하게만 숨긴다. 떠오름은 안쪽 칸(Motion)이 맡는다 */}
      <div
        key={i}
        ref={cardRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${id}-t ${id}-s`}
        aria-describedby={current.body ? `${id}-d` : undefined}
        tabIndex={-1}
        onKeyDown={(e) => trapTab(e, e.currentTarget)}
        className="fixed w-(--popover-max-width) max-w-[calc(100vw-var(--space-6))] outline-none"
        style={{ top: layout?.card.top ?? 0, left: layout?.card.left ?? 0, opacity: placed ? undefined : 0 }}
      >
      <motion.div
        className="rounded-lg bg-surface-raised p-4 text-text shadow-2 ring-1 ring-border"
        initial={m.reduced ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={m.reduced ? m.fade : { ...m.spring('snappy'), opacity: { duration: m.duration('fast'), ease: m.ease('enter') } }}
      >
        <div className="flex items-center justify-between gap-2">
          <p aria-hidden className="text-caption text-text-subtle tabular-nums">
            {fill(t.tourStep, { n: i + 1, total: steps.length })}
          </p>
          <span id={`${id}-s`} className="sr-only">
            {fill(t.tourStepOf, { n: i + 1, total: steps.length })}
          </span>
          {!last && (
            <Button variant="ghost" size="sm" onClick={() => finish('skip')} className="-me-2">
              {skipLabel ?? t.tourSkip}
            </Button>
          )}
        </div>
        <h2 id={`${id}-t`} className={cn('text-label font-semibold', last ? 'mt-1' : 'mt-0')}>
          {current.title}
        </h2>
        {current.body && (
          <div id={`${id}-d`} className="mt-1 text-caption text-text-muted">
            {current.body}
          </div>
        )}
        <div className="mt-4 flex flex-wrap justify-end gap-2">
          {i > 0 && (
            <Button variant="secondary" size="sm" onClick={() => go(i - 1)}>
              {prevLabel ?? t.tourPrev}
            </Button>
          )}
          <Button size="sm" data-autofocus onClick={() => (last ? finish('done') : go(i + 1))}>
            {last ? (doneLabel ?? t.ok) : (nextLabel ?? t.tourNext)}
          </Button>
        </div>
      </motion.div>
      </div>
    </motion.div>
  );
}
