'use client';
import { AnimatePresence, motion } from 'motion/react';
import { Bandage, Check, Flame } from 'lucide-react';
import { useEffect, useRef, type HTMLAttributes } from 'react';
import { Icon } from '../icons/Icon.tsx';
import { cn } from '../lib/cn.ts';
import { haptic } from '../lib/haptics.ts';
import { useMotionTokens } from '../lib/motion.ts';
import { useLearnText, useUiText } from '../theme/UiTextProvider.tsx';
import { fill } from '../lib/uiText.ts';

export type StreakVariant = 'badge' | 'card';
/** 요일 칸 — true 학습함 · false 빠짐 · null 아직 안 옴 · 'rest' 보건실 쉬는 날(빠진 날을 표로 메움 — 연속은 이어진다) */
export type StreakDay = boolean | null | 'rest';

export interface StreakCounterProps extends HTMLAttributes<HTMLDivElement> {
  /** 연속 학습 일수 */
  days: number;
  /** 오늘 목표를 채웠는지 — 불꽃이 포인트 색으로 켜진다 */
  todayDone?: boolean;
  /** badge: 작은 알약 (머리 막대) · card: 일수 + 이번 주 요일 칸 */
  variant?: StreakVariant;
  /** 이번 주 7칸 (월요일부터). card 에서만 */
  week?: StreakDay[];
  /** 요일 이름. 기본 月火水木金土日 */
  weekLabels?: string[];
  /** 오늘이 몇 번째 칸인지 (0=월) */
  today?: number;
}

const WEEK = ['月', '火', '水', '木', '金', '土', '日'];

/** 숫자 — 늘어나면 이전 숫자는 위로 빠지고 새 숫자가 아래에서 올라온다. 자리 폭은 두 자리 기준으로 지킨다 */
function Count({ value, className }: { value: number; className?: string }) {
  const m = useMotionTokens();
  const pad = '0'.repeat(Math.max(2, String(value).length));
  return (
    <span className={cn('relative inline-grid overflow-hidden tabular-nums', className)}>
      <span aria-hidden className="invisible [grid-area:1/1]">
        {pad}
      </span>
      <AnimatePresence initial={false}>
        <motion.span
          key={value}
          className="text-right [grid-area:1/1]"
          initial={m.reduced ? { opacity: 0 } : { y: '60%', opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={m.reduced ? { opacity: 0 } : { y: '-60%', opacity: 0 }}
          transition={m.reduced ? m.fade : m.spring('snappy')}
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

/**
 * 연속 학습 일수. 오늘 목표를 채우면 불꽃이 켜지고, 일수가 늘어나는 순간 불꽃이 bouncy 로 톡 튀며 숫자가 넘어간다.
 * card 는 이번 주 요일 칸을 함께 보여 준다 (학습함 = 채운 칸 + ✓, 오늘 = 테두리).
 */
export function StreakCounter({ days, todayDone = false, variant = 'badge', week, weekLabels = WEEK, today, className, ...rest }: StreakCounterProps) {
  const m = useMotionTokens();
  const prev = useRef(days);
  const grew = days > prev.current;
  useEffect(() => {
    if (days > prev.current) haptic('success');
    prev.current = days;
  }, [days]);

  const flame = (
    <motion.span
      key={grew ? `up-${days}` : 'flame'}
      aria-hidden
      className={cn('inline-grid shrink-0 place-items-center transition-colors duration-base ease-standard', todayDone ? 'text-accent-strong' : 'text-text-subtle')}
      initial={grew && !m.reduced ? { scale: 0.6, rotate: -8 } : false}
      animate={{ scale: 1, rotate: 0 }}
      transition={m.spring('bouncy')}
    >
      <Icon icon={Flame} size={variant === 'card' ? 'lg' : 'sm'} fill={todayDone ? 'currentColor' : 'none'} fillOpacity={0.25} />
    </motion.span>
  );

  const L = useLearnText();
  const t = useUiText();
  const label = `${fill(L.streakLabel, { n: days })}${todayDone ? L.streakToday : ''}`;

  if (variant === 'badge') {
    return (
      <div
        role="img"
        aria-label={label}
        className={cn(
          'inline-flex h-8 items-center gap-1 rounded-full px-3 text-caption font-bold',
          todayDone ? 'bg-accent-soft text-accent-strong' : 'bg-surface-2 text-text-muted',
          className,
        )}
        {...rest}
      >
        {flame}
        <Count value={days} />
        {L.streakUnit}
      </div>
    );
  }

  return (
    <div className={cn('inline-flex min-w-0 flex-col gap-3 rounded-lg bg-surface p-4 shadow-[inset_0_0_0_1px_var(--color-border)]', className)} {...rest}>
      <div role="img" aria-label={label} className="flex items-center gap-2">
        {flame}
        <span className="text-title">
          <Count value={days} />
        </span>
        <span className="text-label text-text-muted">{L.streakDays}</span>
      </div>
      {week && (
        <ol aria-label={L.thisWeek} className="grid grid-cols-7 gap-2">
          {week.slice(0, 7).map((d, i) => (
            <li key={i} className="flex flex-col items-center gap-1" aria-label={`${weekLabels[i]}, ${d === 'rest' ? t.restDay : d ? L.dayDone : d === false ? L.dayMissed : L.dayPending}`}>
              <span aria-hidden className="jp text-caption text-text-subtle">
                {weekLabels[i]}
              </span>
              <span
                aria-hidden
                className={cn(
                  'grid size-8 place-items-center rounded-full transition-colors duration-base ease-standard',
                  // 보건실은 badge 의 「오늘 채움」과 같은 옅은 포인트 — 채운 날(진한 칸)과 구분되면서 이어진 날로 읽힌다
                  d === 'rest' ? 'bg-accent-soft text-accent-strong' : d ? 'bg-accent-strong text-on-accent' : 'bg-surface-2',
                  i === today && !d && 'shadow-[inset_0_0_0_1.5px_var(--color-accent-strong)]',
                )}
              >
                {d === 'rest' ? <Icon icon={Bandage} size="sm" /> : d && <Check className="size-4 [stroke-width:3]" />}
              </span>
            </li>
          ))}
        </ol>
      )}
      {week?.slice(0, 7).includes('rest') && (
        <p aria-hidden className="flex items-center gap-1 text-caption text-text-muted">
          <span className="grid size-5 place-items-center rounded-full bg-accent-soft text-accent-strong">
            <Icon icon={Bandage} size="sm" />
          </span>
          {t.restDay}
        </p>
      )}
    </div>
  );
}
