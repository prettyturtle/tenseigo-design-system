import type { ReactNode } from 'react';

export interface ChartTooltipProps {
  /** 가리키는 지점 (그래프 칸 기준 px) */
  x: number;
  y: number;
  /** 그래프 칸 너비 — 말풍선이 칸 밖으로 나가지 않게 안으로 민다 */
  width: number;
  title: string;
  children: ReactNode;
}

/** 그래프 위 값 말풍선. transform 으로만 옮겨 레이아웃을 건드리지 않는다 — 아래에 이어 놓은 그래프(z 없는 relative 칸)에 덮이지 않게 z 를 둔다 */
export function ChartTooltip({ x, y, width, title, children }: ChartTooltipProps) {
  const half = 80;
  const left = Math.min(Math.max(x, half), Math.max(half, width - half));
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute top-0 left-0 z-10 w-40 rounded-sm bg-surface-raised px-2.5 py-2 text-caption text-text shadow-2 ring-1 ring-border"
      style={{ transform: `translate(${left - half}px, ${y}px)` }}
    >
      <span className="mb-1 block font-semibold">{title}</span>
      <span className="flex flex-col gap-0.5">{children}</span>
    </div>
  );
}
