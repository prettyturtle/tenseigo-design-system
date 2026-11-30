'use client';
import { AnimatePresence, motion } from 'motion/react';
import { useCallback, useId, useLayoutEffect, useRef, type HTMLAttributes, type MouseEvent, type ReactNode, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { cn } from '../lib/cn.ts';
import { useMotionTokens } from '../lib/motion.ts';
import { floatingHost, focusables, useDismiss, useFloating, useOpenState, type FloatingAlign, type FloatingPlacement } from './floating.ts';

/** trigger 에 그대로 펼쳐 넣는 속성 (`trigger={(p) => <Button {...p}>뜻 보기</Button>}`) */
export interface PopoverTriggerProps {
  ref: RefObject<HTMLButtonElement | null>;
  onClick: (e: MouseEvent<HTMLButtonElement>) => void;
  'aria-expanded': boolean;
  'aria-haspopup': 'dialog' | 'menu';
  'aria-controls': string | undefined;
}

export interface PopoverProps {
  /** 여는 버튼. 받은 속성을 버튼에 펼쳐 넣는다 */
  trigger: (props: PopoverTriggerProps) => ReactNode;
  /** 패널 내용. 함수로 주면 닫기 함수를 받는다 */
  children: ReactNode | ((close: () => void) => ReactNode);
  /** 주면 제어 모드 (열림은 부모 상태) */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  placement?: FloatingPlacement;
  align?: FloatingAlign;
  /** 패널 위 제목 (읽어 주는 이름도 된다) */
  title?: ReactNode;
  /** 제목이 없을 때 읽어 주는 이름 */
  label?: string;
  className?: string;
}

/**
 * 버튼 옆에 붙는 작은 패널 — 단어 뜻, 짧은 설정 같은 "그 자리" 내용. 누르면 열리고(터치 우선), 바깥을 누르거나 Esc 로 닫힌다.
 * 화면을 막지 않는다(모달 아님). 화면을 막고 결정을 받아야 하면 Dialog, 긴 내용이면 Sheet.
 */
export function Popover({ trigger, children, open: openProp, defaultOpen = false, onOpenChange, placement = 'bottom', align = 'center', title, label, className }: PopoverProps) {
  const [open, setOpen] = useOpenState(openProp, defaultOpen, onOpenChange);
  const anchorRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const id = useId();
  const close = useCallback(() => setOpen(false), [setOpen]);
  useDismiss(open, anchorRef, panelRef, close);

  return (
    <>
      {trigger({
        ref: anchorRef,
        onClick: () => setOpen(!open),
        'aria-expanded': open,
        'aria-haspopup': 'dialog',
        'aria-controls': open ? id : undefined,
      })}
      <AnimatePresence>
        {open && (
          <FloatingPanel
            key="panel"
            id={id}
            anchorRef={anchorRef}
            panelRef={panelRef}
            placement={placement}
            align={align}
            role="dialog"
            aria-label={title ? undefined : label}
            aria-labelledby={title ? `${id}-t` : undefined}
            autoFocus
            onBlurOutside={close}
            className={cn('w-max max-w-[min(var(--popover-max-width),calc(100vw-var(--space-6)))] rounded-lg bg-surface-raised p-4 text-text shadow-2 ring-1 ring-border', className)}
          >
            {title && (
              <p id={`${id}-t`} className="mb-2 text-label">
                {title}
              </p>
            )}
            <div className="text-caption text-text-muted">{typeof children === 'function' ? children(close) : children}</div>
          </FloatingPanel>
        )}
      </AnimatePresence>
    </>
  );
}

export interface FloatingPanelProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onAnimationStart' | 'onDrag' | 'onDragStart' | 'onDragEnd' | 'onDragEnter' | 'onDragLeave' | 'onDragOver' | 'onDrop'> {
  anchorRef: RefObject<HTMLElement | null>;
  panelRef: RefObject<HTMLDivElement | null>;
  placement: FloatingPlacement;
  align: FloatingAlign;
  gap?: number;
  /** 열릴 때 패널 안 [data-autofocus] → 첫 요소 → 패널 순으로 포커스를 옮긴다 */
  autoFocus?: boolean;
  /** 포커스가 패널과 앵커 밖으로 나가면 */
  onBlurOutside?: () => void;
  /** Tooltip 처럼 손가락·마우스가 통과해야 하면 false */
  interactive?: boolean;
}

/**
 * Popover · Menu · Tooltip 공용 패널. 최상위 층(popover="manual")에 올라가 부모의 overflow·z-index 에 잘리지 않고,
 * DOM 은 트리거 옆에 남아 모달 다이얼로그 안에서도 막히지 않는다. 앵커 쪽에서 0.96 → 1 로 열린다.
 * 트리거가 문장(<p>) 안이면 그 문단 바로 바깥에 붙인다.
 */
export function FloatingPanel(props: FloatingPanelProps) {
  // 누른 뒤에 열리므로 트리거는 이미 붙어 있다. 서버 · 처음 그림(처음부터 열림)은 트리거를 모르니 지금처럼 트리거 옆에 그린다
  const host = floatingHost(props.anchorRef.current);
  return host ? createPortal(<PlacedPanel {...props} />, host) : <PlacedPanel {...props} />;
}

function PlacedPanel({ anchorRef, panelRef, placement, align, gap, autoFocus, onBlurOutside, interactive = true, className, children, style, ...rest }: FloatingPanelProps) {
  const m = useMotionTokens();
  useLayoutEffect(() => {
    const el = panelRef.current;
    if (el && !el.matches(':popover-open')) el.showPopover();
  }, [panelRef]);
  const pos = useFloating(anchorRef, panelRef, { placement, align, gap });
  const placed = pos !== null;
  // 자리를 잡은 뒤에 옮긴다 — 숨긴(visibility: hidden) 요소에는 포커스가 가지 않는다
  useLayoutEffect(() => {
    const el = panelRef.current;
    if (autoFocus && placed && el && !el.contains(document.activeElement)) (el.querySelector<HTMLElement>('[data-autofocus]') ?? focusables(el)[0] ?? el).focus({ preventScroll: true });
  }, [autoFocus, placed, panelRef]);
  const side = pos?.placement ?? placement;
  const from = side === 'bottom' ? -4 : 4;

  return (
    <motion.div
      {...rest}
      ref={panelRef}
      popover="manual"
      tabIndex={-1}
      onBlur={(e) => {
        const next = e.relatedTarget as Node | null;
        if (next && !e.currentTarget.contains(next) && !anchorRef.current?.contains(next)) onBlurOutside?.();
      }}
      className={cn(
        'fixed inset-auto m-0 overflow-visible border-0 outline-none',
        !interactive && 'pointer-events-none',
        className,
      )}
      style={{ ...style, top: pos?.top ?? 0, left: pos?.left ?? 0, visibility: pos ? undefined : 'hidden', transformOrigin: side === 'bottom' ? 'top center' : 'bottom center' }}
      initial={m.reduced ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: from }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={m.reduced ? { opacity: 0, transition: m.fade } : { opacity: 0, scale: 0.98, transition: { duration: m.duration('fast'), ease: m.ease('exit') } }}
      transition={m.reduced ? m.fade : { ...m.spring('snappy'), opacity: { duration: m.duration('fast'), ease: m.ease('enter') } }}
    >
      {children}
    </motion.div>
  );
}
