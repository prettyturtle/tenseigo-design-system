# iOS (SwiftUI) — 준비 중

[English](README.md) | 한국어

SwiftUI 부품(모듈 `TenseigoUI`)이 들어올 자리입니다. 아직 코드는 없습니다.

- 색·글자·간격·움직임 값은 `tokens/` 가 만드는 `Tokens.swift` 를 씁니다(`pnpm --filter @tenseigo/design-tokens build` → `tokens/dist/Tokens.swift`).
- 부품의 모양·상태·접근성은 웹과 같은 계약 파일(`web/ui/src/<분류>/<이름>.contract.json`)을 기준으로 만듭니다. 목표 API 는 문서 사이트 각 부품 페이지의 SwiftUI 예제에 있습니다.
- Swift Package Manager 는 저장소 맨 위의 `Package.swift` 만 읽습니다. 코드를 넣을 때 맨 위에 `Package.swift` 를 두고 대상 경로를 `ios/Sources/...` 로 가리킵니다.
