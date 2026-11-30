/* 포커스 옮기기 — 건너뛰기 링크 · 맨 위로 · 목차 · 오류 모음이 대상으로 포커스를 넘길 때. */

export interface FocusableTarget {
  tabIndex: number;
  hasAttribute(name: string): boolean;
  setAttribute(name: string, value: string): void;
  focus(options?: FocusOptions): void;
}

export interface ScrollableTarget {
  scrollIntoView(options?: ScrollIntoViewOptions): void;
}

export interface FocusTargetOptions {
  /** 포커스할 때 브라우저가 굴리지 않게 (scrollIntoView 를 주면 늘 true) */
  preventScroll?: boolean;
  /** 맨 위가 보이게 굴린다 — true 면 대상, 요소를 주면 그 요소(예: 칸의 라벨) */
  scrollIntoView?: boolean | ScrollableTarget;
  /** 동작 줄이기 — 부드럽게 굴리지 않고 바로 */
  reduced?: boolean;
}

/**
 * 대상으로 포커스를 옮긴다. <main> · 묶음처럼 원래 포커스를 못 받는 요소는 tabindex=-1 을 달아 (탭 순서에는 넣지 않고) 받게 한다.
 * 기본은 굴리기를 브라우저에 맡긴다 (focus() 그대로)
 */
export function focusTarget(el: FocusableTarget & Partial<ScrollableTarget>, { preventScroll = false, scrollIntoView, reduced = false }: FocusTargetOptions = {}) {
  if (el.tabIndex < 0 && !el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
  const scrollTo = scrollIntoView === true ? el : scrollIntoView || null;
  if (scrollTo || preventScroll) el.focus({ preventScroll: true });
  else el.focus();
  scrollTo?.scrollIntoView?.({ block: 'start', behavior: reduced ? 'auto' : 'smooth' });
}
