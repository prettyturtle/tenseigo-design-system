'use client';
import { motion as tokens } from '@tenseigo/design-tokens';
import type { MotionProps } from 'motion/react';
import { useMotionTokens } from '../lib/motion.ts';

/**
 * 사이트 등장 — 화면에 들어오면 한 번, 아래에서 18 떠오르며 나타난다 (index 마다 motion.stagger 간격).
 * 동작 줄이기는 투명도만. 네이티브는 onAppear / LaunchedEffect 에서 같은 값으로.
 */
// 반환 타입을 적어 둔다 — 추론에 맡기면 motion 내부 타입 이름이 드러나 배포용 .d.ts 를 만들 수 없다
export function useReveal(index = 0): Pick<MotionProps, 'initial' | 'whileInView' | 'viewport' | 'transition'> {
  const m = useMotionTokens();
  const delay = (index * tokens.stagger) / 1000;
  return {
    initial: m.reduced ? { opacity: 0 } : { opacity: 0, y: 18 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.2 },
    transition: m.reduced ? { ...m.fade, delay } : { opacity: { duration: m.duration('deliberate'), ease: m.ease('standard'), delay }, y: { ...m.spring('gentle'), delay } },
  };
}
