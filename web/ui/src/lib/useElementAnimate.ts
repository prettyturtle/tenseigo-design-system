'use client';
import { animate, type AnimationOptions, type AnimationPlaybackControlsWithThen, type DOMKeyframesDefinition } from 'motion/react';
import { useCallback, useEffect, useRef } from 'react';

/**
 * 요소 하나에 짧은 움직임(튐·흔들림·팝)을 거는 훅 — motion 의 useAnimate 와 같은 [ref, animate] 꼴.
 * useAnimate 는 OS 「동작 줄이기」가 켜진 기기에서 화면마다 개발 경고를 내므로 쓰지 않는다. 줄이기는 useMotionTokens 의 reduced 로 부품이 직접 한다.
 * 화면에서 사라지면 돌던 움직임을 멈춘다.
 */
export function useElementAnimate<T extends Element>() {
  const scope = useRef<T>(null);
  const running = useRef(new Set<AnimationPlaybackControlsWithThen>());
  useEffect(() => {
    const set = running.current;
    return () => {
      for (const c of set) c.stop();
      set.clear();
    };
  }, []);
  const run = useCallback((el: Element, keyframes: DOMKeyframesDefinition, options?: AnimationOptions) => {
    const c = animate(el, keyframes, options);
    running.current.add(c);
    // hako-debt: Motion stop() 은 finished 를 풀지 않아 도중에 멈춘 컨트롤이 언마운트까지 남음 — 직접 stop 하는 사용처가 생기면 stop 도 감싸 지운다
    void c.finished.then(() => running.current.delete(c));
    return c;
  }, []);
  return [scope, run] as const;
}
