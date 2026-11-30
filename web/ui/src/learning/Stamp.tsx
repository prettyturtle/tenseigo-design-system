'use client';
import { motion } from 'motion/react';
import { useEffect, type CSSProperties } from 'react';
import { cn } from '../lib/cn.ts';
import { useMotionTokens } from '../lib/motion.ts';
import { useUiMessages } from '../theme/UiTextProvider.tsx';

/** 붓 한 획. 100×100 좌표에서 그리고, 적힌 순서대로 그어진다 */
export interface StampStroke {
  d: string;
  /** 선 굵기 토큰 — regular = stamp.stroke(7), fine = stamp.strokeFine(4.2, 하나마루처럼 선이 많은 도장) */
  weight?: 'regular' | 'fine';
  /** 획마다 다른 붓 굵기 (100 좌표 단위). path 처럼 SVG 원본의 일부라 세 플랫폼이 그대로 쓴다. 주면 weight 보다 앞선다 */
  width?: number;
  /** 긋는 시간 ms. 기본 560 */
  duration?: number;
  /** 도장이 찍힌 뒤 이 획을 시작하기까지 ms */
  delay?: number;
}

/**
 * 도장 정의 — SVG 원본은 세 플랫폼 공용이다 (iOS·Android 는 같은 path 로 Shape 를 만든다).
 * 새 도장은 이 모양의 객체 하나를 만들어 <Stamp stamp={…} /> 에 넘기면 된다.
 */
export interface StampDefinition {
  /** 영문 식별자 (예: maru) */
  id: string;
  /** 읽어 주는 이름 (예: 정답) */
  label: string;
  strokes: StampStroke[];
  /** 기본 색. correct = 朱色, wrong = 차분한 먹색, accent = 지금 계절 포인트, text = 본문 색, spring~winter = 그 계절 고정색 */
  tone?: StampTone;
  /** 기본 기울기 (deg) — 손으로 찍은 느낌 */
  tilt?: number;
  viewBox?: string;
}

/** spring · summer · autumn · winter 는 지금 계절과 무관한 그 계절 고정색(color.season.*) — 계절 도장을 나란히 보일 때 */
export type StampTone = 'correct' | 'wrong' | 'accent' | 'text' | 'spring' | 'summer' | 'autumn' | 'winter';

const toneClass: Record<StampTone, string> = {
  correct: 'text-(--stamp-correct)',
  wrong: 'text-(--stamp-wrong)',
  accent: 'text-accent-strong',
  text: 'text-text',
  spring: 'text-season-spring',
  summer: 'text-season-summer',
  autumn: 'text-season-autumn',
  winter: 'text-season-winter',
};

// ───── 기본 도장 세 개 (시안 C 와 같은 path) ─────

/** ○ 정답 — 한 획 동그라미, 끝이 시작을 살짝 지나친다 */
export const maru: StampDefinition = {
  id: 'maru',
  label: '정답',
  tone: 'correct',
  tilt: -8,
  strokes: [{ d: 'M54 13C76 14 90 31 88 53C86 74 68 89 47 87C27 85 12 69 13 48C14 29 29 15 49 14' }],
};

/** ✓ 오답 — 일본 채점의 체크. 빨간 X 가 아니라 차분한 먹색 */
export const check: StampDefinition = {
  id: 'check',
  label: '오답',
  tone: 'wrong',
  strokes: [{ d: 'M20 50C27 57 33 66 39 78C52 52 66 33 86 16' }],
};

/** 💮 하나마루 — 소용돌이 + 꽃잎 9장 */
export const hanamaru: StampDefinition = (() => {
  const spiral: string[] = [];
  for (let i = 0; i <= 64; i++) {
    const t = i / 64;
    const a = -Math.PI / 2 + t * Math.PI * 2 * 1.85;
    const r = 5 + 21 * t;
    spiral.push(`${(50 + r * Math.cos(a)).toFixed(1)} ${(50 + r * Math.sin(a)).toFixed(1)}`);
  }
  const P = 9;
  const R = 31;
  const B = 47;
  let petals = '';
  for (let k = 0; k <= P; k++) {
    const a0 = -Math.PI / 2 + (k * 2 * Math.PI) / P;
    const am = a0 - Math.PI / P;
    const x = (50 + R * Math.cos(a0)).toFixed(1);
    const y = (50 + R * Math.sin(a0)).toFixed(1);
    petals += k === 0 ? `M${x} ${y}` : ` Q${(50 + B * Math.cos(am)).toFixed(1)} ${(50 + B * Math.sin(am)).toFixed(1)} ${x} ${y}`;
  }
  return {
    id: 'hanamaru',
    label: '하나마루',
    tone: 'correct',
    tilt: -6,
    strokes: [
      { d: `M${spiral.join(' L')}`, weight: 'fine', duration: 620 },
      { d: petals, weight: 'fine', duration: 760, delay: 480 },
    ],
  };
})();

export interface StampProps {
  stamp: StampDefinition;
  /** px. 기본 84 */
  size?: number;
  tone?: StampTone;
  /** false 면 움직임 없이 다 찍힌 모양 */
  animate?: boolean;
  /** 찍기 시작까지 ms */
  delay?: number;
  /** 기울기를 덮어쓴다 (deg) */
  tilt?: number;
  /** true 면 장식으로 숨긴다 (옆에 같은 뜻의 글자가 있을 때) */
  decorative?: boolean;
  onComplete?: () => void;
  className?: string;
  style?: CSSProperties;
}

/**
 * 손으로 찍은 도장. 1.3배에서 bouncy 스프링으로 내려앉으며(찍힘) 획이 순서대로 그어진다(선 그리기).
 * 동작 줄이기에서는 다 그려진 모양이 투명도로만 나타난다. 다시 찍으려면 key 를 바꿔 새로 그린다.
 */
export function Stamp({ stamp, size = 84, tone, animate = true, delay = 0, tilt, decorative = false, onComplete, className, style }: StampProps) {
  const m = useMotionTokens();
  const stamps: Partial<Record<string, string>> = useUiMessages().stamps;
  const still = !animate;
  const reduced = m.reduced;
  const d0 = delay / 1000;
  const lastStroke = stamp.strokes.length - 1;
  const rotate = tilt ?? stamp.tilt ?? 0;
  // animate={false} 는 motion 이 완료 이벤트를 보내지 않으므로 직접 알린다
  useEffect(() => {
    if (still) onComplete?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [still]);

  return (
    <motion.svg
      viewBox={stamp.viewBox ?? '0 0 100 100'}
      width={size}
      height={size}
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : (stamps[stamp.id] ?? stamp.label)}
      aria-hidden={decorative || undefined}
      className={cn('block shrink-0 overflow-visible', toneClass[tone ?? stamp.tone ?? 'correct'], className)}
      style={{ rotate, ...style }}
      initial={still ? false : reduced ? { opacity: 0 } : { opacity: 0, scale: 1.3 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={reduced ? { ...m.fade, delay: d0 } : { scale: { ...m.spring('bouncy'), delay: d0 }, opacity: { duration: m.duration('instant'), delay: d0 } }}
      onAnimationComplete={reduced && !still ? onComplete : undefined}
    >
      {stamp.strokes.map((s, i) => (
        <motion.path
          key={i}
          d={s.d}
          fill="none"
          stroke="currentColor"
          strokeWidth={s.width}
          className={s.width !== undefined ? undefined : s.weight === 'fine' ? '[stroke-width:var(--stamp-stroke-fine)]' : '[stroke-width:var(--stamp-stroke)]'}
          strokeLinecap="round"
          strokeLinejoin="round"
          // 길이 0 인 둥근 끝은 점으로 보이므로, 긋기 시작할 때까지 투명하게 둔다
          initial={still || reduced ? false : { pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{
            pathLength: { duration: (s.duration ?? 560) / 1000, delay: d0 + (s.delay ?? 0) / 1000, ease: m.ease('emphasized') },
            opacity: { duration: 0, delay: d0 + (s.delay ?? 0) / 1000 },
          }}
          onAnimationComplete={!still && !reduced && i === lastStroke ? onComplete : undefined}
        />
      ))}
    </motion.svg>
  );
}
