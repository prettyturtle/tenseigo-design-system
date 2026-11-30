import type { HTMLAttributes } from 'react';
import { cn } from '../lib/cn.ts';

export type SegmentTone = 'success' | 'accent' | 'warning' | 'danger' | 'neutral';

export interface Segment {
  label: string;
  value: number;
  tone: SegmentTone;
}

export interface SegmentBarProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** 왼쪽부터 쌓을 조각들 (예: 배포됨 · 배포 대기 · 검수·음성 · 초안·다듬기) */
  segments: Segment[];
  /** 막대 전체가 뜻하는 수. 없으면 조각의 합 — 합보다 크면 남는 자리는 바탕으로 비워 둔다 */
  total?: number;
  /** 읽어 주는 이름 (예: 중학교 1학년 1학기 진행) — 조각 이름과 값은 뒤에 붙여 읽는다 */
  label: string;
  /** 막대 아래가 아니라 오른쪽에 둘 범례를 함께 그린다 */
  legend?: boolean;
}

const fill: Record<SegmentTone, string> = {
  success: 'bg-success',
  accent: 'bg-accent-strong',
  warning: 'bg-warning',
  danger: 'bg-danger',
  neutral: 'bg-border-strong',
};

/**
 * 상태별로 쌓은 진행 막대 — 한 덩어리가 어느 단계에 얼마나 있는지(학기의 장면이 배포됨·대기·검수 중·초안 몇 개인지).
 * 높이 6, 조각 사이 1 틈. 색만으로 읽지 않도록 이름과 값을 읽어 주고, legend 로 범례를 붙인다.
 */
export function SegmentBar({ segments, total, label, legend = false, className, ...rest }: SegmentBarProps) {
  const sum = segments.reduce((a, s) => a + Math.max(0, s.value), 0);
  const whole = Math.max(total ?? sum, sum, 1);
  const spoken = `${label}: ${segments.map((s) => `${s.label} ${s.value}`).join(', ')}${total !== undefined ? ` / ${total}` : ''}`;
  return (
    <div {...rest} className={cn('flex min-w-0 items-center gap-3', className)}>
      <span role="img" aria-label={spoken} className="flex h-1.5 min-w-0 flex-1 gap-px overflow-hidden rounded-full bg-surface-2">
        {segments.map((s) => (s.value > 0 ? <i key={s.label} className={cn('block h-full', fill[s.tone])} style={{ width: `${(s.value / whole) * 100}%` }} /> : null))}
      </span>
      {legend && (
        <span aria-hidden className="flex shrink-0 flex-wrap items-center gap-3 text-caption text-text-subtle">
          {segments.map((s) => (
            <span key={s.label} className="inline-flex items-center gap-1">
              <i className={cn('size-2 rounded-sm', fill[s.tone])} />
              {s.label}
            </span>
          ))}
        </span>
      )}
    </div>
  );
}
