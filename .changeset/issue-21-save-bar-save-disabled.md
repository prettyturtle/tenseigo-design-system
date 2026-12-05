---
'@tenseigo/ui': minor
'@tenseigo/design-tokens': minor
---

SaveBar 에 저장만 막는 `saveDisabled` 를 더했습니다. 검사에 걸린 칸이 있어 아직 저장할 수 없는 변경이면 저장 버튼만 꺼지고(누르기 · Enter · Space 모두 `onSave` 를 부르지 않음), 막대 · 「취소」 · 막대 글 · `guardUnload` · 편집 잠금 띠는 그대로입니다. 꺼진 저장 버튼은 막대 글을 설명(`aria-describedby`)으로 읽으므로, 무엇을 고치면 되는지 `message` 에 적습니다. 주지 않으면 지금 그대로입니다.
