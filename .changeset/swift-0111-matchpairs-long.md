---
'@tenseigo/ui': patch
---

SwiftUI MatchPairs 를 웹 0.11.1 에 맞췄습니다. 칸에 안 들어가는 긴 낱말은 그 낱말만 type.body 로 한 단계 작게 한 줄에 넣고, 그래도 넘치면 줄 시작을 맞춘 덩이째 칸 가운데에서 줄을 바꿉니다. 한자보다 넓은 후리가나는 칸 밖으로 나가지 않습니다. 낱말과 발음 줄은 웹처럼 칸 안에서 각각 가운데에 옵니다(예전에는 두 줄의 왼쪽 끝을 맞췄습니다). 이미 한 줄에 들어가던 낱말은 그대로이고 새 속성은 없습니다. 후리가나 줄(RubyText)로 일본어를 그리는 부품(RubyText · TypewriterText · WordTile · Flashcard · WordEntry · ChoiceCard · SpeechResult · 대사 줄)의 줄바꿈은 웹과 같은 일본어 금칙(작은 가나 · 닫는 괄호는 줄 머리에 두지 않음)을 지킵니다.
