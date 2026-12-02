---
'@tenseigo/ui': patch
'@tenseigo/design-tokens': patch
---

SwiftUI 부품의 애니메이션이 부품 밖으로 새거나 겹치던 것을 고쳤습니다 — 시간 · 곡선 · 모양은 그대로입니다.

- `TAccordion` · `TTree` · `TTabs` · `TTabBar` · `TWizard` · `TAnswerLine`: 앱이 넘긴 값을 애니메이션과 함께 써서, 그 값을 읽는 앱의 다른 뷰(결과 글 · 탭 내용)까지 같이 움직이던 것. 이제 부품 모양만 움직이고 앱 값은 바로 바뀝니다(펼침으로 아래 내용이 밀리는 움직임은 그대로).
- `TBanner` · `TInlineAlert`(그리고 이를 쓰는 `TErrorSummary`): 앱이 `withAnimation` 으로 감싸지 않아도 부품이 스스로 접히고 펼쳐집니다. 감싸던 코드도 그대로 동작합니다.
- `TChoiceCard` · `TKanaCard` · `TMatchPairs` · `TSpeechResult` · `TSpeakerBubble`: 넓게 걸린 애니메이션이 글자 · 높이까지 움직이던 것을 바탕 · 테두리 · 투명도로 좁혔습니다.
- `TProgress` 모를 때 막대가 자리 잡는 중인 배치까지 되풀이해 흔들릴 수 있던 것, `TActionSheet` · 시트로 연 `TMenu` 의 누름 표시가 줄 내용까지 움직이던 것.
- `TTabs` 밑줄이 탭을 바꿀 때 튀고 바닥 선에 가려 흐리던 것, `.tLightbox` 넘기는 도중 다시 넘기면 꼬이던 것.
