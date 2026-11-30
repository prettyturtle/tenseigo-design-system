'use client';
import { useEffect, useRef, type ReactNode } from 'react';
import { Icon, type LucideIcon } from '../icons/Icon.tsx';
import { cn } from '../lib/cn.ts';
import { pillSoft, pillSolid } from '../lib/tones.ts';
import { useMotionTokens } from '../lib/motion.ts';
import { useElementAnimate } from '../lib/useElementAnimate.ts';

export type BadgeTone = 'accent' | 'soft' | 'neutral' | 'success' | 'warning' | 'danger';
export type BadgeSize = 'sm' | 'md';

/** 숫자 배지 글자 — max 를 넘으면 "99+" */
export function badgeLabel(count: number, max = 99): string {
  return count > max ? `${max}+` : String(Math.max(0, Math.floor(count)));
}

export interface BadgeProps {
  tone?: BadgeTone;
  size?: BadgeSize;
  icon?: LucideIcon;
  /** 글자 라벨 (예: 오늘, 계절 이벤트) */
  children?: ReactNode;
  /** 주면 숫자 배지가 된다 (알림 수). 값이 바뀌면 톡 튄다 */
  count?: number;
  max?: number;
  /** 글자 없는 점 (새 소식 있음) */
  dot?: boolean;
  /** 숫자·점 배지의 읽어 주는 이름 (예: 읽지 않은 알림 3개) */
  label?: string;
  className?: string;
}

const tones: Record<BadgeTone, string> = {
  accent: pillSolid.accent,
  soft: pillSoft.accent,
  neutral: pillSoft.neutral,
  success: pillSoft.success,
  warning: pillSoft.warning,
  danger: pillSolid.danger,
};

const sizes: Record<BadgeSize, string> = {
  sm: 'min-h-5 px-2 text-caption',
  md: 'min-h-6 px-3 text-caption',
};

/**
 * 작은 상태 꼬리표 — 글자 라벨, 숫자, 점 세 모양. 누를 수 없다 (누르는 꼬리표는 Chip).
 * 숫자가 바뀌면 bouncy 스프링으로 톡 튀어 눈에 띈다 (레이아웃 밖 확대라 이웃은 움직이지 않는다).
 */
export function Badge({ tone = 'accent', size = 'sm', icon, children, count, max = 99, dot = false, label, className }: BadgeProps) {
  const m = useMotionTokens();
  const [scope, animate] = useElementAnimate<HTMLSpanElement>();
  const prev = useRef(count);
  useEffect(() => {
    if (count === undefined || prev.current === count || !scope.current) {
      prev.current = count;
      return;
    }
    prev.current = count;
    if (m.reduced) animate(scope.current, { opacity: [0.4, 1] }, m.fade);
    else animate(scope.current, { scale: [1.25, 1] }, m.spring('bouncy'));
  }, [count, animate, scope, m]);

  if (dot) {
    return <span ref={scope} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true} className={cn('inline-block size-2 shrink-0 rounded-full', tones[tone], className)} />;
  }

  const numeric = count !== undefined;
  return (
    <span
      ref={scope}
      role={numeric && label ? 'img' : undefined}
      aria-label={numeric ? label : undefined}
      className={cn(
        'inline-flex shrink-0 items-center justify-center gap-1 rounded-full font-bold whitespace-nowrap tabular-nums',
        sizes[size],
        numeric && (size === 'sm' ? 'min-w-5 px-1' : 'min-w-6 px-2'),
        tones[tone],
        className,
      )}
    >
      {icon && <Icon icon={icon} size="sm" />}
      {numeric ? badgeLabel(count, max) : children}
    </span>
  );
}
