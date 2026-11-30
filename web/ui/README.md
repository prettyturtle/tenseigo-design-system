# @tenseigo/ui

Tenseigo 디자인 시스템의 React 부품입니다. React 19 + Tailwind CSS v4 용이고, 부품 하나가 파일 하나라 하위 경로로 하나씩 가져다 씁니다.

```sh
npm install @tenseigo/ui @tenseigo/design-tokens
```

```css
/* 앱의 진입 CSS */
@import "tailwindcss";
@import "@tenseigo/design-tokens/theme.css";
@import "@tenseigo/ui/styles.css";
```

```tsx
import { Button } from '@tenseigo/ui/actions/Button';
import { ThemeProvider } from '@tenseigo/ui/theme/ThemeProvider';

<ThemeProvider>
  <Button>계속하기</Button>
</ThemeProvider>;
```

- 문서 사이트(모든 부품 · 예제 · 변경 기록): https://prettyturtle.github.io/tenseigo-design-system/
- 설정 전체(글꼴 · Next.js · 밝기/계절/밀도 · 다국어 문구): https://github.com/prettyturtle/tenseigo-design-system#readme
- 디자인 정본: 이 패키지의 `DESIGN.md` — 원칙 · 토큰 표 · 움직임 · 부품 명세 (`node_modules/@tenseigo/ui/DESIGN.md`)

MIT
