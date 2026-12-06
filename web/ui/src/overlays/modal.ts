'use client';
import { useLayoutEffect, useState, type KeyboardEvent, type MouseEvent, type PointerEvent, type RefObject, type SyntheticEvent } from 'react';
import { belongsToLayer, isEscapeKey, lockScroll, openerElement, trapTab, useLayer, useMounted } from './floating.ts';

/*
 * 화면을 막는 창(Dialog · Sheet · Lightbox · CommandPalette)의 같은 뼈대.
 * 열림 상태와 닫힘 움직임(usePresence), 띄우기 · 거두기(useModalDialog), 창에 다는 키 · 누름 처리기(modalHandlers).
 */

/**
 * 제어(open)·비제어(defaultOpen) 열림과 "아직 그려 둠" — 닫혀도 닫힘 움직임이 끝날 때(exited)까지 남는다.
 * 서버와 하이드레이션 첫 그림에서는 shown 이 늘 false 다 (처음부터 열린 창도) — 문서 아래로 옮겨 그리는 것은 화면이 뜬 뒤에.
 * 비제어면 닫기 요청이 오면 스스로 닫힌다.
 */
export function usePresence<R>(openProp: boolean | undefined, defaultOpen: boolean, onRequestClose?: (reason: R) => void, onClosed?: () => void) {
  const [inner, setInner] = useState(defaultOpen);
  const open = openProp ?? inner;
  const [present, setPresent] = useState(open);
  if (open && !present) setPresent(true);
  const mounted = useMounted();
  return {
    open,
    shown: present && mounted,
    requestClose: (reason: R) => {
      if (openProp === undefined) setInner(false);
      onRequestClose?.(reason);
    },
    exited: () => {
      setPresent(false);
      onClosed?.();
    },
  };
}

export interface ModalDialogOptions {
  /** 처음 포커스를 줄 곳 */
  initialFocus: (root: HTMLElement) => HTMLElement;
  /** false 면 칸 안에 담긴 창(Sheet contained) — 띄우지도 뒤를 잠그지도 않고 층에만 오른다 */
  modal?: boolean;
  /**
   * true 를 돌려주면 그 요소는 포커스 선 대상(:focus-visible)이 되지 않게 포커스한다 — 포커스 선이 없는 바탕(시트 면).
   * WebKit 은 showModal 이 스스로 준 포커스(창 안 첫 포커스 자리)를 :focus-visible 로 그리고, 스크립트로 옮긴 곳에도 그 표시를 이어 붙인다
   */
  quietFocus?: (target: HTMLElement) => boolean;
}

/**
 * 창이 그려질 때 한 번: 연 요소를 기억하고, 뒤 화면을 잠그고, 최상위 층에 띄운 뒤(showModal) initialFocus 로 포커스.
 * 사라질 때 그 반대 — 포커스가 길을 잃었거나(body) 아직 창 안이면 연 요소로 돌려준다 (그새 다른 곳으로 옮겨 갔으면 두고).
 * 열려 있는 동안 층 목록에 올린다 — 모달이면 맨 위 모달이 되어 토스트가 이 안으로 옮겨 와 눌린다.
 */
export function useModalDialog(rootRef: RefObject<HTMLElement | null>, open: boolean, { initialFocus, modal = true, quietFocus }: ModalDialogOptions) {
  useLayoutEffect(() => {
    const root = rootRef.current!;
    // Safari 는 버튼을 눌러도 포커스를 주지 않는다 — 그때는 마지막으로 누른 요소(openerElement)
    const opener = openerElement();
    // 스크롤 막대가 아직 있을 때 잰다 — showModal 앞에서
    const unlock = modal ? lockScroll() : undefined;
    if (modal && root instanceof HTMLDialogElement && !root.open) root.showModal();
    const target = initialFocus(root);
    const quiet = quietFocus?.(target) ?? false;
    // showModal 이 이미 그 요소(창 안 첫 포커스 자리)에 포커스를 줬으면 다시 줘도 표시가 바뀌지 않으므로 한 번 놓는다
    // 이 놓기는 blur · focus 한 쌍(relatedTarget 없음)을 더 내보내고, portal 을 거쳐 조상의 onBlur · onFocus 까지 올라간다
    if (quiet && document.activeElement === target) target.blur();
    target.focus({ preventScroll: true, ...(quiet && { focusVisible: false }) });
    return () => {
      if (root instanceof HTMLDialogElement && root.open) root.close();
      unlock?.();
      const now = document.activeElement;
      if (opener?.isConnected && (!now || now === document.body || root.contains(now))) opener.focus({ preventScroll: true });
    };
    // 열릴 때 한 번만 — 그 뒤의 속성 변화로 포커스를 다시 옮기지 않는다
  }, []);
  useLayer(open, modal ? rootRef : undefined);
}

export interface ModalHandlerOptions {
  /** 열려 있는가 — 닫히는 움직임 동안(false)에는 닫기 요청을 다시 보내지 않는다 */
  open: boolean;
  /** Esc · 뒤로 가기 */
  onEscape: () => void;
  /** 바깥(막)을 누름. 주지 않으면 누름 처리기를 달지 않는다 */
  onOutside?: () => void;
  /** 이 안이 아니면 바깥. 창 자신을 넘기면 창 자신(::backdrop)을 누른 것만 바깥 */
  panelRef?: RefObject<HTMLElement | null>;
  /** Esc · Tab 말고 이 창이 받는 키 (Lightbox ←→) — 이 창 것인 키만 온다 */
  onKey?: (e: KeyboardEvent<HTMLElement>) => void;
  /** Tab 을 창 안에서 돌린다 (기본 true) */
  trap?: boolean;
  /** Esc 를 받으면 더 올려 보내지 않는다 */
  stopEscape?: boolean;
}

/** 바깥에서 누르기 시작했는가 — 안에서 눌러 바깥으로 끌어 뗀 것(글 고르기)은 바깥 누름이 아니다 */
const pressedOutside = new WeakMap<EventTarget, boolean>();

/**
 * 창 요소에 펼쳐 다는 처리기. 맨 앞에서 이 창 것이 아닌 이벤트를 거른다(belongsToLayer) — 이 창 안에서 연 다른 창(portal)의 이벤트,
 * 이 창 안으로 옮겨 온 토스트의 누름·Esc, 안쪽 부품이 이미 쓴 키.
 */
export function modalHandlers({ open, onEscape, onOutside, panelRef, onKey, trap = true, stopEscape = false }: ModalHandlerOptions) {
  const inPanel = (root: EventTarget, t: EventTarget | null) => t !== root && !!panelRef?.current?.contains(t as Node);
  const mine = (e: SyntheticEvent<HTMLElement>) => belongsToLayer(e.nativeEvent, e.currentTarget);
  return {
    onCancel: (e: SyntheticEvent<HTMLElement>) => {
      if (!mine(e)) return;
      e.preventDefault();
      if (open) onEscape();
    },
    onKeyDown: (e: KeyboardEvent<HTMLElement>) => {
      if (!e.currentTarget.contains(e.target as Node)) return;
      if (e.key === 'Escape') {
        // 입력기 변환 취소는 입력기 몫
        if (!isEscapeKey(e.nativeEvent) || !mine(e)) return;
        e.preventDefault();
        if (stopEscape) e.stopPropagation();
        if (open) onEscape();
        return;
      }
      if (onKey && mine(e)) onKey(e);
      if (trap) trapTab(e, e.currentTarget);
    },
    ...(onOutside && {
      onPointerDown: (e: PointerEvent<HTMLElement>) => {
        pressedOutside.set(e.currentTarget, mine(e) && !inPanel(e.currentTarget, e.target));
      },
      // 바깥(막)을 눌러도 포커스가 창 안에 남게 한다
      onMouseDown: (e: MouseEvent<HTMLElement>) => {
        if (mine(e) && !inPanel(e.currentTarget, e.target)) e.preventDefault();
      },
      onClick: (e: MouseEvent<HTMLElement>) => {
        if (!mine(e) || !open || !pressedOutside.get(e.currentTarget) || inPanel(e.currentTarget, e.target)) return;
        onOutside();
      },
    }),
  };
}
