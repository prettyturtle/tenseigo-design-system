---
'@tenseigo/ui': minor
'@tenseigo/design-tokens': minor
---

SwiftUI 패키지에 모드를 정하는 `.tenseigo(theme:season:density:reduceMotion:language:)` 와 화면에서 읽는 `@Environment(\.tenseigo)`(`ts.colors` · `ts.type` · `ts.springs` · `ts.elevation`)가 생겼습니다. 정하지 않은 값은 바깥 `.tenseigo` 를, 그것도 없으면 기기(다크 모드 · 오늘 달 · 동작 줄이기 · 언어)를 따릅니다(화면 종류는 앱 `.app`). 창(상태 표시줄 · 알림창) 밝기는 맨 바깥 `.tenseigo` 가 밝기를 정했을 때만 맞추고, 앱이 직접 건 `.preferredColorScheme` 은 지우지 않습니다. 이를 위해 `Tokens.swift` 의 색 · 글자 · 그림자 · 스프링 묶음이 `Sendable` 이 되었습니다. 계절 페이지에 앱에서 모드를 정하는 법을 더했습니다.
