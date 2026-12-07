'use client';
import { motion } from 'motion/react';
import { cn } from '../lib/cn.ts';
import { PresenceReset, useMotionTokens } from '../lib/motion.ts';

export type SkeletonShape = 'text' | 'circle' | 'rect';
export type SkeletonType = 'body' | 'label' | 'caption' | 'headline' | 'jaLine';

export interface SkeletonProps {
  shape?: SkeletonShape;
  /** text: 줄 수. 마지막 줄은 60% 폭 */
  lines?: number;
  /** text: 어떤 글자 크기의 줄을 흉내 내나 — 줄 높이가 그 글자 토큰을 따라 큰 글자 설정에서 함께 커진다 */
  type?: SkeletonType;
  /** circle · rect 의 크기 (pt). rect 의 width 를 비우면 부모 폭 */
  width?: number;
  height?: number;
  /** rect: 부모 칸을 가득 채운다 (width·height 무시). 부모가 크기를 정한 그림 자리에 쓴다 */
  fill?: boolean;
  className?: string;
}

const typeClass: Record<SkeletonType, string> = {
  body: 'text-body',
  label: 'text-label',
  caption: 'text-caption',
  headline: 'text-headline',
  jaLine: 'text-ja-line',
};

/**
 * 불러오는 동안 내용 자리를 같은 크기로 미리 잡아 두는 회색 모양. 자리를 지켜서 내용이 들어올 때 화면이 들썩이지 않는다.
 * 그 자체는 화면 읽기 프로그램에 숨기고, 감싸는 영역에 aria-busy 를 건다. 투명도만 천천히 숨 쉰다 (동작 줄이기에서도 같음).
 */
export function Skeleton({ shape = 'text', lines = 1, type = 'body', width, height, fill, className }: SkeletonProps) {
  const m = useMotionTokens();
  const breathe = {
    animate: { opacity: [1, 0.55, 1] },
    transition: { duration: m.duration('deliberate') * 2, ease: m.ease('standard'), repeat: Infinity },
  };

  // 끝없이 숨쉬기 — 막힌 자리에서 처음 그려지면 멈춘다. 첫 모습은 같다(투명도 1)
  if (shape === 'text') {
    return (
      <PresenceReset>
        <motion.span aria-hidden {...breathe} className={cn('block w-full', typeClass[type], className)}>
          {Array.from({ length: Math.max(1, lines) }, (_, i) => (
            // 한 줄 = 글자 줄 높이(1lh). 막대는 그 안 가운데 60% 높이
            <span key={i} className="flex h-lh items-center">
              <span className={cn('block h-3/5 rounded-sm bg-surface-2', lines > 1 && i === lines - 1 ? 'w-3/5' : 'w-full')} />
            </span>
          ))}
        </motion.span>
      </PresenceReset>
    );
  }

  return (
    <PresenceReset>
      <motion.span
        aria-hidden
        {...breathe}
        className={cn('block shrink-0 bg-surface-2', shape === 'circle' ? 'rounded-full' : 'rounded-md', className)}
        style={fill && shape === 'rect' ? { width: '100%', height: '100%' } : { width: width ?? (shape === 'circle' ? 40 : '100%'), height: height ?? width ?? 40 }}
      />
    </PresenceReset>
  );
}
