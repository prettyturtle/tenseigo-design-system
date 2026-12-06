---
'@tenseigo/ui': patch
'@tenseigo/design-tokens': patch
---

SwiftUI 실기기(iOS 26 이후) 고침 — API 는 그대로입니다.

- `TPopover`(그리고 `THelpTip` · `TWordEntry` · `TActionSheet` 의 말풍선 · `TNotificationCenter`)를 시스템 팝오버 대신 직접 그립니다. iOS 26 부터 시스템이 둥근 패널 대신 자기 유리 면과 부풀어 오르는 움직임으로 그리던 것을, 계약의 면 · 움직임(트리거 쪽 4pt · 0.96 → 1, 닫힘은 흐려짐)으로 되돌렸습니다. 바깥은 손이 닿는 순간 닫히고, 열린 동안 VoiceOver 는 패널 안과 「닫기」만 읽습니다.
- `TMultiSelect` · `TDatePicker` · `TTimePicker` · `TTreeSelect` · `TCascader` 의 칸 겹침이 웹처럼 칸 앞쪽 아래에 붙고(폭은 칸 폭 이상 내용만큼), 투명도 + 4pt 로 열립니다. 열린 채 칸이 자라거나 화면이 돌면 자리를 다시 잡습니다.
- `TTabBar` 가 화면 키보드가 떠 있는 동안 접혀, 키보드 위로 따라 올라오지 않습니다(시스템 탭 막대와 같다).
- `TTextField` 비밀번호 칸을 바깥 `.focused(_:equals:)` 로 고르면(이메일 칸의 `onNext` 등) 초점이 숨은 칸으로 가서 키보드만 뜨고 칸은 비어 있던 것을 고쳤습니다.
