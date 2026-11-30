'use client';
import { Check } from 'lucide-react';
import { motion } from 'motion/react';
import type { ReactNode } from 'react';
import { Badge } from '../feedback/Badge.tsx';
import { Icon } from '../icons/Icon.tsx';
import { cn } from '../lib/cn.ts';
import { useMotionTokens } from '../lib/motion.ts';
import { formatWon, planPrice, yearlySavings, type Billing, type Plan } from './pricing.ts';

export { formatWon, maxYearlySavings, PLANS, planPrice, yearlySavings, type Billing, type Plan } from './pricing.ts';

export interface PricingCardProps {
  plan: Plan;
  /** 월간 · 연간 — 부모의 SegmentedControl 이 가진다 */
  billing: Billing;
  /** 아래 버튼 자리 */
  action?: ReactNode;
  /** 추천 표시 글 (plan.recommended 일 때). 기본 "추천" */
  badge?: string;
  className?: string;
}

const BILLINGS: Billing[] = ['monthly', 'yearly'];

/**
 * 요금제 카드. 월간·연간을 바꾸면 가격과 아래 한 줄만 제자리에서 겹쳐 바뀐다 —
 * 두 값을 같은 칸에 겹쳐 두고 보이는 쪽만 바꾸므로 카드 폭·높이와 이웃이 전혀 움직이지 않는다.
 */
export function PricingCard({ plan, billing, action, badge = '추천', className }: PricingCardProps) {
  const m = useMotionTokens();
  const free = plan.monthly === 0;
  const save = yearlySavings(plan);
  const note: Record<Billing, ReactNode> = free
    ? { monthly: '카드 등록 없이 바로 시작', yearly: '카드 등록 없이 바로 시작' }
    : {
        monthly: `연간으로 바꾸면 ${save}% 절약`,
        yearly: (
          <>
            연 <b className="font-semibold text-accent-strong">{formatWon(plan.yearly)}원</b>을 한 번에 · {save}% 절약
          </>
        ),
      };

  // 겹친 두 값 — 들어오는 쪽은 아래에서, 나가는 쪽은 위로 (동작 줄이기는 투명도만)
  const swap = (b: Billing) => ({
    'aria-hidden': b !== billing,
    initial: false as const,
    animate: { opacity: b === billing ? 1 : 0, y: m.reduced || b === billing ? 0 : b === 'yearly' ? 8 : -8 },
    transition: m.reduced ? m.fade : m.spring('snappy'),
    className: 'relative col-start-1 row-start-1',
  });

  return (
    <article
      aria-label={`${plan.name} 요금제`}
      className={cn(
        'relative flex min-w-0 flex-col rounded-xl bg-surface p-6 @container',
        plan.recommended ? 'shadow-[inset_0_0_0_2px_var(--color-accent-strong),var(--elevation-2)]' : 'shadow-[inset_0_0_0_1px_var(--color-border)]',
        className,
      )}
    >
      {plan.recommended && (
        <Badge tone="accent" className="absolute -top-3 left-6">
          {badge}
        </Badge>
      )}
      <h3 className="text-headline text-text">{plan.name}</h3>
      <p className="mt-1 text-caption text-text-muted">{plan.description}</p>

      <p className="mt-5 flex items-baseline gap-1 text-text">
        {!free && <span className="text-body text-text-muted">월</span>}
        <span className="grid justify-items-end text-display tabular-nums">
          {free ? <b className="font-bold">0</b> : BILLINGS.map((b) => <motion.b key={b} {...swap(b)} className={cn(swap(b).className, 'font-bold')}>{formatWon(planPrice(plan, b).perMonth)}</motion.b>)}
        </span>
        <span className="text-body text-text-muted">원</span>
      </p>
      <p className="mt-1 grid text-caption text-text-muted">
        {BILLINGS.map((b) => (
          <motion.span key={b} {...swap(b)}>
            {note[b]}
          </motion.span>
        ))}
      </p>

      <ul className="mt-6 mb-6 flex flex-col gap-3 text-body text-text">
        {plan.features.map((f) => (
          <li key={f} className="flex items-start gap-2">
            <Icon icon={Check} size="md" className="mt-1 shrink-0 text-accent-strong" />
            <span className="min-w-0">{f}</span>
          </li>
        ))}
      </ul>
      {action && <div className="mt-auto">{action}</div>}
    </article>
  );
}
