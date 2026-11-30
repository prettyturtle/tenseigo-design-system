import type { Season } from '@tenseigo/design-tokens';
import { useTheme } from '@tenseigo/ui/theme/ThemeProvider';
import { useEffect, useState } from 'react';

// 모드 조합의 색 변수는 공유 부품 lib 에 있다 (백오피스 미리보기도 쓴다)
export { modeVars } from '@tenseigo/ui/lib/modeVars';

export const SEASON_INFO: { id: Season; ko: string; ja: string; months: string }[] = [
  { id: 'spring', ko: '봄', ja: '春', months: '3–5월' },
  { id: 'summer', ko: '여름', ja: '夏', months: '6–8월' },
  { id: 'autumn', ko: '가을', ja: '秋', months: '9–11월' },
  { id: 'winter', ko: '겨울', ja: '冬', months: '12–2월' },
];

/** <html> 에 걸린 토큰 CSS 변수의 지금 값 (모드가 바뀌면 다시 읽는다) */
export function useRootVars(names: readonly string[]): Record<string, string> {
  const { theme, season, density } = useTheme();
  const [vals, setVals] = useState<Record<string, string>>({});
  const key = names.join('|');
  useEffect(() => {
    const cs = getComputedStyle(document.documentElement);
    setVals(Object.fromEntries(key.split('|').map((n) => [n, cs.getPropertyValue(n).trim()])));
  }, [key, theme, season, density]);
  return vals;
}
