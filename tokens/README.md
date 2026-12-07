# @tenseigo/design-tokens

English | [한국어](https://github.com/prettyturtle/tenseigo-design-system/blob/main/tokens/README.ko.md)

Design tokens for the Tenseigo design system. A single DTCG JSON source generates CSS variables, a Tailwind v4 `@theme`, JS values, Swift and Kotlin. The build checks text contrast in every combination of brightness (light · dark) × season (spring · summer · autumn · winter) × density (app · site · admin).

```sh
npm install @tenseigo/design-tokens
```

| Import from | Contents |
|---|---|
| `@tenseigo/design-tokens/theme.css` | Tailwind v4 theme — right after `@import "tailwindcss";` |
| `@tenseigo/design-tokens/tokens.css` | CSS variables only (without Tailwind) |
| `@tenseigo/design-tokens` | JS values — `motion`, `modes`, `tokens`, `haptic`, `contrast` |
| `@tenseigo/design-tokens/tokens.json` | The full table |
| `@tenseigo/design-tokens/swift` · `/kotlin` | `Tokens.swift` · `Tokens.kt` |

Modes switch with `data-theme` · `data-season` · `data-density` · `data-motion` on `<html>`. React components are in [`@tenseigo/ui`](https://www.npmjs.com/package/@tenseigo/ui), and the full token tables are on the docs site at https://prettyturtle.github.io/tenseigo-design-system/foundations/color

MIT
