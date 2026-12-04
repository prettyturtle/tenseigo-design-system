---
'@tenseigo/ui': minor
'@tenseigo/design-tokens': minor
---

SwiftUI 부품이 웹 0.6.0 의 개선 요청 #15 – #18 반영분을 따라왔습니다.

- TChatComposer 에 `refocusOnSend`(`.always` 기본 · `.never` · `.auto`) — `.never` 면 칸에 커서가 있을 때 보낸 뒤 커서를 빼 키보드를 내리고, `.auto` 면 하드웨어 키보드를 쓸 때만 칸에 둡니다. 키보드로 보내기 버튼 · 칩을 눌러 보냈으면 어느 값이든 칸으로 돌아가고, 앱이 onSend 에서 옮긴 포커스는 그대로 둡니다. 꺼졌던 칸이 다시 켜질 때의 autoFocus 도 이 값을 따릅니다. 주지 않으면 손가락으로 쓰는 동작은 지금 그대로이고, 하드웨어 키보드로 보내기 버튼 · 칩에 포커스를 옮겨 보냈을 때만 이제 칸으로 돌아갑니다(전에는 꺼진 버튼에서 포커스가 사라졌습니다).
- TMicButton 에 `size`(`.sm` 40 · `.md` 56 · `.lg` 72, 기본 `.lg`) — 고리 자리 · 아이콘 · 안내 간격이 함께 바뀌고, `.sm` 도 누르는 영역은 44 입니다. 토큰 Tokens.swift 에 `TenseigoComponent.MicButton.sizeMd · sizeSm · ringRoomMd · ringRoomSm` 이 생겼습니다.
- SwipeActions 고른 줄 · 테마 「시스템 설정」은 부품을 바꾸지 않고 쓰는 법을 문서와 계약에 적었습니다 — 고른 줄은 `TListItem(..., selected: true)` 가 행 전체에 고른 바탕을 깔고, 시스템 설정은 `.tenseigo(theme: nil)` 이며 TThemeToggle 에는 지금 보이는 밝기(`ts.theme`)를 넘깁니다.
