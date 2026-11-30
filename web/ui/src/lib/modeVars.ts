import { combos, tokens, type Density, type Season, type Theme } from '@tenseigo/design-tokens';
import type { CSSProperties } from 'react';

/**
 * 한 모드 조합의 색 토큰을 CSS 변수로 돌려준다. 토큰 CSS 는 <html> 의 data-* 만 보므로,
 * 화면 일부만 다른 계절·밝기로 보이려면 그 칸에 변수를 직접 덮어쓴다 (부품은 var(--color-*) 를 읽으니 그대로 따라온다).
 * 문서 사이트의 계절 견본, 백오피스의 학습 화면 미리보기(장면 날짜의 계절)가 쓴다.
 */
export function modeVars(theme: Theme, season: Season, density: Density = 'app'): CSSProperties {
  const values = combos.find((c) => c.theme === theme && c.season === season && c.density === density)?.values ?? {};
  const out: Record<string, string> = { colorScheme: theme };
  for (const [path, info] of Object.entries(tokens)) {
    if (path.startsWith('color.') && values[path] !== undefined) out[info.css] = String(values[path]);
  }
  return out as CSSProperties;
}

/** 3–5월 봄, 6–8월 여름, 9–11월 가을, 12–2월 겨울 — 계절 규칙의 정본 (ThemeProvider 의 seasonOf 가 쓰고, themeInit 스크립트의 같은 규칙은 테스트가 맞춰 본다) */
export function seasonOfMonth(month: number): Season {
  return month >= 3 && month <= 5 ? 'spring' : month >= 6 && month <= 8 ? 'summer' : month >= 9 && month <= 11 ? 'autumn' : 'winter';
}
