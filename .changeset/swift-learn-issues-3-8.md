---
'@tenseigo/ui': minor
'@tenseigo/design-tokens': minor
---

SwiftUI 학습 부품이 웹의 개선 요청 #3–#8 반영분을 따라왔습니다.

- `TChatThread` 에 `otherStyle: .text`(상대 말을 글 문단으로) · `showMeIdentity: false`(내 이름 · 얼굴 숨김) · `fitMine`(내 말풍선을 글 길이만큼) · `olderStatus` · `onLoadOlder`(위로 올려 앞쪽 대화 불러오기 — 앞에 붙여도 보던 자리를 지키고 「새 메시지 보기」를 띄우지 않음)를 더했습니다. `TChatMessage(continued:)` 는 같은 사람이 이어 말할 때 얼굴 · 이름 줄을 한 번만 그립니다.
- `TSpeakerBubble(identity:)` — `.show`(기본) · `.continued` · `.hidden`.
- `TAudioButton` 천천히 버튼 글자가 화면 언어를 따릅니다(한국어 「천천히」 · 일본어 「ゆっくり」). 화면 읽기도 그 글자의 언어로 읽습니다.
- `TChatComposer(autoFocus:, focused:)` — 앱이 입력칸에 포커스를 줍니다. autoFocus 는 다른 칸의 포커스를 빼앗지 않습니다.
- `TFlashcard(swipeHint:)` — 카드 아래 밀기 방향 안내(기본 꺼짐, 장식).
- `TLoadMore` 의 「다시 시도」가 누를 때마다 다시 부릅니다(웹과 같음).
