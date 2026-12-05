---
'@tenseigo/ui': minor
'@tenseigo/design-tokens': minor
---

SwiftUI TSpeechResult 에 누락 판정(`judge: .missing`)과 표 칸에 넣는 글자만 모양(`variant: .compact`)을 더했습니다. 누락은 바탕 없이 짧은 점선 테두리(borderInput)와 옅은 글자(textMuted)로 그리고 「, 누락」으로 읽습니다. 글자만 모양은 점수 · 듣기 버튼 · 낱말 상자 없이 판정 바탕과 밑줄만 칠한 글이 놓인 칸의 글자 스타일로 줄을 바꾸며 흐르고, 비면 「인식된 말 없음」을 보입니다. `TSpeechResult.Judge` 로 빠짐없는 switch 를 쓴 코드는 `.missing` 칸을 더해야 합니다.
