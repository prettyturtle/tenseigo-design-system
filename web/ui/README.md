# @tenseigo/ui

English | [한국어](https://github.com/prettyturtle/tenseigo-design-system/blob/main/web/ui/README.ko.md)

React components for the Tenseigo design system. Built for React 19 + Tailwind CSS v4; one component per file, imported one at a time by subpath.

```sh
npm install @tenseigo/ui @tenseigo/design-tokens
```

```css
/* your app's entry CSS */
@import "tailwindcss";
@import "@tenseigo/design-tokens/theme.css";
@import "@tenseigo/ui/styles.css";
```

```tsx
import { Button } from '@tenseigo/ui/actions/Button';
import { ThemeProvider } from '@tenseigo/ui/theme/ThemeProvider';

<ThemeProvider>
  <Button>Continue</Button>
</ThemeProvider>;
```

- Docs site (every component · examples · changelog): https://prettyturtle.github.io/tenseigo-design-system/
- Full setup (fonts · Next.js · brightness/season/density · localized UI text): https://github.com/prettyturtle/tenseigo-design-system#readme
- Design source of truth: `DESIGN.md` in this package — principles · token tables · motion · component specs (`node_modules/@tenseigo/ui/DESIGN.md`)
- AI agent guide: `AI-GUIDE.md` in this package — add its one connection line to your app's AGENTS.md or CLAUDE.md and agents will reach for these components first (`node_modules/@tenseigo/ui/AI-GUIDE.md`)

MIT
