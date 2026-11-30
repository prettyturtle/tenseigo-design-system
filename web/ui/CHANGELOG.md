# @tenseigo/ui

## 0.1.3

### Patch Changes

- 3332493: 쓰는 앱의 AI 에이전트용 지침 `AI-GUIDE.md` 를 패키지에 싣습니다. 앱의 AGENTS.md · CLAUDE.md 에 `node_modules/@tenseigo/ui/AI-GUIDE.md` 를 따르라는 한 줄을 두면, 에이전트가 부품을 먼저 찾고 → 기존 부품으로 대신할 수 있는지 보고 → 그래도 없을 때만 직접 만듭니다. 개선 요청 이슈 초안은 쓸지 먼저 묻고(「앞으로 묻지 마」면 다시 묻지 않음), 개발자가 확인한 뒤에만 올립니다.
- Updated dependencies [3332493]
  - @tenseigo/design-tokens@0.1.3

## 0.1.2

### Patch Changes

- 406eaa3: ThemeProvider 에 준 밀도(defaults.density)와 실제로 그린 밀도가 다르면 개발 모드에서 콘솔 경고를 냅니다. 관리 화면 앱은 첫 화면 스크립트(`makeThemeInitScript({ density: 'admin' })`)와 `ThemeProvider` 둘 다에 같은 밀도를 줍니다. Vite 로 빌드한 운영 화면에서 DataTable 의 개발용 경고가 나오던 문제도 고쳤습니다. 함께 실린 DESIGN.md 에 로고 · 파비콘 범위, 「학습 화면 규칙」 표시, 그림 카드 격자 규칙을 더했습니다.
- Updated dependencies [406eaa3]
  - @tenseigo/design-tokens@0.1.2

## 0.1.1

### Patch Changes

- 8f2ff30: 문서 · 주석 · 부품 계약의 설명 글을 특정 앱에 묶이지 않은 말로 다듬었습니다. 부품의 모양 · 동작 · 이름은 그대로라 올리기만 하면 됩니다.
- e8227c4: @tenseigo/ui 에 디자인 정본(DESIGN.md)을 함께 싣습니다. 설치하면 `node_modules/@tenseigo/ui/DESIGN.md` 에서 원칙 · 토큰 표 · 움직임 · 부품 명세를 바로 읽을 수 있습니다.
- Updated dependencies [8f2ff30]
- Updated dependencies [e8227c4]
  - @tenseigo/design-tokens@0.1.1

## 0.1.0

### Minor Changes

- 첫 공개 배포. 디자인 시스템을 npm 으로 냅니다 — 부품은 파일마다 JS + .d.ts 로 빌드하고('use client' 유지), `@tenseigo/ui/styles.css` 가 부품 클래스를 스스로 Tailwind 에 알립니다. React 짝 의존성은 ^19. 워크스페이스로 원본을 쓰던 앱에서 올리는 법은 문서 사이트 「변경 기록」 0.1.0 을 봅니다.

### Patch Changes

- Updated dependencies
  - @tenseigo/design-tokens@0.1.0
