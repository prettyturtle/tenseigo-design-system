---
'@tenseigo/ui': minor
'@tenseigo/design-tokens': minor
---

SwiftUI ChatThread 에 말마다 plain · plainRuby(TChatMessage.plain · plainRuby)와 대화의 plainRuby 를, SpeakerBubble 에 plainRuby 를 더했습니다 — 웹 0.9.0 과 같습니다. 글 그대로인 줄 안의 `{漢字|かんじ}` 만 후리가나로 그리고, 후리가나가 든 줄만 위가 늘어납니다. VoiceOver 는 글 전체를 한 번에 읽고, 후리가나 조각의 한자만 일본어 음성으로 읽습니다. 주지 않으면 지금과 같습니다.

ChatThread 대사 줄 안의 후리가나 대사(TRubyText)가 VoiceOver 에서 글자마다 따로 읽히던 것도 고쳤습니다.
