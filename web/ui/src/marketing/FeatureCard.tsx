'use client';
import { motion } from 'motion/react';
import type { ReactNode } from 'react';
import { Icon, type LucideIcon } from '../icons/Icon.tsx';
import { cn } from '../lib/cn.ts';
import { useReveal } from './reveal.ts';

export interface FeatureCardProps {
  icon: LucideIcon;
  title: string;
  description: string;
  /** 카드 아래쪽 그림 자리 (도장 · 파형 · 계절 줄 …) */
  art?: ReactNode;
  /** 여러 장을 나란히 둘 때 순서 — 등장 간격(motion.stagger)에 쓴다 */
  index?: number;
  className?: string;
}

/**
 * 기능 소개 카드 — 아이콘 · 제목 · 설명 · 그림. 화면에 들어오면 차례로 떠오른다.
 * 누를 수 없는 카드라 올림(hover) 효과는 두지 않는다 — 터치에서 없는 반응을 웹에서만 암시하지 않게.
 */
export function FeatureCard({ icon, title, description, art, index = 0, className }: FeatureCardProps) {
  const reveal = useReveal(index);
  return (
    <motion.article
      {...reveal}
      className={cn(
        'flex min-w-0 flex-col rounded-xl bg-bg p-6',
        className,
      )}
    >
      <span aria-hidden className="grid size-12 place-items-center rounded-lg bg-surface text-accent-strong shadow-[inset_0_0_0_1px_var(--color-border)]">
        <Icon icon={icon} size="lg" />
      </span>
      <h3 className="mt-5 text-headline text-text">{title}</h3>
      <p className="mt-2 text-body text-text-muted">{description}</p>
      {art && <div className="mt-auto flex flex-wrap items-center gap-3 pt-5">{art}</div>}
    </motion.article>
  );
}
