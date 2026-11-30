'use client';
import { AnimatePresence } from 'motion/react';
import { useId, useRef, type FocusEvent, type MouseEvent, type PointerEvent, type ReactNode } from 'react';
import { cn } from '../lib/cn.ts';
import { cssMs, useDismiss, useHoverIntent, useOpenState, type FloatingAlign, type FloatingPlacement } from './floating.ts';
import { FloatingPanel } from './Popover.tsx';

/** 트리거에서 카드로 마우스를 옮기는 동안 닫지 않고 기다리는 시간 (ms) — Tooltip 과 같다 */
const CLOSE_GRACE = 100;

/** 트리거(링크·버튼)에 그대로 펼쳐 넣는 속성 */
export interface HoverCardTriggerProps {
  ref: (el: HTMLElement | null) => void;
  'aria-expanded': boolean;
  'aria-controls': string | undefined;
  onPointerEnter: (e: PointerEvent<HTMLElement>) => void;
  onPointerLeave: (e: PointerEvent<HTMLElement>) => void;
  onPointerDown: (e: PointerEvent<HTMLElement>) => void;
  onClick: (e: MouseEvent<HTMLElement>) => void;
  onFocus: (e: FocusEvent<HTMLElement>) => void;
  onBlur: (e: FocusEvent<HTMLElement>) => void;
}

export interface HoverCardProps {
  /** 미리보기를 붙일 링크·버튼. 받은 속성을 펼쳐 넣는다 */
  trigger: (props: HoverCardTriggerProps) => ReactNode;
  /** 카드 내용 — 링크·버튼을 넣어도 된다 (Tooltip 과 다른 점) */
  children: ReactNode;
  /** 카드의 읽어 주는 이름 (예: 하루 미리보기) */
  label: string;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  placement?: FloatingPlacement;
  align?: FloatingAlign;
  className?: string;
}

/**
 * 링크·이름 위에 마우스를 올리거나(tooltip.delay 뒤) 키보드로 포커스하면 뜨는 미리보기 카드. 터치에서는 한 번 누르면 열고 다시 누르면 닫는다.
 * 안에 링크·버튼을 둘 수 있고 Tab 으로 트리거 다음에 카드 안으로 들어간다. 바깥 누름·Esc 로 닫힌다.
 * 미리보기일 뿐이다 — 같은 정보·행동은 트리거가 가는 화면에도 있어야 한다 (터치에는 마우스 올림이 없다).
 */
export function HoverCard({ trigger, children, label, open: openProp, defaultOpen = false, onOpenChange, placement = 'bottom', align = 'center', className }: HoverCardProps) {
  const [open, setOpen] = useOpenState(openProp, defaultOpen, onOpenChange);
  const anchorRef = useRef<HTMLElement | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const id = useId();
  const { later, cancel } = useHoverIntent();
  const pointer = useRef('');
  const refocusing = useRef(false);

  // 바깥 누름 · Esc 로 닫는다. Esc 는 캡처에서 멈춰 카드를 품은 대화상자까지 닫히지 않게 하고, 포커스가 카드 안에 있었을 때만 트리거로 돌려준다
  useDismiss(open, anchorRef, panelRef, (reason) => {
    const inside = reason === 'escape' && panelRef.current?.contains(document.activeElement);
    setOpen(false);
    if (inside) {
      refocusing.current = true;
      anchorRef.current?.focus({ preventScroll: true });
    }
  }, { returnFocus: false });

  return (
    <>
      {trigger({
        ref: (el) => {
          anchorRef.current = el;
        },
        'aria-expanded': open,
        'aria-controls': open ? id : undefined,
        onPointerEnter: (e) => {
          if (e.pointerType === 'mouse') later(() => setOpen(true), cssMs('--tooltip-delay', 500));
        },
        onPointerLeave: (e) => {
          if (e.pointerType === 'mouse') later(() => setOpen(false), CLOSE_GRACE);
        },
        onPointerDown: (e) => {
          pointer.current = e.pointerType;
        },
        onClick: (e) => {
          const touch = pointer.current === 'touch' || pointer.current === 'pen';
          pointer.current = '';
          if (!touch) return;
          // 터치에는 마우스 올림이 없다 — 첫 누름은 링크로 가지 않고 카드를 연다 (다시 누르면 닫는다)
          e.preventDefault();
          cancel();
          setOpen(!open);
        },
        onFocus: (e) => {
          if (refocusing.current) {
            refocusing.current = false;
            return;
          }
          if (e.currentTarget.matches(':focus-visible')) later(() => setOpen(true), cssMs('--tooltip-delay', 500));
        },
        onBlur: (e) => {
          if (panelRef.current?.contains(e.relatedTarget as Node | null)) return;
          cancel();
          setOpen(false);
        },
      })}
      <AnimatePresence>
        {open && (
          <FloatingPanel
            key="card"
            id={id}
            role="group"
            aria-label={label}
            anchorRef={anchorRef}
            panelRef={panelRef}
            placement={placement}
            align={align}
            onBlurOutside={() => setOpen(false)}
            onPointerEnter={(e) => e.pointerType === 'mouse' && cancel()}
            onPointerLeave={(e) => e.pointerType === 'mouse' && later(() => setOpen(false), CLOSE_GRACE)}
            className={cn('w-max max-w-[min(var(--popover-max-width),calc(100vw-var(--space-6)))] rounded-lg bg-surface-raised p-4 text-text shadow-2 ring-1 ring-border', className)}
          >
            {children}
          </FloatingPanel>
        )}
      </AnimatePresence>
    </>
  );
}
