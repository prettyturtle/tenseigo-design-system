'use client';
import { useSyncExternalStore } from 'react';

const never = () => () => {};

/**
 * 하이드레이션이 끝났는가. 서버와 브라우저의 첫 그림에서는 false, 그 직후 true — 브라우저에만 있는 값(지금 시각·기기 시간대·OS)은
 * 이것이 true 일 때만 그림에 쓴다. 그러면 서버가 그린 첫 화면과 브라우저의 첫 화면이 늘 같다.
 */
export const useHydrated = () => useSyncExternalStore(never, () => true, () => false);
