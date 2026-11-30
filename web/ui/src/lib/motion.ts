'use client';
import { motion as tokens, type DurationName, type EaseName, type SpringName } from '@tenseigo/design-tokens';
import type { Transition } from 'motion/react';
import { useMemo } from 'react';
import { useTheme } from '../theme/ThemeProvider.tsx';

export interface MotionTokens {
  /** 동작 줄이기 — 이동·확대를 빼고 투명도만 쓴다 */
  reduced: boolean;
  /** Motion 라이브러리용 스프링. 백오피스 밀도에서는 튕김 없는 짧은 스프링, 동작 줄이기에서는 짧은 페이드 */
  spring: (name: SpringName) => Transition;
  /** 초 단위 (Motion 은 초를 쓴다) */
  duration: (name: DurationName) => number;
  ease: (name: EaseName) => [number, number, number, number];
  /** 투명도만 바꾸는 짧은 전환 — 동작 줄이기에서 이동·확대 대신 쓴다 */
  fade: Transition;
}

/**
 * 토큰의 모션 값을 현재 모드(밀도 · 동작 줄이기)에 맞춰 돌려준다.
 * CSS 로 충분하면 Tailwind 클래스(`spring-snappy`, `duration-fast ease-standard`)를 쓰고, 이 훅은 Motion 으로 움직일 때만 쓴다.
 */
export function useMotionTokens(): MotionTokens {
  const { density, reducedMotion } = useTheme();
  return useMemo(() => {
    const fade: Transition = { duration: tokens.duration.base / 1000, ease: tokens.ease.standard };
    return {
      reduced: reducedMotion,
      fade,
      spring: (name) => {
        if (reducedMotion) return fade;
        const s = tokens.spring[density][name];
        return { type: 'spring', stiffness: s.stiffness, damping: s.damping, mass: s.mass };
      },
      duration: (name) => tokens.duration[name] / 1000,
      ease: (name) => tokens.ease[name],
    };
  }, [density, reducedMotion]);
}

/**
 * 흔들림 x 키프레임(px) — DESIGN.md 4장. wrong 은 「오답」(좌우로 4px 두 번, base + standard),
 * inputError 는 「입력 오류」(6 → 5 → 3 → 2px 잦아드는 한 번, slow + standard). 길이는 부품이 useMotionTokens().duration 으로 고른다
 */
export const shakeKeyframes = {
  wrong: [0, -4, 4, -4, 4, 0],
  inputError: [0, -6, 5, -3, 2, 0],
} satisfies Record<string, number[]>;
