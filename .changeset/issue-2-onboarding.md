---
'@tenseigo/ui': patch
'@tenseigo/design-tokens': patch
---

ThemeProvider 에 준 밀도(defaults.density)와 실제로 그린 밀도가 다르면 개발 모드에서 콘솔 경고를 냅니다. 관리 화면 앱은 첫 화면 스크립트(`makeThemeInitScript({ density: 'admin' })`)와 `ThemeProvider` 둘 다에 같은 밀도를 줍니다. Vite 로 빌드한 운영 화면에서 DataTable 의 개발용 경고가 나오던 문제도 고쳤습니다. 함께 실린 DESIGN.md 에 로고 · 파비콘 범위, 「학습 화면 규칙」 표시, 그림 카드 격자 규칙을 더했습니다.
