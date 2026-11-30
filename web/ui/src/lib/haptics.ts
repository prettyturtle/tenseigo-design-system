import { haptic as tokens, type HapticName } from '@tenseigo/design-tokens';

export type { HapticName };

/**
 * 진동 (haptic.* 토큰). 웹은 지원 기기에서만 navigator.vibrate 로 흉내 내고, 패턴이 없거나 API 가 없으면 아무것도 하지 않는다.
 * iOS·Android 는 토큰의 ios · android 이름(UINotificationFeedbackGenerator · HapticFeedbackConstants)을 쓴다.
 */
export function haptic(name: HapticName): void {
  const pattern = tokens[name]?.web;
  if (!pattern || typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return;
  // 사용자가 아직 한 번도 누르지 않은 페이지에서 부르면 크롬이 콘솔 오류를 남긴다 — 그때는 건너뛴다
  if ((navigator as Navigator & { userActivation?: { hasBeenActive: boolean } }).userActivation?.hasBeenActive === false) return;
  try {
    navigator.vibrate(pattern);
  } catch {
    /* 사용자 동작 없이 부르면 막는 브라우저가 있다 — 진동은 보조라 조용히 넘긴다 */
  }
}
