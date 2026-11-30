import type { ReactNode } from 'react';
import { cn } from '../lib/cn.ts';
import { Badge, type BadgeTone } from './Badge.tsx';

export type IndicatorPlacement = 'top-end' | 'bottom-end';
export type IndicatorShape = 'round' | 'square';

export interface IndicatorProps {
  /** 감쌀 것 — Avatar · Icon · IconButton */
  children: ReactNode;
  /** 읽어 주는 이름 (예: 읽지 않은 알림 3개 · 접속 중). 숫자 배지면 수를 넣어 쓴다 */
  label: string;
  /** 주면 숫자 배지, 없으면 점 */
  count?: number;
  /** 이보다 크면 「99+」 */
  max?: number;
  /** 0 도 보인다 (기본은 0 이면 숨김) */
  showZero?: boolean;
  /** 배지를 숨긴다 — 배지는 겹쳐 그리므로 감싼 것은 움직이지 않는다 */
  hidden?: boolean;
  tone?: BadgeTone;
  /** top-end(알림 수 · 새 소식) · bottom-end(접속 상태) */
  placement?: IndicatorPlacement;
  /** 감싼 것의 모양 — 둥글면 원 가장자리에, 네모면 모서리에 얹는다 */
  shape?: IndicatorShape;
  className?: string;
}

// 원의 45° 가장자리는 상자 모서리에서 지름의 (1 − 1/√2) / 2 ≈ 14.64% 안쪽이다 — 둥근 것 위 배지가 허공에 뜨지 않게
const place: Record<IndicatorShape, Record<IndicatorPlacement, string>> = {
  round: {
    'top-end': 'top-[14.64%] end-[14.64%] -translate-y-1/2 translate-x-1/2 rtl:-translate-x-1/2',
    'bottom-end': 'bottom-[14.64%] end-[14.64%] translate-y-1/2 translate-x-1/2 rtl:-translate-x-1/2',
  },
  square: {
    'top-end': 'top-0 end-0 -translate-y-1/2 translate-x-1/2 rtl:-translate-x-1/2',
    'bottom-end': 'bottom-0 end-0 translate-y-1/2 translate-x-1/2 rtl:-translate-x-1/2',
  },
};

/**
 * 모서리 배지 — 아바타 · 아이콘 버튼 같은 것의 모서리에 점이나 숫자 배지(Badge)를 얹는다.
 * 배지 둘레에 바탕색 고리를 둘러 감싼 것과 떨어져 보이게 한다. 누를 수 있는 것을 감싸면 그 버튼 이름에도 수를 넣는다.
 */
export function Indicator({ children, label, count, max = 99, showZero = false, hidden = false, tone, placement = 'top-end', shape = 'round', className }: IndicatorProps) {
  const show = !hidden && (count === undefined || count > 0 || showZero);
  return (
    <span className={cn('relative inline-flex shrink-0 align-middle', className)}>
      {children}
      {show && (
        <Badge
          tone={tone}
          count={count}
          max={max}
          dot={count === undefined}
          label={label}
          className={cn('pointer-events-none absolute z-1 ring-2 ring-surface', place[shape][placement])}
        />
      )}
    </span>
  );
}
