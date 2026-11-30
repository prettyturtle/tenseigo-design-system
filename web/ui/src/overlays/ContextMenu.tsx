'use client';
import { AnimatePresence } from 'motion/react';
import { useCallback, useEffect, useId, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type MouseEvent, type PointerEvent, type ReactNode, type RefObject } from 'react';
import { haptic } from '../lib/haptics.ts';
import { cssMs, useDismiss, useOpenState } from './floating.ts';
import { MenuPanel, type MenuEntry } from './Menu.tsx';

/** 대상 요소에 그대로 펼쳐 넣는 속성 (`{(p) => <div {...p} tabIndex={0}>…</div>}`) */
export interface ContextMenuTargetProps {
  ref: (el: HTMLElement | null) => void;
  onContextMenu: (e: MouseEvent<HTMLElement>) => void;
  onKeyDown: (e: KeyboardEvent<HTMLElement>) => void;
  onPointerDown: (e: PointerEvent<HTMLElement>) => void;
  onPointerUp: (e: PointerEvent<HTMLElement>) => void;
  onPointerCancel: (e: PointerEvent<HTMLElement>) => void;
  onMouseDown: (e: MouseEvent<HTMLElement>) => void;
  onClickCapture: (e: MouseEvent<HTMLElement>) => void;
  'aria-keyshortcuts': 'Shift+F10';
  /** iOS 가 길게 누를 때 띄우는 시스템 메뉴(링크·그림 미리보기)를 끈다 */
  style: CSSProperties;
}

export interface ContextMenuProps {
  /** 메뉴를 붙일 대상. 받은 속성을 펼쳐 넣는다 — 키보드로도 열 수 있게 포커스를 받는 요소여야 한다 */
  children: (props: ContextMenuTargetProps) => ReactNode;
  items: MenuEntry[];
  onSelect: (value: string) => void;
  /** 읽어 주는 이름 (예: 대사 메뉴) */
  label: string;
  selectedValue?: string;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** true 면 오른쪽 클릭·길게 누르기·키를 가로채지 않는다 (브라우저 기본 메뉴가 뜬다) */
  disabled?: boolean;
}

/** 메뉴를 여는 키 — Shift+F10 또는 메뉴 키 (Windows·리눅스 키보드의 ContextMenu) */
export const isContextMenuKey = (e: { key: string; shiftKey: boolean }) => e.key === 'ContextMenu' || (e.key === 'F10' && e.shiftKey);

type Rect = { top: number; left: number; width: number; height: number };

/**
 * 오른쪽 클릭·길게 누르기(터치)·Shift+F10 으로 그 자리에 여는 Menu. 항목·키보드·층은 Menu 와 같다.
 * 지름길일 뿐이다 — 같은 행동을 늘 보이는 버튼(Menu)으로도 할 수 있어야 한다 (길게 누르기는 알아채기 어렵다).
 */
export function ContextMenu({ children, items, onSelect, label, selectedValue, open: openProp, defaultOpen = false, onOpenChange, disabled }: ContextMenuProps) {
  const [open, setOpen] = useOpenState(openProp, defaultOpen, onOpenChange);
  const targetRef = useRef<HTMLElement | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const point = useRef<Rect>({ top: 0, left: 0, width: 0, height: 0 });
  // 메뉴 자리의 기준은 요소가 아니라 누른 점 — 자리 계산(useFloating)은 getBoundingClientRect 만 읽는다
  // hako-debt: 누른 점은 화면 좌표라 열린 채 화면을 굴리면 메뉴가 제자리에 남는다, 대상과 떨어져 보인다는 말이 나오면 굴릴 때 닫거나 대상 기준 좌표로 바꾼다
  const anchorRef = useMemo(() => ({ current: { getBoundingClientRect: () => point.current, contains: () => false } }) as unknown as RefObject<HTMLElement | null>, []);
  const [session, setSession] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const longPressed = useRef(false);
  const keyAt = useRef(-Infinity);
  const id = useId();
  const close = useCallback(() => setOpen(false), [setOpen]);
  // 대상은 "안"으로 친다 — Esc 로 닫으면 포커스가 대상으로 돌아간다
  useDismiss(open, targetRef, panelRef, close);
  useEffect(() => () => clearTimeout(timer.current), []);
  // 키로 연 뒤 이어 오는 contextmenu 는 포커스가 옮겨 간 메뉴 항목에서 난다 — 메뉴 위에서는 브라우저 메뉴를 띄우지 않는다
  useEffect(() => {
    if (!open) return;
    const block = (e: Event) => panelRef.current?.contains(e.target as Node) && e.preventDefault();
    document.addEventListener('contextmenu', block, true);
    return () => document.removeEventListener('contextmenu', block, true);
  }, [open]);

  const openAt = (r: Rect) => {
    point.current = r;
    // 이미 열려 있으면 새 자리에서 다시 연다
    setSession((n) => n + 1);
    setOpen(true);
  };
  const cancelPress = () => clearTimeout(timer.current);

  const choose = (value: string) => {
    onSelect(value);
    close();
    targetRef.current?.focus({ preventScroll: true });
  };

  return (
    <>
      {children({
        ref: (el) => {
          targetRef.current = el;
        },
        onContextMenu: (e) => {
          if (disabled) return;
          e.preventDefault();
          cancelPress();
          // 키로 이미 열었거나, 길게 눌러 이미 열었으면(안드로이드는 길게 누름에도 contextmenu 를 보낸다) 다시 열지 않는다
          if (e.timeStamp - keyAt.current < 1000 || longPressed.current) return;
          openAt({ top: e.clientY, left: e.clientX, width: 0, height: 0 });
        },
        onKeyDown: (e) => {
          if (disabled || !isContextMenuKey(e)) return;
          e.preventDefault();
          keyAt.current = e.timeStamp;
          const r = e.currentTarget.getBoundingClientRect();
          openAt({ top: r.top, left: r.left, width: r.width, height: r.height });
        },
        onPointerDown: (e) => {
          if (disabled) return;
          // 열린 채 대상을 다시 누르면 닫는다 (오른쪽 버튼은 새 자리에서 다시 연다)
          if (open && e.button !== 2) close();
          longPressed.current = false;
          if (e.pointerType === 'mouse') return;
          const at = { top: e.clientY, left: e.clientX, width: 0, height: 0 };
          cancelPress();
          // 손가락이 움직여 화면이 구르면 브라우저가 pointercancel 을 보내 취소된다
          timer.current = setTimeout(() => {
            longPressed.current = true;
            haptic('selection');
            openAt(at);
          }, cssMs('--tooltip-long-press', 500));
        },
        onPointerUp: cancelPress,
        onPointerCancel: cancelPress,
        // 길게 누른 손을 떼면 브라우저가 흉내 낸 mousedown 이 대상으로 포커스를 옮겨 막 연 메뉴가 닫힌다 — 그것만 막는다
        onMouseDown: (e) => {
          if (longPressed.current) e.preventDefault();
        },
        onClickCapture: (e) => {
          // 길게 눌러 연 경우 손을 뗀 누름은 대상을 누른 것으로 치지 않는다
          if (!longPressed.current) return;
          longPressed.current = false;
          e.preventDefault();
          e.stopPropagation();
        },
        'aria-keyshortcuts': 'Shift+F10',
        style: { WebkitTouchCallout: 'none' },
      })}
      <AnimatePresence>
        {open && (
          <MenuPanel
            key={session}
            id={id}
            label={label}
            items={items}
            selectedValue={selectedValue}
            anchorRef={anchorRef}
            panelRef={panelRef}
            placement="bottom"
            align="start"
            gap={0}
            onChoose={choose}
            onClose={close}
          />
        )}
      </AnimatePresence>
    </>
  );
}
