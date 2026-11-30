'use client';
import { AnimatePresence } from 'motion/react';
import { useId, useRef, type FocusEvent, type MouseEvent, type PointerEvent, type ReactNode, type RefObject } from 'react';
import { cssMs as ms, useEscapeLayer, useHoverIntent, useOpenState, type FloatingAlign, type FloatingPlacement } from './floating.ts';
import { FloatingPanel } from './Popover.tsx';

/** 손을 뗀 뒤 터치 툴팁이 머무는 시간 (ms) */
const TOUCH_LINGER = 1500;

export interface TooltipTriggerProps {
  ref: RefObject<HTMLButtonElement | null>;
  'aria-describedby': string | undefined;
  onPointerEnter: (e: PointerEvent<HTMLButtonElement>) => void;
  onPointerLeave: (e: PointerEvent<HTMLButtonElement>) => void;
  onPointerDown: (e: PointerEvent<HTMLButtonElement>) => void;
  onPointerUp: (e: PointerEvent<HTMLButtonElement>) => void;
  onPointerCancel: (e: PointerEvent<HTMLButtonElement>) => void;
  onClickCapture: (e: MouseEvent<HTMLButtonElement>) => void;
  onFocus: (e: FocusEvent<HTMLButtonElement>) => void;
  onBlur: (e: FocusEvent<HTMLButtonElement>) => void;
}

export interface TooltipProps {
  /** 짧은 글 한 줄 — 같은 뜻이 이미 트리거의 읽어 주는 이름(label)에 있어야 한다 */
  content: string;
  trigger: (props: TooltipTriggerProps) => ReactNode;
  /**
   * label (기본): 툴팁은 트리거 이름을 눈으로 보여 줄 뿐이다 (아이콘 버튼).
   * description: 이름 말고 덧붙이는 설명 — 화면 읽기 프로그램에 설명으로 이어 준다.
   */
  kind?: 'label' | 'description';
  placement?: FloatingPlacement;
  align?: FloatingAlign;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

/**
 * 짧은 이름표. 마우스를 올리거나(0.5초) 키보드 포커스로, 터치에서는 길게 눌러 나타난다.
 * 툴팁만이 정보를 얻는 유일한 길이 되면 안 된다 — 터치 기기에는 마우스 올림이 없다. 같은 뜻을 label·화면 글자로도 준다.
 * 길게 눌러 툴팁을 띄운 경우 그 누름은 버튼을 누른 것으로 치지 않는다.
 */
export function Tooltip({ content, trigger, kind = 'label', placement = 'top', align = 'center', open: openProp, defaultOpen = false, onOpenChange }: TooltipProps) {
  const [open, setOpen] = useOpenState(openProp, defaultOpen, onOpenChange);
  const anchorRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const id = useId();
  const { later, cancel } = useHoverIntent();
  const longPressed = useRef(false);
  // 마우스로만 띄웠어도 Esc 로 닫힌다 (WCAG 1.4.13). 캡처에서 멈춰 다이얼로그까지 닫히지 않게 한다. 위에 다른 층이 떠 있으면 그 층 차례
  useEscapeLayer(open, anchorRef, () => setOpen(false));

  return (
    <>
      {trigger({
        ref: anchorRef,
        'aria-describedby': kind === 'description' ? id : undefined,
        onPointerEnter: (e) => {
          if (e.pointerType === 'mouse') later(() => setOpen(true), ms('--tooltip-delay'));
        },
        onPointerLeave: (e) => {
          if (e.pointerType === 'mouse') later(() => setOpen(false), 100);
        },
        onPointerDown: (e) => {
          longPressed.current = false;
          if (e.pointerType === 'mouse') {
            cancel();
            setOpen(false);
            return;
          }
          later(() => {
            longPressed.current = true;
            setOpen(true);
          }, ms('--tooltip-long-press'));
        },
        onPointerUp: (e) => {
          if (e.pointerType === 'mouse') return;
          if (longPressed.current) later(() => setOpen(false), TOUCH_LINGER);
          else cancel();
        },
        onPointerCancel: () => cancel(),
        onClickCapture: (e) => {
          if (!longPressed.current) return;
          longPressed.current = false;
          e.preventDefault();
          e.stopPropagation();
        },
        onFocus: (e) => {
          if (e.currentTarget.matches(':focus-visible')) setOpen(true);
        },
        onBlur: () => {
          cancel();
          setOpen(false);
        },
      })}
      {kind === 'description' && (
        <span id={id} hidden>
          {content}
        </span>
      )}
      <AnimatePresence>
        {open && (
          <FloatingPanel
            key="tip"
            role="tooltip"
            aria-hidden
            anchorRef={anchorRef}
            panelRef={panelRef}
            placement={placement}
            align={align}
            gap={6}
            onPointerEnter={() => cancel()}
            onPointerLeave={() => later(() => setOpen(false), 100)}
            className="w-max max-w-[min(var(--tooltip-max-width),calc(100vw-var(--space-6)))] rounded-sm bg-primary px-3 py-1 text-caption font-medium text-on-primary shadow-2"
          >
            {content}
          </FloatingPanel>
        )}
      </AnimatePresence>
    </>
  );
}
