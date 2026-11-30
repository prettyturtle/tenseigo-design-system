'use client';
import { motion } from 'motion/react';
import { Check, Lock } from 'lucide-react';
import type { ReactNode, Ref } from 'react';
import { cn } from '../lib/cn.ts';
import { useMotionTokens } from '../lib/motion.ts';
import { usePress } from '../lib/usePress.ts';
import { useLearnText } from '../theme/UiTextProvider.tsx';
import { fill } from '../lib/uiText.ts';

export type TimelineSlotState = 'done' | 'open' | 'locked';
/** 시간표 줄에서의 위치 — 세로 선을 위·아래 어디까지 그을지 */
export type TimelineSlotPosition = 'first' | 'middle' | 'last' | 'only';

export interface TimelineSlotProps {
  /** 끝냄 · 열림(오늘) · 잠김 */
  state: TimelineSlotState;
  /** 날짜 세 줄 (예: 4月 · 14 · 火). 요일이 없는 날짜(장면은 연도에 묶지 않아 요일을 두지 않는다)면 두 줄 */
  month: string;
  day: string | number;
  weekday?: string;
  /** 장면 제목 (일본어) */
  title: string;
  /** 한국어 설명 한 줄 (예: 선배에게 인사하기 · 오늘) */
  subtitle?: string;
  /** 제목 옆 작은 표시 (예: 계절 이벤트 Badge) */
  badge?: ReactNode;
  position?: TimelineSlotPosition;
  /** 장면 카드가 장면 제목 화면으로 커지는 공유 요소 전환의 짝 이름 */
  layoutId?: string;
  /** 읽어 주는 이름 전체 — 화면 언어에 맞춰 넘긴다. 기본은 날짜·제목·설명·상태를 이은 한국어 */
  label?: string;
  /** 끝냄·열림 칸을 누르면 장면으로 들어간다. 잠김은 누를 수 없다 */
  onPress?: () => void;
  className?: string;
  ref?: Ref<HTMLButtonElement>;
}


/**
 * 학기 시간표의 장면 칸. 날짜 · 세로 선의 마디 · 장면 카드 세 칸이다.
 * 열린 칸은 마디가 숨 쉬듯 퍼지고 카드가 포인트 색으로 강조된다. 잠긴 칸은 이유(언제 열리는지)를 함께 읽어 준다.
 */
export function TimelineSlot({ state, month, day, weekday, title, subtitle, badge, position = 'middle', layoutId, label, onPress, className, ref }: TimelineSlotProps) {
  const m = useMotionTokens();
  const L = useLearnText();
  const stateName: Record<TimelineSlotState, string> = { done: L.slotDone, open: L.slotOpen, locked: L.slotLocked };
  const locked = state === 'locked';
  const { pressProps } = usePress<HTMLButtonElement>({ disabled: locked });

  return (
    <button
      ref={ref}
      type="button"
      aria-disabled={locked || undefined}
      aria-label={label ?? `${fill(L.slotDate, { month, day })}${weekday ? ` ${weekday}` : ''}, ${title}${subtitle ? `, ${subtitle}` : ''}, ${stateName[state]}`}
      aria-current={state === 'open' ? 'date' : undefined}
      onClick={() => !locked && onPress?.()}
      {...pressProps}
      className={cn(
        'pressable grid w-full grid-cols-[var(--timeline-slot-date-width)_calc(var(--spacing)*5.5)_minmax(0,1fr)] items-stretch gap-3 rounded-md text-left select-none',
        'outline-offset-2 focus-visible:outline-2 focus-visible:outline-focus',
        locked ? 'cursor-not-allowed' : 'cursor-pointer',
        className,
      )}
    >
      <span aria-hidden className={cn('jp pt-3 text-right leading-none', locked ? 'text-text-subtle' : 'text-text')}>
        <small className="block text-caption leading-none font-medium text-text-subtle">{month}</small>
        <b className="my-1 block font-sans text-headline leading-none">{day}</b>
        {weekday && <small className="block text-caption leading-none font-medium text-text-subtle">{weekday}</small>}
      </span>
      <span aria-hidden className="relative flex justify-center">
        <span
          className={cn(
            'absolute border-l-2 border-border-strong',
            position === 'first' || position === 'only' ? 'top-5' : 'top-0',
            position === 'last' || position === 'only' ? 'h-5' : 'bottom-0',
            position === 'only' && 'hidden',
          )}
        />
        <span
          className={cn(
            'relative mt-3 grid size-(--timeline-slot-node) place-items-center rounded-full',
            state === 'done' && 'bg-accent-strong text-on-accent',
            state === 'open' && 'bg-surface shadow-[inset_0_0_0_2px_var(--color-accent-strong)]',
            state === 'locked' && 'bg-surface-2 text-text-subtle',
          )}
        >
          {state === 'done' && <Check className="size-3 [stroke-width:3]" />}
          {state === 'locked' && <Lock className="size-3 [stroke-width:2.4]" />}
          {state === 'open' && (
            <>
              <span className="size-2 rounded-full bg-accent-strong" />
              {/* 오늘 — 고리가 퍼지며 사라진다 (반복). 동작 줄이기에서는 그리지 않는다 */}
              {!m.reduced && (
                <motion.span
                  className="absolute -inset-1 rounded-full border-2 border-accent"
                  initial={{ opacity: 0.7, scale: 0.8 }}
                  animate={{ opacity: 0, scale: 1.5 }}
                  transition={{ duration: m.duration('deliberate') * 2, ease: m.ease('standard'), repeat: Infinity, repeatDelay: m.duration('deliberate') }}
                />
              )}
            </>
          )}
        </span>
      </span>
      <motion.span
        layoutId={m.reduced ? undefined : layoutId}
        className={cn(
          'mb-2 min-w-0 rounded-md',
          state === 'open' ? 'bg-accent-soft p-4 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-accent-strong)_18%,transparent)]' : 'px-3 pt-3 pb-3',
        )}
      >
        <span className={cn('jp flex flex-wrap items-center gap-x-2', state === 'open' ? 'text-headline' : 'text-body font-medium', locked && 'text-text-subtle')}>
          {title}
          {badge}
        </span>
        {subtitle && <span className="mt-1 block text-caption text-text-muted">{subtitle}</span>}
      </motion.span>
    </button>
  );
}
