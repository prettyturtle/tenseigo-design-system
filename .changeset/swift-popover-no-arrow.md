---
'@tenseigo/ui': patch
'@tenseigo/design-tokens': patch
---

SwiftUI `TPopover`(그리고 이를 쓰는 `THelpTip` · `TDatePicker` · `TTimePicker` · `TMultiSelect` · `TWordEntry`)가 시스템 말풍선의 꼭지 없이 웹 Popover 와 같은 둥근 패널(surfaceRaised · 테두리 · radius.lg · 그림자, 트리거에서 8 떨어짐)로 열립니다. 위아래 뒤집기 규칙도 웹과 같습니다. 패널 내용은 트리거 자리의 환경(앱이 넣은 값 포함)을 그대로 받습니다. API 는 그대로입니다.
