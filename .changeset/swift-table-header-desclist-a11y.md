---
'@tenseigo/ui': patch
'@tenseigo/design-tokens': patch
---

SwiftUI Table 의 머리 칸 글이 좁은 표에서 말줄임으로 잘리던 것을 고쳤습니다(웹 whitespace-nowrap 과 같음) — 머리 글은 한 줄 그대로 두고, 넘치면 표가 넓어져 가로로 밉니다. DescriptionList 의 값은 VoiceOver 가 글로 읽습니다 — 값이 비어 「—」 만 보일 때 누르는 요소처럼 잡히던 것을 고쳤습니다.
