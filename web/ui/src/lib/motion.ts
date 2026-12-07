'use client';
import { motion as tokens, type DurationName, type EaseName, type SpringName } from '@tenseigo/design-tokens';
import { PresenceContext, type Transition } from 'motion/react';
import { createElement, useContext, useMemo, type ReactNode } from 'react';
import { useTheme } from '../theme/ThemeProvider.tsx';
import { useCommitted } from './useHydrated.ts';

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

/**
 * 조상 AnimatePresence initial={false} 의 「처음 그림 막기」를 여기서 끊는다 — 그 막기는 아래 모든 motion 요소에 새어(portal 도 건넌다)
 * 나중에 연 창 · 끼운 내용까지 들어오는 움직임 없이 제자리에 떴다. 조상의 나머지 presence(나가는 중인지 · 나가는 움직임 기다림)는 그대로 넘긴다.
 * 창 · 끝없이 도는 움직임은 바로 끊고(창은 보통 첫 그림 뒤에 붙고, 도는 것은 첫 모습이 같다), 막는 쪽(ScreenStack · Banner 등)의 내용은 deferred 로
 * 첫 그림을 그대로 둔 채 붙은 뒤에 끊는다 — motion 은 막기를 붙을 때 한 번만 읽어서 이미 그려진 것은 바뀌지 않는다.
 * @internal 문서에 싣는 API 가 아니다 — ./lib/* 경로로 가져올 수는 있지만 지원하지 않는다
 */
// hako-debt: 쓰는 앱 자신의 AnimatePresence initial={false}(화면 전환) 안에서 뒤에 붙는 창 밖 부품은 여전히 막힌다, 쓰는 앱이 알려 오면 PresenceReset 을 문서화해 내보내고 AI-GUIDE · 문서 페이지에 더한다
// hako-debt: 막힌 자리에 처음부터 그려진 막대 Progress(끝없음) · TimelineSlot 오늘 고리 · TextField 마이크 고리 · ChatThread 입력 중 점은 아직 멈춘다(막힌 첫 모습이 달라 바로 끊으면 첫 그림이 바뀜), 보고가 오면 첫 모습을 맞춘 initial 로 디자인 확인 후 고친다
export function PresenceReset({ children, deferred = false }: { children?: ReactNode; deferred?: boolean }) {
  const parent = useContext(PresenceContext);
  const blocked = parent?.initial === false;
  const committed = useCommitted(deferred && blocked);
  const cut = (!deferred || committed) && blocked;
  const value = useMemo(() => (cut ? { ...parent, initial: undefined } : parent), [parent, cut]);
  return createElement(PresenceContext.Provider, { value }, children);
}
