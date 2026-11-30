import type { ReactNode } from 'react';
import { Icon, type LucideIcon } from '../icons/Icon.tsx';
import { cn } from '../lib/cn.ts';

/** 점 색 — 옅은 바탕 위 같은 계열 글자 (대비 검사를 거친 짝) */
export type TimelineTone = 'neutral' | 'accent' | 'success' | 'warning' | 'danger';

const tones: Record<TimelineTone, string> = {
  neutral: 'bg-surface-2 text-text-muted',
  accent: 'bg-accent-soft text-accent-strong',
  success: 'bg-success-soft text-success',
  warning: 'bg-warning-soft text-warning',
  danger: 'bg-danger-soft text-danger',
};

export interface TimelineItem {
  id: string;
  /** 왼쪽 시각 칸 글자 (예: 14:05). 어느 항목에도 없으면 시각 칸을 두지 않는다 */
  time?: ReactNode;
  /** 시각 칸을 <time dateTime> 으로 — ISO 날짜·시각 */
  dateTime?: string;
  /** 시각 칸에 마우스를 올리면 보일 전체 날짜 · 시각 */
  timeTitle?: string;
  /** 점 안 아이콘. 없으면 작은 점 */
  icon?: LucideIcon;
  /** 아이콘의 뜻을 읽어 줄 이름 (예: 배포). 장식이면 비운다 */
  iconLabel?: string;
  tone?: TimelineTone;
  /** 첫 줄 (본문 글자) */
  title: ReactNode;
  /** 둘째 줄 (작은 글자) */
  description?: ReactNode;
}

export interface TimelineProps {
  items: TimelineItem[];
  /** 목록의 읽어 주는 이름 */
  label?: string;
  className?: string;
}

// 칸 크기는 활동 기록(AuditLog)에 있던 값 그대로 — 간격 눈금의 반 칸(2.5 · 3.5 · 7)이라 spacing 배수로 적는다
const COLS = 'grid-cols-[calc(var(--spacing)*12)_calc(var(--spacing)*7)_minmax(0,1fr)]';
const COLS_NO_TIME = 'grid-cols-[calc(var(--spacing)*7)_minmax(0,1fr)]';

/**
 * 세로 타임라인 — 시각 · 점 · 내용 세 칸, 점 사이를 세로 줄로 잇는다. 배송 · 주문 단계 기록, 활동 기록(AuditLog)이 이 모양이다.
 * 줄 높이는 내용을 따르고, 항목을 아래에 덧붙여도 위 줄은 움직이지 않는다
 */
export function Timeline({ items, label, className }: TimelineProps) {
  const timed = items.some((x) => x.time !== undefined);
  return (
    <ol aria-label={label} className={cn('relative', className)}>
      {items.map((x, i) => (
        <li key={x.id} className={cn('relative grid', timed ? COLS : COLS_NO_TIME, 'gap-x-[calc(var(--spacing)*2.5)] pb-[calc(var(--spacing)*3.5)] last:pb-0')}>
          {timed &&
            (x.dateTime ? (
              <time dateTime={x.dateTime} title={x.timeTitle} className="pt-1 text-right text-caption text-text-subtle tabular-nums">
                {x.time}
              </time>
            ) : (
              <span title={x.timeTitle} className="pt-1 text-right text-caption text-text-subtle tabular-nums">
                {x.time}
              </span>
            ))}
          <span className="relative flex justify-center">
            {i < items.length - 1 && <span aria-hidden className="absolute top-[calc(var(--spacing)*7)] -bottom-[calc(var(--spacing)*3.5)] w-px bg-border" />}
            <span className={cn('relative grid size-[calc(var(--spacing)*7)] place-items-center rounded-full', tones[x.tone ?? 'neutral'])}>
              {x.icon ? <Icon icon={x.icon} size="sm" label={x.iconLabel} /> : <span aria-hidden className="size-2 rounded-full bg-current" />}
            </span>
          </span>
          <div className="min-w-0 pt-[calc(var(--spacing)*0.5)]">
            <p className="text-body break-words">{x.title}</p>
            {x.description !== undefined && <p className="text-caption text-text-subtle">{x.description}</p>}
          </div>
        </li>
      ))}
    </ol>
  );
}
