# Android (Jetpack Compose) — 준비 중

[English](README.md) | 한국어

Compose 부품(패키지 `app.tenseigo.ui`)이 들어올 자리입니다. 아직 코드는 없습니다.

- 색·글자·간격·움직임 값은 `tokens/` 가 만드는 `Tokens.kt` 를 씁니다(`pnpm --filter @tenseigo/design-tokens build` → `tokens/dist/Tokens.kt`).
- 부품의 모양·상태·접근성은 웹과 같은 계약 파일(`web/ui/src/<분류>/<이름>.contract.json`)을 기준으로 만듭니다. 목표 API 는 문서 사이트 각 부품 페이지의 Compose 예제에 있습니다.
