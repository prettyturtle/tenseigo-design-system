'use client';
import { useLayoutEffect, useRef, type ReactNode } from 'react';

export interface ChartTooltipProps {
  /** 가리키는 지점 (그래프 칸 기준 px) */
  x: number;
  y: number;
  /** 그래프 칸 너비 — 말풍선이 칸 밖으로 나가지 않게 안으로 민다 */
  width: number;
  /** 화면 아래로 넘칠 때 올려 놓을 자리 — 말풍선 아래 끝이 닿을 y (그래프 칸 기준 px). 주지 않으면 뒤집지 않는다 */
  above?: number;
  title: string;
  children: ReactNode;
}

const HALF = 80;

export interface ChartTooltipPlace {
  /** 그래프 칸 왼쪽 위 (화면 기준) */
  box: { top: number; left: number };
  x: number;
  y: number;
  width: number;
  above?: number;
  /** 말풍선 높이 */
  height: number;
  viewportHeight: number;
}

/** 말풍선 자리 (화면 기준). 좌우는 그래프 칸 안으로 당기고, 화면 아래로 넘치는데 위가 더 넓으면 above 로 올린다 */
export function placeChartTooltip({ box, x, y, width, above, height, viewportHeight }: ChartTooltipPlace): { top: number; left: number } {
  const left = box.left + Math.min(Math.max(x, HALF), Math.max(HALF, width - HALF)) - HALF;
  const below = viewportHeight - (box.top + y);
  const flip = above !== undefined && height > below && box.top + above > below;
  return { top: flip ? box.top + above - height : box.top + y, left };
}

/**
 * 그래프 위 값 말풍선. 최상위 층(popover="manual")에 올라가 카드처럼 overflow 를 가린 조상에 잘리지 않고 레이아웃도 건드리지 않는다.
 * 자리는 전처럼 그래프 칸(가장 가까운 relative 조상) 기준 — 그 왼쪽 위에 둔 빈 점을 재서 화면 좌표로 옮긴다
 */
export function ChartTooltip({ x, y, width, above, title, children }: ChartTooltipProps) {
  const origin = useRef<HTMLSpanElement>(null);
  const tip = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const o = origin.current;
    const el = tip.current;
    if (!o || !el) return;
    if (!el.matches(':popover-open')) el.showPopover();
    const update = () => {
      const b = o.getBoundingClientRect();
      const p = placeChartTooltip({ box: { top: b.top, left: b.left }, x, y, width, above, height: el.offsetHeight, viewportHeight: window.innerHeight });
      el.style.top = `${p.top}px`;
      el.style.left = `${p.left}px`;
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    window.addEventListener('scroll', update, true);
    window.addEventListener('resize', update);
    return () => {
      ro.disconnect();
      window.removeEventListener('scroll', update, true);
      window.removeEventListener('resize', update);
    };
  }, [x, y, width, above]);
  return (
    <>
      <span ref={origin} aria-hidden className="pointer-events-none absolute top-0 left-0" />
      <div
        ref={tip}
        aria-hidden
        popover="manual"
        className="pointer-events-none fixed inset-auto m-0 w-40 overflow-visible rounded-sm border-0 bg-surface-raised px-2.5 py-2 text-caption text-text shadow-2 ring-1 ring-border"
      >
        <span className="mb-1 block font-semibold">{title}</span>
        <span className="flex flex-col gap-0.5">{children}</span>
      </div>
    </>
  );
}
