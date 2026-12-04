---
'@tenseigo/ui': minor
'@tenseigo/design-tokens': minor
---

SwiftUI 부품이 웹 0.3.0 의 개선 요청 #9–#11 반영분을 따라왔습니다.

- `TChatComposer(variant: .box)` — 앞 도구(`leading`) · 칸 · 뒤 도구(`trailing`) · 주 버튼을 한 상자에 담고, 글이 길어지거나 도구가 많으면 위 칸 / 아래 도구 줄로 바뀝니다(gentle 스프링, 동작 줄이기면 바로). 주 버튼은 칸이 비면 음성 모드(`onVoiceMode`), 글이 있으면 보내기, 답하는 중(`responding`)이면 정지(`onStop`)입니다.
- `TInlineEdit(isEditing:, onEditingChange:)` — 앱이 편집을 열고 닫고, 끝난 방법(`TInlineEditReason` start · save · cancel · blur)을 받습니다.
- `TChatThread(animateNew:)` — 새 말이 아래에서 차례로 올라옵니다. `TChatMessage(pending: .sending | .listening)` 은 말풍선 바탕 · 대사 글자만 옅게 그리고 상태를 읽어 주며, `rowModifier` 로 앱이 줄을 꾸밉니다.
- `TSpeakerBubble(faded:)` — 바탕 · 대사 글자만 `TenseigoState.pending` 만큼 옅게.
- `TChatMessage(transient:)` — 웹 0.4.0 #12 를 따라왔습니다. 맨 끝 뼈대 같은 임시 줄은 새 말 판정의 기준점이 아니고, 「새 메시지 보기」는 임시 줄을 빼고 견줍니다. 임시 줄은 화면 읽기에서 숨깁니다.
- `TChatThread` 가 위 막대가 있는 화면에서 맨 아래를 맨 아래로 알아봅니다 — 전에는 위 막대 높이만큼 멀다고 봐서 새 말이 와도 따라 내려가지 않고 「새 메시지 보기」를 띄웠습니다.
