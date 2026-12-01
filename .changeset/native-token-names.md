---
'@tenseigo/ui': minor
'@tenseigo/design-tokens': minor
---

부품 계약의 SwiftUI · Compose 메모가 실제 토큰 이름을 씁니다. 없는 이름 `TenseigoColor` · `TenseigoType` · `TenseigoFont` · `TenseigoTokens.socialButton*` 은 환경 값(SwiftUI `ts.colors` · `ts.type` · `ts.springs`, Compose `Tenseigo.colors` · `Tenseigo.type`)과 부품 토큰(`TenseigoComponent.SocialButton`)으로, 글자는 `.font(...)` 대신 `.tenseigoText(...)` 로 고쳤습니다. 이름 규칙은 DESIGN.md 「이름 규칙」에 있습니다.

네이티브 토큰도 이 규칙에 맞췄습니다. `Tokens.kt` 의 글자 묶음(`TenseigoTypeScale`)은 자체 타입 대신 Compose `TextStyle` 을 담아 `style = Tenseigo.type.body` 로 바로 씁니다(`TenseigoTextStyle` 은 없어졌습니다). `Tokens.swift` 의 `TenseigoFontFamily` 는 `sans` · `jp` · `mono` 세 경우를 가진 열거형이 되었고, 글꼴 이름 목록은 `.names` 로 읽습니다.
