'use client';
import { motion } from 'motion/react';
import { useEffect, useRef, useState, type HTMLAttributes } from 'react';
import { cn } from '../lib/cn.ts';
import { haptic } from '../lib/haptics.ts';
import { useMotionTokens } from '../lib/motion.ts';
import { useLearnText } from '../theme/UiTextProvider.tsx';
import { fill } from '../lib/uiText.ts';

export type BondHeartsSize = 'sm' | 'md';

export interface BondHeartsProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'role'> {
  /** 채운 하트 수 (인연 단계) */
  value: number;
  /** 하트 수. 기본 5 */
  max?: number;
  size?: BondHeartsSize;
  /** 읽어 주는 이름 앞부분. 기본 "인연" → "인연 3/5" */
  label?: string;
}

/** 하트 원본 path — 세 플랫폼 공용 (24×24) */
export const HEART_PATH = 'M12 20.2s-7.6-4.6-7.6-10.3A4.3 4.3 0 0 1 12 7.3a4.3 4.3 0 0 1 7.6 2.6c0 5.7-7.6 10.3-7.6 10.3z';

const sizes: Record<BondHeartsSize, { box: string; gap: string }> = {
  sm: { box: 'size-(--bond-hearts-size-sm)', gap: 'gap-1' },
  md: { box: 'size-(--bond-hearts-size-md)', gap: 'gap-2' },
};

/**
 * 인연 하트. 인연이 깊어지면 새 하트가 bouncy 스프링으로 안에서부터 차오르고 고리가 한 번 퍼진다.
 * 빈 하트는 선만 그린다. 동작 줄이기에서는 크기 대신 투명도로 채운다.
 */
export function BondHearts({ value, max = 5, size = 'md', label, className, ...rest }: BondHeartsProps) {
  const m = useMotionTokens();
  const L = useLearnText();
  const n = Math.max(0, Math.min(max, value));
  const prev = useRef(n);
  // 방금 채워진 하트 번호 — 고리를 한 번만 퍼뜨린다
  const [popped, setPopped] = useState<number[]>([]);

  useEffect(() => {
    if (n > prev.current) {
      setPopped(Array.from({ length: n - prev.current }, (_, i) => prev.current + i));
      haptic('success');
    } else setPopped([]);
    prev.current = n;
  }, [n]);

  const s = sizes[size];
  return (
    <span role="img" aria-label={fill(L.ofMax, { label: label ?? L.bond, n, max })} className={cn('inline-flex items-center', s.gap, className)} {...rest}>
      {Array.from({ length: max }, (_, i) => {
        const on = i < n;
        return (
          <span key={i} className={cn('relative shrink-0', s.box, on ? 'text-accent' : 'text-text-subtle')}>
            <svg viewBox="0 0 24 24" className="block size-full overflow-visible">
              <motion.path
                d={HEART_PATH}
                className="fill-accent"
                style={{ transformOrigin: '50% 55%', transformBox: 'fill-box' }}
                initial={false}
                animate={m.reduced ? { opacity: on ? 1 : 0, scale: 1 } : { scale: on ? 1 : 0, opacity: 1 }}
                transition={m.reduced ? m.fade : m.spring('bouncy')}
              />
              <path d={HEART_PATH} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinejoin="round" />
            </svg>
            {popped.includes(i) && !m.reduced && (
              <motion.span
                key={`pop-${n}`}
                aria-hidden
                className="pointer-events-none absolute -inset-2 rounded-full border-2 border-accent"
                initial={{ opacity: 0.8, scale: 0.4 }}
                animate={{ opacity: 0, scale: 1.3 }}
                transition={{ duration: m.duration('slow') * 1.5, ease: m.ease('enter') }}
              />
            )}
          </span>
        );
      })}
    </span>
  );
}
