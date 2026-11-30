/**
 * 컴포넌트 계약 — `src/<분류>/<이름>.contract.json` 의 모양. 정본 스키마는 `web/ui/contract.schema.json`
 * (테스트가 모든 계약을 그 스키마로 검사한다). 웹 구현이 아니라 이 계약이 기준이고, iOS·Android 는 같은 계약을 보고 만든다.
 * 크기 단위는 pt (= 웹 px = Android dp). props 의 type 에는 웹 전용 타입을 쓰지 않는다 (slot · icon · action · event …).
 */
export interface ComponentContract {
  name: string;
  category: string;
  summary: string;
  /** 부분 이름 — 세 플랫폼이 같은 이름으로 부른다 */
  anatomy: { name: string; description: string }[];
  props: { name: string; type: string; default?: string; required?: boolean; description: string }[];
  variants?: { name: string; values: string[]; description?: string }[];
  states: { id: string; name: string; description: string; tokens?: string[] }[];
  sizes?: { name: string; height: number; description?: string }[];
  /** 쓰는 토큰 (점 경로). 빌드된 토큰 목록에 있어야 한다 */
  tokens: string[];
  motion: { trigger: string; pattern: string; tokens: string[]; reduced: string }[];
  haptics: { trigger: string; token: string }[];
  /** 누르기 말고 다른 손짓과 그 대체 수단. gesture 는 tap · longPress · drag · swipe · pinch (JSON import 가 문자열로 넓히므로 값은 스키마 테스트가 본다) */
  gestures?: { gesture: string; action: string; alternative: string }[];
  a11y: { role: string; label: string; keyboard: string[]; minTouch: number; largeText: string; notes?: string[] };
  platform: { web: string; swiftui: string; compose: string; notes?: string[] };
}
