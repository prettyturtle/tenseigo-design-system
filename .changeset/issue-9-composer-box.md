---
'@tenseigo/ui': minor
---

ChatComposer 에 버튼을 품는 입력 상자 `variant="box"` 를 더했습니다. 테두리 상자 하나가 앞 도구(`leading`) · 칸 · 마이크와 뒤 도구(`mic` · `trailing`) · 주 버튼을 품고, 글이 줄을 바꾸거나 도구가 넘치면 위 칸 / 아래 도구 줄로 나뉘며 높이가 스프링으로 이어집니다. 주 버튼은 비어 있으면 「음성 모드 시작」(`onVoiceMode`), 글이 있으면 「보내기」, 상대가 답하는 중이면 「답변 정지」(`responding` · `onStop`)로 바뀌고, 이 두 상태는 기본 모양에서도 씁니다. 새 속성을 주지 않으면 지금 모양 그대로입니다. 문구 사전에 `composerVoiceMode` · `composerStop`(한국어 · 일본어)을 더했습니다.
