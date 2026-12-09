---
'@tenseigo/ui': minor
'@tenseigo/design-tokens': minor
---

SwiftUI 패키지에 웹과 같은 기본 문구 사전(한국어 · 일본어, `uiText.ts` 에서 만듦)이 들어가 화면에서 `ts.messages.ui.cancel` 처럼 읽고, `{n}` 자리는 `TenseigoMessages.fill(_:_:)`, 조사 자리(`{f:이/가}`)는 `fillJosa(_:_:)` 로 채웁니다. 웹 `fill` · `fillJosa` 는 넘긴 값의 자기 키만 봅니다(`{constructor}` 같은 자리가 물려받은 함수로 채워지던 것을 고침). 언어는 `.tenseigo(language:)` 를 따릅니다. 몇 개만 바꾸기와 새 언어 넣기는 아직 SwiftUI 에 없습니다.
