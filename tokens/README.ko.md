# @tenseigo/design-tokens

[English](https://github.com/prettyturtle/tenseigo-design-system/blob/main/tokens/README.md) | 한국어

Tenseigo 디자인 시스템의 토큰입니다. DTCG JSON 원본 하나에서 CSS 변수, Tailwind v4 `@theme`, JS 값, Swift, Kotlin 을 만듭니다. 밝기(light · dark) × 계절(봄 · 여름 · 가을 · 겨울) × 밀도(app · site · admin) 모든 조합의 글자 대비를 빌드가 검사합니다.

```sh
npm install @tenseigo/design-tokens
```

| 가져오는 곳 | 내용 |
|---|---|
| `@tenseigo/design-tokens/theme.css` | Tailwind v4 테마 — `@import "tailwindcss";` 다음에 |
| `@tenseigo/design-tokens/tokens.css` | CSS 변수만 (Tailwind 없이) |
| `@tenseigo/design-tokens` | JS 값 — `motion`, `modes`, `tokens`, `haptic`, `contrast` |
| `@tenseigo/design-tokens/tokens.json` | 전체 표 |
| `@tenseigo/design-tokens/swift` · `/kotlin` | `Tokens.swift` · `Tokens.kt` |

모드는 `<html>` 의 `data-theme` · `data-season` · `data-density` · `data-motion` 으로 바뀝니다. React 부품은 [`@tenseigo/ui`](https://www.npmjs.com/package/@tenseigo/ui), 토큰 표 전체는 문서 사이트 https://prettyturtle.github.io/tenseigo-design-system/foundations/color 에 있습니다.

MIT
