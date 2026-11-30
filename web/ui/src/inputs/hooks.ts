'use client';
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type FocusEvent, type RefObject } from 'react';
import { cn } from '../lib/cn.ts';
import { useHydrated } from '../lib/useHydrated.ts';
import { useDismiss as useFloatingDismiss } from '../overlays/floating.ts';

// 제어 · 비제어 상태는 lib 한 곳에 — 이 자리는 옛 가져오기 경로를 위해 남긴다
export { useControllable } from '../lib/useControllable.ts';

/** 입력기(IME) 조합 중인 키 입력인가 — Safari 는 조합을 끝내는 Enter 를 isComposing=false · keyCode 229 로 보낸다 */
export function isComposingKey(e: { nativeEvent: KeyboardEvent; keyCode: number }): boolean {
  return e.nativeEvent.isComposing || e.keyCode === 229;
}

/**
 * 입력기(IME) 조합을 따라간다 — 조합 중 글자(「おt」)로는 거르기·검사를 하지 않으려고. 시작·끝 핸들러를 입력에 달고,
 * onChange 에서 settled(e) 가 true 일 때만 확정된 글자로 본다. 끝(onCompositionEnd)에서 할 일은 부르는 쪽이 이어서 한다
 */
export function useComposition() {
  const composing = useRef(false);
  return {
    settled: (e: { nativeEvent: Event }) => !composing.current && !(e.nativeEvent as InputEvent).isComposing,
    onCompositionStart: () => {
      composing.current = true;
    },
    onCompositionEnd: () => {
      composing.current = false;
    },
  };
}

/**
 * 여러 줄 칸을 내용에 맞춰 rows ~ maxRows 줄 사이로 키운다. 그 뒤로는 칸 안에서 굴린다 (TextField 여러 줄 · ChatComposer).
 * on 이 false 면 손대지 않는다 — 한 줄 칸과 같은 ref 를 쓰는 TextField 용
 */
export function useAutosize(ref: RefObject<HTMLTextAreaElement | HTMLInputElement | null>, value: string, rows: number, maxRows: number, on = true): void {
  useLayoutEffect(() => {
    const el = ref.current;
    if (!on || !el) return;
    const cs = getComputedStyle(el);
    const lh = parseFloat(cs.lineHeight);
    // scrollHeight 는 위아래 여백을 포함하므로 한계에도 여백을 더한다 (border-box)
    const pad = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom);
    el.style.height = '0px';
    const full = el.scrollHeight;
    el.style.height = `${Math.min(maxRows * lh + pad, Math.max(rows * lh + pad, full))}px`;
    el.style.overflowY = full > maxRows * lh + pad + 1 ? 'auto' : 'hidden';
  }, [ref, value, rows, maxRows, on]);
}

/** 겹침의 왼쪽 자리 — 칸 왼쪽에 붙이되, 겹침(칸보다 넓을 수 있다)이 화면 오른쪽 끝에서 margin 안으로 들어오게 당긴다. 아직 못 쟀으면(0) 칸 너비로 본다 */
export function anchoredLeft(anchorLeft: number, anchorWidth: number, panelWidth: number, viewportWidth: number, margin = 8): number {
  return Math.max(margin, Math.min(anchorLeft, viewportWidth - Math.max(anchorWidth, panelWidth, 0) - margin));
}

/**
 * 고르기 목록·달력처럼 칸에 붙어 열리는 겹침의 자리. 미리보기 상자의 overflow 에 잘리지 않도록 body 에 띄우고(fixed),
 * 아래 자리가 모자라면 위로 연다. 네이티브는 Menu · DropdownMenu 가 같은 일을 하므로 계약에는 "칸에 붙여 연다"만 적는다.
 */
export function useAnchoredPosition(anchor: RefObject<HTMLElement | null>, open: boolean, estimate = 280, panel?: RefObject<HTMLElement | null>): { style: CSSProperties; placement: 'below' | 'above' } {
  const [pos, setPos] = useState<{ style: CSSProperties; placement: 'below' | 'above' }>({ style: {}, placement: 'below' });
  const frame = useRef(0);
  const measure = useCallback(() => {
    const el = anchor.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const gap = 8; // space.2
    const below = innerHeight - r.bottom - gap;
    const above = r.top - gap;
    const placement = below < Math.min(estimate, 240) && above > below ? 'above' : 'below';
    // 칸보다 넓은 겹침(달력)은 칸 너비로 가두면 오른쪽으로 나간다 — 겹침 자신의 너비로 가둔다
    const left = anchoredLeft(r.left, r.width, panel?.current?.offsetWidth ?? 0, innerWidth);
    setPos({
      placement,
      style: {
        position: 'fixed',
        left,
        minWidth: r.width,
        maxWidth: innerWidth - 16,
        ...(placement === 'below' ? { top: r.bottom + gap, maxHeight: below - 8 } : { bottom: innerHeight - r.top + gap, maxHeight: above - 8 }),
      },
    });
  }, [anchor, estimate, panel]);

  useLayoutEffect(() => {
    if (open) measure();
  }, [open, measure]);

  useEffect(() => {
    if (!open) return;
    const on = () => {
      cancelAnimationFrame(frame.current);
      frame.current = requestAnimationFrame(measure);
    };
    addEventListener('scroll', on, true);
    addEventListener('resize', on);
    // 처음 열 때는 겹침이 층에 오르기 전(너비 0)에 재므로, 너비가 생기거나 바뀌면 다시 잰다
    const ro = panel?.current && typeof ResizeObserver === 'function' ? new ResizeObserver(measure) : null;
    if (ro && panel?.current) ro.observe(panel.current);
    return () => {
      cancelAnimationFrame(frame.current);
      ro?.disconnect();
      removeEventListener('scroll', on, true);
      removeEventListener('resize', on);
    };
  }, [open, measure, panel]);
  return pos;
}

/** 바깥을 누르거나 Esc 를 누르면 닫는다. 닫는 결정은 부모 상태(onDismiss)로 넘긴다 — 규칙은 overlays/floating.ts useDismiss 하나 (첫 ref 가 층의 자리, Esc 로 포커스를 옮기지 않음) */
export function useDismiss(open: boolean, inside: RefObject<HTMLElement | null>[], onDismiss: (reason: 'outside' | 'escape') => void) {
  useFloatingDismiss(open, inside[0], undefined, onDismiss, { refs: inside.slice(1), returnFocus: false });
}

/**
 * 칸에 붙어 열리는 겹침(Select·Combobox 목록, 달력)을 최상위 층(popover="manual")에 올린다. 요소에 popover="manual" 을 함께 단다.
 * body 로 빼면 모달 대화창·시트(showModal) 아래에 깔리고 눌리지 않아서, DOM 은 칸 옆에 두고 층만 올린다.
 * 열 때마다 층의 맨 위로 다시 올리고(먼저 띄운 뒤 열린 대화창 위로), 닫을 때는 층에 남겨 사라짐 전환만 한다.
 */
export function useTopLayer(ref: RefObject<HTMLElement | null>, open: boolean, ready = true): void {
  useLayoutEffect(() => {
    const el = ref.current;
    if (!open || !ready || !el?.isConnected || typeof el.showPopover !== 'function') return;
    if (el.matches(':popover-open')) el.hidePopover();
    el.showPopover();
  }, [ref, open, ready]);
}


/**
 * 칸에 붙어 열리는 겹침의 겉 — 자리(fixed) · 바탕 · 그림자 · 여닫는 전환 (DatePicker · TimePicker · Cascader · 고르기 목록).
 * 모서리 · 안쪽 여백 · 넘침은 부품마다 달라 부르는 쪽이 더한다
 */
export function anchoredPanelClass(open: boolean, placement: 'below' | 'above'): string {
  return cn(
    // w-max: 폭을 내용으로 정하고(칸 폭 ~ 화면 − 16 사이) 왼쪽 자리와 떼어 둔다 — 남은 폭에 맞춰 줄어들면 잴 때마다 왼쪽이 8 씩 밀렸다
    'fixed inset-auto m-0 w-max border-0 bg-surface-raised text-text shadow-3 inset-ring inset-ring-border',
    // 열 때는 바로 보이게(포커스를 받을 수 있게, 층에 막 올라온 첫 그림은 starting 에서 출발), 닫을 때만 사라짐이 끝난 뒤 숨긴다
    'duration-fast reduced:translate-y-0',
    open
      ? cn('visible translate-y-0 opacity-100 transition-[opacity,translate] ease-enter starting:opacity-0', placement === 'below' ? 'starting:-translate-y-1' : 'starting:translate-y-1')
      : cn('invisible opacity-0 transition-[opacity,translate,visibility] ease-exit', placement === 'below' ? '-translate-y-1' : 'translate-y-1'),
  );
}

/**
 * 입력칸 모양 버튼(FieldTrigger) + 칸에 붙은 대화상자 겹침의 공통 뼈대 — 층 올리기 · 자리 재기 · 바깥 누름/Esc · Tab 으로 나가면 닫기.
 * panelProps 를 겹침 요소에 펼치고, mounted 일 때만 겹침을 그린다(서버 그림에는 없다)
 */
export function useFieldPopover(open: boolean, setOpen: (open: boolean) => void, estimate: number) {
  const mounted = useHydrated();
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  // 층에 먼저 올린다(레이아웃 효과는 적힌 순서로 돈다) — 그래야 첫 측정이 겹침 너비를 보고 320 폭에서 한 프레임도 화면 밖에 그리지 않는다
  useTopLayer(panel, open, mounted);
  const { style, placement } = useAnchoredPosition(trigger, open, estimate, panel);
  const close = (refocus = true) => {
    setOpen(false);
    if (refocus) trigger.current?.focus({ preventScroll: true });
  };
  useDismiss(open, [trigger, panel], (reason) => close(reason === 'escape'));
  const panelProps = {
    ref: panel,
    popover: 'manual' as const,
    style,
    // Tab 으로 겹침 밖으로 나가면 닫는다 (모달이 아니라 칸에 붙은 겹침)
    onBlur: (e: FocusEvent<HTMLElement>) => {
      const to = e.relatedTarget as Node | null;
      if (open && to && !panel.current?.contains(to) && !trigger.current?.contains(to)) close(false);
    },
  };
  return { mounted, trigger, panel, placement, close, panelProps };
}
