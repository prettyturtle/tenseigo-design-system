'use client';
import { useEffect } from 'react';
import { motion } from 'motion/react';
import { Stamp, type StampProps, type StampTone } from '../learning/Stamp.tsx';
import { cn } from '../lib/cn.ts';
import { useMotionTokens } from '../lib/motion.ts';
import { stampDuration } from './brush.ts';
import { nameSealFrame, nameSealLayout } from './sets.ts';
import { fill } from '../lib/uiText.ts';
import { useLearnText } from '../theme/UiTextProvider.tsx';

export { nameSealFrame, nameSealLayout };

const frames = { round: nameSealFrame('round'), square: nameSealFrame('square') };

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

export interface NameSealProps extends Omit<StampProps, 'stamp'> {
  /** 도장에 새길 이름 — 공백은 빼고 4자까지 (1자 가운데, 2·3자 세로, 4자 2×2) */
  name: string;
  shape?: 'round' | 'square';
}

/**
 * 이름 인감. 테두리는 공용 path 로 그어지고, 이름은 사용자가 준 글자라 path 로 미리 만들 수 없으므로
 * font.jp 글자로 얹는다 — 테두리가 거의 닫힐 즈음 잉크가 배듯 나타난다.
 */
export function NameSeal({
  name,
  shape = 'round',
  size = 84,
  tone = 'correct',
  animate = true,
  delay = 0,
  tilt,
  decorative = false,
  onComplete,
  className,
  style,
}: NameSealProps) {
  const m = useMotionTokens();
  const L = useLearnText();
  const frame = frames[shape];
  const chars = nameSealLayout(name);
  const rotate = tilt ?? frame.tilt ?? 0;
  const still = !animate;
  const d0 = delay / 1000;
  const inkAt = (delay + stampDuration(frame) * 0.7) / 1000;
  // animate={false} 는 motion 이 완료 이벤트를 보내지 않으므로 직접 알린다 (테두리 Stamp 도 같은 때 알리므로 글자가 있을 때만)
  useEffect(() => {
    if (still && chars.length > 0) onComplete?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [still]);
  const label = chars.length ? fill(L.sealOf, { name: chars.map((c) => c.ch).join('') }) : L.sealDefault;

  return (
    <span
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : label}
      aria-hidden={decorative || undefined}
      className={cn('relative inline-block shrink-0', toneClass[tone], className)}
      style={{ width: size, height: size, ...style }}
    >
      <Stamp stamp={frame} size={size} tone={tone} animate={animate} delay={delay} tilt={rotate} decorative onComplete={chars.length ? undefined : onComplete} />
      {chars.length > 0 && (
        <motion.svg
          viewBox="0 0 100 100"
          width={size}
          height={size}
          aria-hidden
          className="absolute inset-0 block overflow-visible"
          style={{ rotate }}
          initial={still ? false : m.reduced ? { opacity: 0 } : { opacity: 0, scale: 1.3 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={
            m.reduced
              ? { ...m.fade, delay: inkAt }
              : { scale: { ...m.spring('bouncy'), delay: d0 }, opacity: { duration: m.duration('slow'), ease: m.ease('standard'), delay: inkAt } }
          }
          onAnimationComplete={still ? undefined : onComplete}
        >
          {chars.map((c, i) => (
            <text
              key={i}
              x={c.x}
              y={c.y}
              fontSize={c.size}
              textAnchor="middle"
              dominantBaseline="central"
              fill="currentColor"
              className="font-jp font-bold"
            >
              {c.ch}
            </text>
          ))}
        </motion.svg>
      )}
    </span>
  );
}
