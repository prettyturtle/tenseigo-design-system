---
'@tenseigo/ui': minor
'@tenseigo/design-tokens': minor
---

ChatThread 의 메시지에 `plain` 을 더했습니다. 한 대화 안에서 그 말만 일반 채팅 글(`true`) 또는 후리가나가 붙은 대사(`false`)로 그리고, 주지 않으면 지금처럼 대화의 `plain` 을 따릅니다. 대사 모양, `revealable` 기본값, 글 문단(`otherStyle="text"`) 모양이 모두 그 말의 값을 따르고 다른 말은 그대로입니다.

글 그대로인 줄 안의 `{漢字|かんじ}` 만 후리가나로 그리는 `plainRuby` 를 SpeakerBubble(`plain` 과 함께)과 ChatThread(대화 전체, 메시지마다 덮어쓰기)에 더했습니다. 나머지 글 · 줄바꿈 · 본문 크기는 그대로이고, 일본어(`lang="ja"` · 일본어 글꼴)는 후리가나 조각에만 붙습니다. 학습자가 직접 친 말처럼 `{ }` 를 글 그대로 보여야 하는 말에는 메시지 `plainRuby: false` 를 줍니다. 새 속성을 주지 않으면 지금 그림 그대로입니다.
