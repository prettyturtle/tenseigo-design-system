---
'@tenseigo/ui': minor
'@tenseigo/design-tokens': minor
---

SwiftUI 부품이 웹 0.5.0 의 개선 요청 #13 · #14 반영분을 따라왔습니다.

- TTabs 에 `panelHeight: .selected` — 고른 패널 높이만 차지하고, 탭을 바꾸면 높이가 gentle 스프링으로 따라가며 새 패널이 투명도로 나타납니다(동작 줄이기면 높이는 바로). 고른 패널 하나만 그리므로 패널 안 상태는 패널 밖(@State)에 둡니다. 주지 않으면 지금처럼 가장 긴 패널 높이입니다.
- TWordEntry 에 `lang` — 일본어가 아닌 표현은 후리가나 없이 글자 그대로, 표시 · 품사 / 표현 / 발음 / 뜻 / 설명을 쌓고 뒤 칸에는 듣기만 둡니다. 표현에는 화면 읽기 언어(languageIdentifier)가 붙습니다. 주지 않으면 지금 그대로입니다.
