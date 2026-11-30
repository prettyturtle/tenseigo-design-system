'use client';
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type RefObject } from 'react';
import { useControllable } from '../lib/useControllable.ts';
import { useHydrated } from '../lib/useHydrated.ts';

/*
 * Popover · Menu · Tooltip 이 함께 쓰는 "앵커 옆에 띄우기" 도우미.
 * 계산은 순수 함수(placeFloating)라 iOS·Android 도 같은 규칙(아래 우선, 모자라면 위로 뒤집기, 화면 가장자리 안으로 당기기)을 그대로 옮긴다.
 */

export type FloatingPlacement = 'top' | 'bottom';
export type FloatingAlign = 'start' | 'center' | 'end';

export interface FloatingInput {
  anchor: { top: number; left: number; width: number; height: number };
  panel: { width: number; height: number };
  viewport: { width: number; height: number };
  placement: FloatingPlacement;
  align: FloatingAlign;
  /** 앵커와 패널 사이 */
  gap: number;
  /** 화면 가장자리와 떨어질 최소 거리 */
  margin: number;
}

export interface FloatingPosition {
  top: number;
  left: number;
  placement: FloatingPlacement;
}

/** 원하는 쪽에 자리가 모자라고 반대쪽이 더 넓으면 뒤집고, 좌우는 화면 안으로 당긴다. */
export function placeFloating({ anchor, panel, viewport, placement, align, gap, margin }: FloatingInput): FloatingPosition {
  const below = viewport.height - (anchor.top + anchor.height) - gap - margin;
  const above = anchor.top - gap - margin;
  let side = placement;
  if (side === 'bottom' && panel.height > below && above > below) side = 'top';
  else if (side === 'top' && panel.height > above && below > above) side = 'bottom';
  const top = side === 'bottom' ? anchor.top + anchor.height + gap : anchor.top - gap - panel.height;
  const raw =
    align === 'start' ? anchor.left : align === 'end' ? anchor.left + anchor.width - panel.width : anchor.left + (anchor.width - panel.width) / 2;
  const left = Math.min(Math.max(raw, margin), Math.max(margin, viewport.width - margin - panel.width));
  return { top: Math.round(top), left: Math.round(left), placement: side };
}

/** 패널을 붙일 곳. <p> 안에는 <div> 를 둘 수 없어 문장 속 트리거면 그 문단의 부모로, 아니면 null(트리거 옆 그대로) */
export function floatingHost(anchor: Element | null): Element | null {
  // ContextMenu 는 누른 자리만 흉내 낸 가상 앵커(closest 없음)를 넘긴다
  return typeof anchor?.closest === 'function' ? (anchor.closest('p')?.parentElement ?? null) : null;
}

/** 패널이 열려 있는 동안 앵커를 따라 자리를 다시 잰다 (스크롤 · 창 크기 · 패널 크기 변화). 처음 칠하기 전에 정해진다. */
export function useFloating(
  anchorRef: RefObject<HTMLElement | null>,
  panelRef: RefObject<HTMLElement | null>,
  { placement, align, gap = 8, margin = 12 }: { placement: FloatingPlacement; align: FloatingAlign; gap?: number; margin?: number },
): FloatingPosition | null {
  const [pos, setPos] = useState<FloatingPosition | null>(null);
  useLayoutEffect(() => {
    const anchor = anchorRef.current;
    const panel = panelRef.current;
    if (!anchor || !panel) return;
    const update = () => {
      const r = anchor.getBoundingClientRect();
      const next = placeFloating({
        anchor: { top: r.top, left: r.left, width: r.width, height: r.height },
        panel: { width: panel.offsetWidth, height: panel.offsetHeight },
        viewport: { width: document.documentElement.clientWidth, height: window.innerHeight },
        placement,
        align,
        gap,
        margin,
      });
      setPos((p) => (p && p.top === next.top && p.left === next.left && p.placement === next.placement ? p : next));
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(panel);
    window.addEventListener('scroll', update, true);
    window.addEventListener('resize', update);
    return () => {
      ro.disconnect();
      window.removeEventListener('scroll', update, true);
      window.removeEventListener('resize', update);
    };
  }, [anchorRef, panelRef, placement, align, gap, margin]);
  return pos;
}

/** 지금 열려 있는 층. modal 은 showModal 로 띄운 <dialog> — 토스트가 그 안으로 옮겨 뜬다 (최상위 층 밖은 inert) */
export interface Layer {
  modal?: HTMLElement;
  /** 이 층이 놓인 자리(모달이면 그 창, 팝오버면 연 요소) — 다른 층 안에 들었는지 가리는 데 쓴다 */
  el?: HTMLElement;
}

/**
 * 열린 순서대로 쌓는 층 목록. 맨 위 층만 Esc 를 받는다.
 * 단 이미 올라온 층이 새 층 안에 들어 있으면 새 층을 그 아래에 끼운다 — 첫 그림에서는 안쪽(자식)의 효과가 먼저 돌아,
 * 처음부터 열린 팝오버가 그 팝오버를 품은 대화상자보다 먼저 올라오기 때문이다.
 */
export function createLayerStack() {
  let layers: readonly Layer[] = [];
  const listeners = new Set<() => void>();
  const set = (next: readonly Layer[]) => {
    layers = next;
    listeners.forEach((l) => l());
  };
  return {
    /** 올리고, 내리는 함수를 돌려준다 */
    push(layer: Layer) {
      const rest = layers.filter((l) => l !== layer);
      const inner = layer.el ? rest.findIndex((l) => l.el && l.el !== layer.el && layer.el!.contains(l.el)) : -1;
      set(inner < 0 ? [...rest, layer] : [...rest.slice(0, inner), layer, ...rest.slice(inner)]);
      return () => set(layers.filter((l) => l !== layer));
    },
    top: (): Layer | undefined => layers.at(-1),
    topModal: (): HTMLElement | undefined => layers.findLast((l) => l.modal)?.modal,
    snapshot: () => layers,
    subscribe(l: () => void) {
      listeners.add(l);
      return () => void listeners.delete(l);
    },
  };
}

export const layers = createLayerStack();

/** 열려 있는 동안 층 목록에 올린다. anchorRef 는 모달이 아닌 층이 놓인 자리(연 요소). 돌려준 함수는 "지금 내가 맨 위인가" */
export function useLayer(open: boolean, modalRef?: RefObject<HTMLElement | null>, anchorRef?: RefObject<HTMLElement | null>) {
  const mine = useRef<Layer | null>(null);
  useLayoutEffect(() => {
    if (!open) return;
    const modal = modalRef?.current ?? undefined;
    const layer: Layer = { modal, el: modal ?? anchorRef?.current ?? undefined };
    mine.current = layer;
    return layers.push(layer);
  }, [open, modalRef, anchorRef]);
  return useCallback(() => mine.current !== null && layers.top() === mine.current, []);
}

/** 잠글 문서 뿌리 — 브라우저에서는 <html> */
export interface ScrollRoot {
  clientWidth: number;
  style: { overflow: string; paddingRight: string };
}

/**
 * 모달이 떠 있는 동안 뒤 화면이 구르지 않게 잠근다. 스크롤 막대가 사라진 폭(viewportWidth − clientWidth)만큼 오른쪽 여백을 채워 화면이 옆으로 밀리지 않는다.
 * 겹쳐 열면 세어 두었다가 마지막 모달이 닫힐 때 처음 모습으로 되돌린다. padding 은 잠그기 전 오른쪽 여백(px).
 */
export function createScrollLock() {
  let count = 0;
  let saved = { overflow: '', paddingRight: '' };
  return (root: ScrollRoot, viewportWidth: number, padding: number): (() => void) => {
    if (count++ === 0) {
      saved = { overflow: root.style.overflow, paddingRight: root.style.paddingRight };
      const bar = viewportWidth - root.clientWidth;
      root.style.overflow = 'hidden';
      if (bar > 0) root.style.paddingRight = `${padding + bar}px`;
    }
    let released = false;
    return () => {
      if (released) return;
      released = true;
      if (--count === 0) Object.assign(root.style, saved);
    };
  };
}

const scrollLock = createScrollLock();
/** 모달을 띄우기 직전에 부른다(스크롤 막대가 아직 있을 때 잰다). 돌려준 함수로 푼다 — 브라우저에서만 */
export const lockScroll = () => {
  const html = document.documentElement;
  return scrollLock(html, window.innerWidth, parseFloat(getComputedStyle(html).paddingRight) || 0);
};

/** 서버 그림과 하이드레이션 첫 그림에서는 false, 그 뒤로는 true — 처음부터 열린 창도 첫 그림은 비워 서버와 맞춘다 (lib/useHydrated 와 같은 것) */
export const useMounted = useHydrated;

/** 닫기용 Esc 인가 — 일본어 입력기 변환 중의 Esc 는 변환 취소라 닫지 않는다 (Safari 는 isComposing 대신 keyCode 229) */
export const isEscapeKey = (e: { key: string; keyCode: number; isComposing: boolean }) => e.key === 'Escape' && !e.isComposing && e.keyCode !== 229;

/** 모달 안으로 옮겨 그린 토스트 영역(Toaster)에 붙는 표시 — 그 안의 누름·Esc 는 모달의 바깥 누름·닫기 요청이 아니다 */
export const TOASTER_ATTR = 'data-toaster';

/**
 * 모달(Dialog · Sheet · Lightbox · CommandPalette) 처리기가 받을 이벤트인가. React 이벤트면 e.nativeEvent 를 넘긴다
 * (React 가 만든 이벤트의 defaultPrevented 는 만들 때 값이라, 안쪽 처리기가 막은 것을 못 본다).
 * - DOM 으로 층 밖: 이 창 안에서 연 다른 창(portal)의 이벤트가 React 트리를 따라 올라온 것
 * - 토스트 영역 안: Toaster 는 맨 위 모달 DOM 안으로 옮겨 그려지므로, 그 누름이 "카드 밖 = 바깥 누름"으로 읽혔다
 * - 먼저 처리됨(defaultPrevented): 토스트의 Esc, 검색칸 비우기 Esc 처럼 안쪽 부품이 이미 쓴 키
 */
export function belongsToLayer(e: { target: EventTarget | null; defaultPrevented: boolean }, root: { contains(node: Node | null): boolean }): boolean {
  const t = e.target as (Node & { closest?: Element['closest'] }) | null;
  if (!t || e.defaultPrevented || !root.contains(t)) return false;
  const el = typeof t.closest === 'function' ? (t as Element) : t.parentElement;
  return !el?.closest(`[${TOASTER_ATTR}]`);
}

/** CSS 시간 값을 ms 로. 빌드가 500ms 를 .5s 로 줄일 수 있어 단위를 본다. 못 읽으면 fallback */
export function parseCssMs(v: string, fallback: number): number {
  const s = v.trim();
  const n = s.endsWith('ms') ? parseFloat(s) : parseFloat(s) * 1000;
  return Number.isFinite(n) ? n : fallback;
}

/** 시간 토큰(CSS 변수)을 ms 로 — 브라우저에서만 부른다 */
export const cssMs = (name: string, fallback = 0) => parseCssMs(getComputedStyle(document.documentElement).getPropertyValue(name), fallback);

/**
 * 열려 있는 동안 층 목록에 올리고, 맨 위 층일 때만 Esc 를 받는다. 돌려준 함수는 "지금 내가 맨 위인가".
 * 캡처 단계에서 먼저 받아 멈춘다 — 대화상자 안의 메뉴라면 Esc 한 번에 메뉴만 닫혀야 한다.
 */
export function useEscapeLayer(open: boolean, anchorRef: RefObject<HTMLElement | null> | undefined, onEscape: () => void) {
  const latest = useRef(onEscape);
  latest.current = onEscape;
  const isTop = useLayer(open, undefined, anchorRef);
  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => {
      // 문서 캡처 리스너는 등록 순서(= 바깥 층 먼저)로 불리므로, 맨 위 층이 아니면 양보한다
      if (!isEscapeKey(e) || e.defaultPrevented || !isTop()) return;
      e.preventDefault();
      e.stopPropagation();
      latest.current();
    };
    document.addEventListener('keydown', key, true);
    return () => document.removeEventListener('keydown', key, true);
  }, [open, isTop]);
  return isTop;
}

export interface DismissOptions {
  /** 바깥으로 치지 않을 곳을 더 (입력 부품의 칸 · 목록 등) */
  refs?: readonly RefObject<HTMLElement | null>[];
  /** Esc 로 닫으면 앵커로 포커스를 돌려준다 (기본 true) */
  returnFocus?: boolean;
}

/**
 * 열려 있는 동안 바깥 누름과 Esc 를 듣는다. 바깥 누름은 포커스를 옮기지 않고, Esc 는 앵커로 포커스를 돌려준다(returnFocus).
 * 앵커 자리로 층에 오른다 — 대화상자 안에서 처음부터 열려도 그 위에 쌓인다.
 */
export function useDismiss(
  open: boolean,
  anchorRef: RefObject<HTMLElement | null> | undefined,
  panelRef: RefObject<HTMLElement | null> | undefined,
  onDismiss: (reason: 'outside' | 'escape') => void,
  { refs = [], returnFocus = true }: DismissOptions = {},
) {
  const latest = useRef({ onDismiss, refs, returnFocus });
  latest.current = { onDismiss, refs, returnFocus };
  useEscapeLayer(open, anchorRef, () => {
    latest.current.onDismiss('escape');
    if (latest.current.returnFocus) anchorRef?.current?.focus({ preventScroll: true });
  });
  useEffect(() => {
    if (!open) return;
    const down = (e: PointerEvent) => {
      const t = e.target as Node;
      if ([anchorRef, panelRef, ...latest.current.refs].some((r) => r?.current?.contains(t))) return;
      latest.current.onDismiss('outside');
    };
    document.addEventListener('pointerdown', down, true);
    return () => document.removeEventListener('pointerdown', down, true);
  }, [open, anchorRef, panelRef]);
}

/** 마우스를 올리고 뗀 뒤 잠깐 기다렸다 여닫는 타이머 하나 (Tooltip · HoverCard). 새로 걸면 앞의 것은 취소되고, 부품이 사라지면 치운다 */
export function useHoverIntent() {
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  return useMemo(
    () => ({
      later(fn: () => void, ms: number) {
        clearTimeout(timer.current);
        timer.current = setTimeout(fn, ms);
      },
      cancel: () => clearTimeout(timer.current),
    }),
    [],
  );
}

/** 제어(open 을 넘김)와 비제어(defaultOpen) 둘 다 받는 열림 상태 */
export function useOpenState(open: boolean | undefined, defaultOpen: boolean, onOpenChange?: (open: boolean) => void) {
  return useControllable(open, defaultOpen, onOpenChange);
}

/**
 * 모달 안에서 Tab 이 밖으로 나가지 않게 다음·이전 요소를 직접 고른다 (끝 ↔ 처음으로 잇는다).
 * 브라우저 기본 이동에 맡기지 않는 까닭: Safari 는 기본 설정에서 Tab 이 버튼을 건너뛰어 창 밖(주소 막대)으로 나간다.
 */
export function trapTab(e: { key: string; shiftKey: boolean; preventDefault: () => void }, root: HTMLElement) {
  if (e.key !== 'Tab') return;
  e.preventDefault();
  const items = focusables(root);
  if (!items.length) return;
  const at = items.indexOf(document.activeElement as HTMLElement);
  const next = at < 0 ? (e.shiftKey ? items.length - 1 : 0) : (at + (e.shiftKey ? -1 : 1) + items.length) % items.length;
  items[next]!.focus();
}

let lastPressed: HTMLElement | null = null;
if (typeof document !== 'undefined') {
  document.addEventListener(
    'pointerdown',
    (e) => {
      lastPressed = e.target instanceof Element ? e.target.closest<HTMLElement>('button, a[href], input, select, textarea, [tabindex]') : null;
    },
    true,
  );
}

/**
 * 모달을 연 요소 — 닫힌 뒤 포커스를 돌려줄 곳. Safari 는 버튼을 눌러도 포커스를 주지 않으므로(activeElement = body)
 * 그때는 마지막으로 누른 요소를 쓴다.
 */
export function openerElement(): HTMLElement | null {
  const a = document.activeElement;
  if (a instanceof HTMLElement && a !== document.body) return a;
  return lastPressed?.isConnected ? lastPressed : null;
}

export function focusables(root: HTMLElement): HTMLElement[] {
  return [
    ...root.querySelectorAll<HTMLElement>('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'),
  ].filter((el) => !el.hasAttribute('disabled') && el.tabIndex >= 0 && el.getClientRects().length > 0 && !el.closest('[inert]'));
}
