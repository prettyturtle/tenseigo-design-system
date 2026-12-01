---
'@tenseigo/ui': minor
'@tenseigo/design-tokens': minor
---

SwiftUI 패키지에 부품이 함께 쓰는 누름 · 포커스 고리 · 누르는 영역 · 진동 · 등장 도구가 생겼습니다. 누름 `TPressStyle`(instant 로 줄고 snappy 로 복귀, 관리 화면은 누름 겹, 동작 줄이기는 투명도만 — 웹 `pressable` 과 같음), 키보드 포커스 고리 `.tenseigoFocusRing(cornerRadius:)`(Button 처럼 포커스를 받는 부품에 건다), 작은 그림의 누르는 영역을 44 로 넓히는 `.tenseigoHitArea()`, haptic 토큰 진동 `.tenseigoHaptic(_:trigger:)`(바뀐 방향을 따지는 `when:` 도), 목록 등장 `.tenseigoAppear(index:)`(늦춤은 duration.slow 까지) 와 넣고 빼는 전환 `TRiseTransition` 입니다.
