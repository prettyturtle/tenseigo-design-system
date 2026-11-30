# Tenseigo 디자인 시스템

한국어·일본어 학습 앱 **Tenseigo** 를 만들며 다듬은 디자인 시스템입니다. 계절마다 바뀌는 색, 후리가나가 붙는 일본어 글자, 손에 닿는 움직임을 토큰 하나에서 웹·iOS·Android 로 내보내는 것을 목표로 합니다.

- **토큰** — 색·글자·간격·모서리·그림자·움직임을 DTCG JSON 한 곳에 두고, CSS 변수·Tailwind v4 테마·JS·Swift·Kotlin 으로 만듭니다.
- **React 부품 210여 개** — 버튼·입력칸·대화창부터 후리가나 글자(RubyText)·도장·학습 카드·관리 화면(백오피스) 표까지. 부품 하나가 파일 하나입니다.
- **모드 세 겹** — 밝기(light · dark) × 계절(봄 · 여름 · 가을 · 겨울) × 밀도(app · site · admin). 모든 조합에서 글자 대비 4.5 이상을 빌드가 검사합니다.
- **부품 계약** — 부품마다 `*.contract.json` 에 부분 이름·속성·상태·접근성·SwiftUI/Compose 구현 기준을 적어, 세 플랫폼이 같은 UI/UX 를 냅니다.

| | 주소 |
|---|---|
| **디자인 시스템 가이드** (문서 사이트) | https://prettyturtle.github.io/tenseigo-design-system/ — 모든 부품을 직접 누르고 입력해 보고, 밝기·계절·밀도를 바꿔 가며 볼 수 있습니다 |
| **예제 사이트** (demo) | https://prettyturtle.github.io/tenseigo-design-system/demo/ — npm 에서 받은 패키지로 만든 5페이지 소개 사이트. 코드는 [`demo/web`](./demo/web) |

| 패키지 | 내용 |
|---|---|
| [`@tenseigo/ui`](https://www.npmjs.com/package/@tenseigo/ui) | React 19 부품 · 도우미 훅 · 공통 CSS |
| [`@tenseigo/design-tokens`](https://www.npmjs.com/package/@tenseigo/design-tokens) | 토큰 — CSS 변수, Tailwind v4 `@theme`, JS 값, Swift, Kotlin |

## 필요한 것

- **React 19** 이상 (`react`, `react-dom`)
- **Tailwind CSS v4** — 부품이 Tailwind 클래스로 그려지므로 반드시 필요합니다. v3 는 지원하지 않습니다.
- 브라우저: 최근 2년 안의 Chrome · Safari · Firefox (`popover`, `:focus-visible`, CSS `@layer` 를 씁니다)
- TypeScript 를 쓰면 `tsconfig` 의 `skipLibCheck: true`(Vite · Next 기본값)를 둡니다. 부품이 쓰는 motion 13.5 의 타입 파일이 `@types/react` 19.3 과 맞지 않는 곳이 있어, 라이브러리 타입까지 검사하면 motion 쪽에서 오류가 납니다.

## 설치

```sh
npm install @tenseigo/ui @tenseigo/design-tokens
# pnpm add @tenseigo/ui @tenseigo/design-tokens
```

`@tenseigo/ui` 가 토큰 패키지에 기대지만, 앱 CSS 에서 토큰 파일을 직접 가져오므로 두 패키지를 함께 설치합니다.

### 1. CSS 세 줄

앱의 진입 CSS(예: `src/index.css`, Next 의 `app/globals.css`) 맨 위에 이 순서로 둡니다.

```css
@import "tailwindcss";
@import "@tenseigo/design-tokens/theme.css";
@import "@tenseigo/ui/styles.css";
```

- `theme.css` 가 토큰을 Tailwind 테마로 올립니다. 이제 `bg-surface`, `text-text-muted`, `rounded-lg`, `shadow-2`, `duration-fast`, `ease-standard` 같은 클래스를 앱에서도 씁니다.
- `styles.css` 가 모드 변형(`dark:` · `reduced:` · `admin:`)과 공통 유틸리티(`pressable` · `hit-area` …)를 더하고, **부품 안의 클래스를 Tailwind 가 훑도록 스스로 알립니다.** 따로 `@source` 줄을 적지 않아도 됩니다.

> 이 방식은 부품 전체의 클래스를 만들어 CSS 가 160KB(gzip 26KB) 안팎이 됩니다. 쓰는 부품만 남기고 싶으면 `@tenseigo/ui/styles.css` 대신 저장소의 `web/ui/src/styles.css` 와 같은 내용을 앱에 두고 `@source "../node_modules/@tenseigo/ui/dist/actions";` 처럼 필요한 분류만 가리킵니다.

### 2. 글꼴

부품은 Pretendard(한글) · Noto Sans JP(일본어)를 기준으로 그립니다. 가장 빠른 시작은 CDN 입니다.

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css" />
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@400;500;700&display=swap" />
```

실제 서비스라면 쓰는 글자만 잘라(서브셋) 자기 서버에 두고 미리 불러오기를 겁니다. 방법은 [`DESIGN.md`](./DESIGN.md) 3장 「글꼴 불러오기」에 있습니다. 두 글꼴 모두 SIL OFL 1.1 입니다.

### 3. 첫 부품

```tsx
import { Button } from '@tenseigo/ui/actions/Button';
import { Toaster, toast } from '@tenseigo/ui/feedback/Toast';
import { ThemeProvider } from '@tenseigo/ui/theme/ThemeProvider';

export function App() {
  return (
    <ThemeProvider>
      <Button onClick={() => toast('저장했어요')}>저장하기</Button>
      {/* 전역 토스트는 앱 뿌리에 하나 */}
      <Toaster />
    </ThemeProvider>
  );
}
```

부품은 **하위 경로로 하나씩** 가져옵니다 — `@tenseigo/ui/<분류>/<이름>`. 한꺼번에 내보내는 입구(`@tenseigo/ui`)는 일부러 두지 않습니다. 분류는 `actions` `inputs` `feedback` `overlays` `navigation` `data-display` `learning` `stamps` `marketing` `backoffice` 이고, 부품마다 정확한 가져오기 줄은 문서 사이트 각 페이지 맨 위에 있습니다.

## 프레임워크별 설정

### Vite (브라우저에서만 그리는 앱)

밝기·계절을 저장해 두면 첫 화면이 그려지기 전에 `<html>` 에 걸어야 화면이 번쩍이지 않습니다. `index.html` `<head>` 에 첫 화면 스크립트를 넣습니다.

```ts
// vite.config.ts
import tailwindcss from '@tailwindcss/vite';
import { themeInitScript } from '@tenseigo/ui/lib/themeInit';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    { name: 'theme-init', transformIndexHtml: () => [{ tag: 'script', children: themeInitScript, injectTo: 'head-prepend' }] },
  ],
});
```

### Next.js (App Router)

설정 없이 그대로 씁니다 — 배포물이 JS + `.d.ts` 이고 부품 파일마다 `'use client'` 가 붙어 있어, 서버 부품(Server Component)에서 바로 가져다 써도 됩니다. `transpilePackages` 도 필요 없습니다.

```tsx
// app/layout.tsx
import { themeInitScript } from '@tenseigo/ui/lib/themeInit';
import { ThemeInitScript } from '@tenseigo/ui/theme/ThemeInitScript';
import { ThemeProvider } from '@tenseigo/ui/theme/ThemeProvider';
import './globals.css';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // 첫 화면 스크립트가 <html> 의 data-theme 등을 미리 바꾸므로 이 경고 하나만 끈다
    <html lang="ko" suppressHydrationWarning>
      <head>
        <ThemeInitScript script={themeInitScript} />
      </head>
      <body>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
```

서버가 첫 그림부터 사용자의 밝기·계절로 그리게 하려면 `ThemeProvider` 의 `cookie`(상태를 쿠키에 적기)와 `initial`(서버가 `parseThemeCookie` 로 읽은 값)을 함께 씁니다. 서버 그림과 브라우저 첫 그림이 글자 하나까지 같아져 하이드레이션 경고가 나지 않습니다.

## 밝기 · 계절 · 밀도

`ThemeProvider` 가 세 가지 모드를 `<html>` 의 `data-theme` · `data-season` · `data-density` · `data-motion` 에 겁니다. 토큰 변수가 이 속성을 보고 값을 바꾸므로, 부품도 앱 화면도 따로 할 일이 없습니다.

| 모드 | 값 | 기본값 |
|---|---|---|
| 밝기 | `light` · `dark` | OS 설정 |
| 계절 | `spring` · `summer` · `autumn` · `winter` — 강조색과 배경 색감이 바뀝니다 | 오늘 날짜의 계절 |
| 밀도 | `app`(학습 앱) · `site`(소개 사이트) · `admin`(관리 화면 — 촘촘하고 튕김 없음) | `app` |
| 동작 줄이기 | `reducedMotion: true` 면 이동·확대 대신 투명도만 | OS 설정 |

```tsx
import { useTheme } from '@tenseigo/ui/theme/ThemeProvider';
import { ThemeToggle } from '@tenseigo/ui/actions/ThemeToggle';

function Settings() {
  const { season, setSeason, setDensity } = useTheme();
  return (
    <>
      <ThemeToggle />
      <button onClick={() => setSeason('winter')}>겨울로 ({season})</button>
    </>
  );
}

// 관리 화면처럼 밀도가 정해진 앱은 기본값으로
<ThemeProvider defaults={{ density: 'admin' }}>…</ThemeProvider>
```

앱 화면의 클래스도 모드를 따라갑니다. `dark:` (어두울 때), `reduced:` (동작 줄이기), `admin:` (관리 밀도) 변형을 씁니다.

## 토큰

색·간격 값을 직접 쓰지 않고 토큰 클래스를 씁니다.

| 무엇 | 쓰는 법 |
|---|---|
| 색 | `bg-bg` `bg-surface` `bg-surface-2` `text-text` `text-text-muted` `text-accent-strong` `bg-accent-soft` `border-border` `bg-correct-soft` … |
| 글자 | `text-display` `text-title` `text-headline` `text-body` `text-label` `text-caption` — 크기·줄 높이·굵기·자간이 함께, 밀도에 따라 바뀝니다. 일본어 한 줄은 `text-ja-line` |
| 간격 | `p-4` = 16px (4px 눈금: 0 1 2 3 4 5 6 8 10 12 16) |
| 모서리 · 그림자 | `rounded-sm/md/lg/xl/full` · `shadow-1/2/3` |
| 시간 · 곡선 | `duration-instant/fast/base/slow/deliberate` · `ease-standard/enter/exit/emphasized` · 스프링 `spring-snappy/gentle/bouncy` |
| 부품 토큰 | `bg-(--button-primary-bg)` 처럼 CSS 변수로 |

CSS 변수만 필요하면(Tailwind 없이 쓰는 페이지 등) `@tenseigo/design-tokens/tokens.css` 를 가져옵니다. 자바스크립트에서 값이 필요하면 —

```ts
import { motion, modes, tokens } from '@tenseigo/design-tokens';

motion.spring.app.bouncy; // 밀도별 스프링 값 (Motion 라이브러리에 그대로)
motion.duration.fast;     // ms
modes.seasons;        // ['spring', 'summer', 'autumn', 'winter']
```

React 안에서 스프링은 `useMotionTokens()`(`@tenseigo/ui/lib/motion`)가 밀도·동작 줄이기를 알아서 따릅니다. 네이티브 앱은 `@tenseigo/design-tokens/swift`(`Tokens.swift`) · `@tenseigo/design-tokens/kotlin`(`Tokens.kt`)을 씁니다.

## 다국어 문구

부품 안에 들어 있는 기본 문구(「닫기」, 「더 보기」, 날짜 선택의 요일 …)는 **한국어 · 일본어** 사전으로 들어 있습니다. 기본은 한국어입니다.

```tsx
import { UiTextProvider } from '@tenseigo/ui/theme/UiTextProvider';

// 일본어 화면
<UiTextProvider locale="ja">…</UiTextProvider>

// 몇 문구만 바꾸기
<UiTextProvider locale="ko" messages={{ ui: { close: '그만 보기' } }}>…</UiTextProvider>
```

다른 언어는 `defineUiMessages({ ui, learn, status, stamps })`(`@tenseigo/ui/lib/uiText`)로 사전 전체를 만들어 `messages` 로 넘깁니다. 키가 하나라도 빠지면 타입 오류가 나서 빠뜨리지 않습니다. 날짜·숫자는 부품이 언어와 시간대를 정해 그리므로 서버와 브라우저 그림이 같습니다.

## 버전과 업데이트

[유의적 버전](https://semver.org/lang/ko/)을 따르고, 두 패키지는 **늘 같은 번호로 함께** 나갑니다. 아직 0.x 라서 —

- **patch**(0.1.**x**)는 고침만 합니다. 그냥 올려도 됩니다.
- **minor**(0.**x**.0)는 쓰는 쪽 코드를 고쳐야 하는 변경이 들어갈 수 있습니다. 그런 버전에는 반드시 「이전 버전에서 올리는 법」을 적습니다.
- 1.0 이후에는 깨지는 변경을 major 로만 냅니다.

무엇이 바뀌었고 어떻게 올리는지는 **[문서 사이트 「변경 기록」](https://prettyturtle.github.io/tenseigo-design-system/changelog)** 에 버전별로 있습니다. 패키지마다 `CHANGELOG.md` 도 함께 나갑니다.

## 저장소 구조

```
DESIGN.md          디자인 시스템 정본 — 원칙 · 토큰 표 · 움직임 · 부품 명세 · 화면 규칙
docs/              글쓰기 가이드 · 용어집 · 시안(design/)
tokens/            @tenseigo/design-tokens — 세 플랫폼 공용 토큰 원본과 빌드
site/              문서 사이트 (GitHub Pages)
web/ui/            @tenseigo/ui — React 부품
demo/web/          예제 사이트 — npm 에서 받은 패키지로 만든 소개 사이트 (따로 노는 앱)
ios/               SwiftUI 부품 (준비 중)
android/           Jetpack Compose 부품 (준비 중)
```

디자인 원칙과 부품을 만드는 규칙은 [`DESIGN.md`](./DESIGN.md), 화면 글을 쓰는 규칙은 [`docs/writing-guide.md`](./docs/writing-guide.md) 와 [`docs/glossary.md`](./docs/glossary.md) 에 있습니다.

## 기여

개발 환경, 부품을 더하는 법, 릴리스 절차는 [`CONTRIBUTING.md`](./CONTRIBUTING.md) 에 있습니다.

## 라이선스

코드는 [MIT](./LICENSE). 문서 사이트와 예제가 불러오는 글꼴(Pretendard · Noto Sans JP · Google Sans)은 각자의 SIL Open Font License 1.1 을 따릅니다. 문서 사이트의 인물 그림·소리·영상은 예제 자료라 npm 패키지에 들어 있지 않습니다.
