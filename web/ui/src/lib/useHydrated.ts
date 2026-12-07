'use client';
import { useLayoutEffect, useState, useSyncExternalStore } from 'react';

const never = () => () => {};

/**
 * 하이드레이션이 끝났는가. 서버와 브라우저의 첫 그림에서는 false, 그 직후 true — 브라우저에만 있는 값(지금 시각·기기 시간대·OS)은
 * 이것이 true 일 때만 그림에 쓴다. 그러면 서버가 그린 첫 화면과 브라우저의 첫 화면이 늘 같다.
 */
export const useHydrated = () => useSyncExternalStore(never, () => true, () => false);

/**
 * 이 부품이 한 번 그려져 붙은 뒤인가. 서버 · 하이드레이션 · 브라우저에서 처음 붙는 그림 모두 false, 붙은 직후(그리기 전) true.
 * useHydrated 와 달리 부품마다 센다 — 하이드레이션이 끝난 앱에서 새로 붙는 부품도 첫 그림은 false 다.
 */
export function useCommitted(enabled = true) {
  const [done, setDone] = useState(false);
  useLayoutEffect(() => {
    if (enabled) setDone(true);
  }, [enabled]);
  return done;
}
