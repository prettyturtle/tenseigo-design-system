---
'@tenseigo/ui': minor
---

InlineEdit 을 밖에서 열고 닫을 수 있게 제어 속성 `editing` 과 `onEditingChange(editing, reason)` 을 더했습니다. `editing` 이 true 가 되면 눌러 시작할 때처럼 입력칸에 포커스를 주고 글자 전체를 고릅니다. 끝남은 이유(`save` · `cancel` · `blur`)와 함께 저장이 끝난 뒤에 알리고, 같은 값 저장과 Esc 취소도 알립니다. 키로 끝낸 알림은 그 키 이벤트 안에서 바로 오므로 받은 자리에서 줄을 거두고 포커스를 옮겨도 Esc 가 감싼 Sheet 로 새지 않습니다. `editing` 을 쥐고 있으면 저장이 실패해도 편집을 닫지 않고 오류 문구를 보입니다. 새 속성을 주지 않으면 지금 모양 · 동작 그대로입니다.
