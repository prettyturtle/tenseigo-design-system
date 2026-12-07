'use client';
import { motion } from 'motion/react';
import { cn } from '../lib/cn.ts';
import { PresenceReset, useMotionTokens } from '../lib/motion.ts';
import { useUiText } from '../theme/UiTextProvider.tsx';

export type SpinnerSize = 'sm' | 'md' | 'lg';
export type SpinnerTone = 'current' | 'accent' | 'muted';

export interface SpinnerProps {
  size?: SpinnerSize;
  /** current 는 둘레 글자색을 따른다 (버튼 안) */
  tone?: SpinnerTone;
  /** 읽어 주는 이름. 옆에 같은 뜻의 글자가 있으면 decorative 로 */
  label?: string;
  decorative?: boolean;
  className?: string;
}

const px: Record<SpinnerSize, { box: number; stroke: number }> = { sm: { box: 16, stroke: 2 }, md: { box: 24, stroke: 2.5 }, lg: { box: 40, stroke: 3.5 } };
const tones: Record<SpinnerTone, string> = { current: 'text-current', accent: 'text-accent-strong', muted: 'text-text-muted' };

/**
 * 기다림 표시 — 옅은 고리 위의 짧은 호가 0.7초에 한 바퀴씩 돈다. 얼마나 남았는지 알면 Progress, 내용 모양을 알면 Skeleton 을 쓴다.
 * 동작 줄이기에서는 돌지 않고 투명도만 숨 쉰다.
 */
export function Spinner({ size = 'md', tone = 'accent', label: labelProp, decorative = false, className }: SpinnerProps) {
  // 훅은 늘 같은 순서로 부른다 — 속성 유무에 따라 건너뛰면 그 사이 속성이 바뀔 때 React 가 깨진다
  const ui = useUiText();
  const label = labelProp ?? ui.loading;
  const m = useMotionTokens();
  const s = px[size];
  const r = (s.box - s.stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <span
      role={decorative ? undefined : 'status'}
      aria-label={decorative ? undefined : label}
      aria-hidden={decorative || undefined}
      className={cn('inline-grid shrink-0 place-items-center', tones[tone], className)}
      style={{ width: s.box, height: s.box }}
    >
      {/* 끝없이 돌기 — 막힌 자리에서 처음 그려지면 멈춘다. 첫 모습은 같다(0° · 360°, 동작 줄이기는 투명도 1) */}
      <PresenceReset>
        <motion.svg
          viewBox={`0 0 ${s.box} ${s.box}`}
          width={s.box}
          height={s.box}
          aria-hidden
          animate={m.reduced ? { opacity: [1, 0.35, 1] } : { rotate: 360 }}
          transition={
            m.reduced
              ? { duration: m.duration('deliberate') * 2, ease: m.ease('standard'), repeat: Infinity }
              : { duration: m.duration('deliberate'), ease: 'linear', repeat: Infinity }
          }
        >
          <circle cx={s.box / 2} cy={s.box / 2} r={r} fill="none" stroke="currentColor" strokeOpacity={0.18} strokeWidth={s.stroke} />
          <circle
            cx={s.box / 2}
            cy={s.box / 2}
            r={r}
            fill="none"
            stroke="currentColor"
            strokeWidth={s.stroke}
            strokeLinecap="round"
            strokeDasharray={`${c * 0.28} ${c}`}
          />
        </motion.svg>
      </PresenceReset>
    </span>
  );
}
