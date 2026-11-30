import type { ReactNode } from 'react';
import { Icon, type LucideIcon } from '../icons/Icon.tsx';
import { cn } from '../lib/cn.ts';

export type EmptyStateSize = 'md' | 'sm';
/** 아이콘 동그라미 색 — accent 계절색(기본) · success 초록 · danger 빨강 · neutral 무채 */
export type EmptyStateTone = 'accent' | 'success' | 'danger' | 'neutral';

export interface EmptyStateProps {
  /** 동그라미 안 아이콘 */
  icon?: LucideIcon;
  /** 아이콘 대신 그림 자리 (도장·캐릭터) */
  art?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  /** 다음 할 일 버튼 1~2개 */
  action?: ReactNode;
  /** sm 은 카드·목록 안의 작은 빈 칸 */
  size?: EmptyStateSize;
  /** 아이콘 동그라미 색 */
  tone?: EmptyStateTone;
  /** 주면 제목이 그 단계의 제목으로 읽힌다. 안 주면 일반 글 */
  headingLevel?: 1 | 2 | 3 | 4;
  className?: string;
}

const tones: Record<EmptyStateTone, string> = {
  accent: 'bg-accent-soft text-accent-strong',
  success: 'bg-success-soft text-success',
  danger: 'bg-danger-soft text-danger',
  neutral: 'bg-surface-2 text-text-muted',
};

/**
 * 비어 있을 때 — 무엇이 비었는지, 왜 비었는지, 다음에 무엇을 하면 되는지를 한자리에서 말한다.
 * "데이터 없음" 대신 "아직 모은 단어가 없어요" 처럼 사람 말로. 버튼으로 다음 행동을 바로 잇는다.
 */
export function EmptyState({ icon, art, title, description, action, size = 'md', tone = 'accent', headingLevel, className }: EmptyStateProps) {
  const sm = size === 'sm';
  return (
    <div className={cn('mx-auto flex w-full max-w-sm flex-col items-center text-center', sm ? 'gap-2 py-6' : 'gap-3 py-10', className)}>
      {art ??
        (icon && (
          <span className={cn('grid shrink-0 place-items-center rounded-full', sm ? 'size-12' : 'size-16', tones[tone])}>
            <Icon icon={icon} size={sm ? 'md' : 'lg'} />
          </span>
        ))}
      <div className={cn(sm ? 'mt-1' : 'mt-2')}>
        {/* <h*> 대신 제목 역할 — 모양을 그대로 두고 부르는 쪽 구조에 단계만 맞춘다 */}
        <p className={cn('text-text', sm ? 'text-label' : 'text-headline')} {...(headingLevel ? { role: 'heading', 'aria-level': headingLevel } : {})}>
          {title}
        </p>
        {description && <p className={cn('mt-1 text-text-muted', sm ? 'text-caption' : 'text-label font-normal')}>{description}</p>}
      </div>
      {action && <div className={cn('flex flex-wrap justify-center gap-2', sm ? 'mt-1' : 'mt-3')}>{action}</div>}
    </div>
  );
}
