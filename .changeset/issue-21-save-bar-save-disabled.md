---
'@tenseigo/ui': minor
'@tenseigo/design-tokens': minor
---

SaveBar 에 저장만 막는 `saveDisabled` 를 더했습니다. 검사에 걸린 칸이 있어 아직 저장할 수 없는 변경이면 저장 버튼만 꺼지고(누르기 · Enter · Space 모두 `onSave` 를 부르지 않음), 막대 · 「취소」 · 막대 글 · `guardUnload` · 편집 잠금 띠는 그대로입니다. 꺼진 저장 버튼은 막대 글을 설명(`aria-describedby`)으로 읽으므로, 무엇을 고치면 되는지 `message` 에 적습니다. `message` 를 주지 않으면 막대 글은 「아직 저장할 수 없어요. 오류가 있는 칸을 수정해 주세요.」(일본어 「まだ保存できません。エラーのある項目を修正してください。」)이고, 문구 사전에 `saveBlocked` 를 더했습니다. 저장을 누른 뒤 검사에서 오류가 나 `saveDisabled` 를 켜면 꺼진 버튼이 포커스를 잃으므로 포커스를 고칠 칸으로 옮깁니다. `saveDisabled` 를 주지 않으면 지금 그대로입니다.
