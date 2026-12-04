---
'@tenseigo/ui': minor
---

SwipeActions 에 고른 줄 `selected` 를 더했습니다. 고른 줄은 줄 끝 「더 보기」 칸까지 한 줄 전체가 옅은 강조 바탕(accentSoft)이 되고, 안의 ListItem 은 지금 고른 줄(`aria-current`)로 읽힙니다. ListItem 에만 `selected` 를 줘도 줄 전체가 고른 바탕이 됩니다.

고침: SwipeActions 안의 ListItem 에 마우스를 올리거나 누르면 그 바탕이 ListItem 칸에만 깔려 「더 보기」 칸 앞에서 끊기던 것을, 밀리는 줄 한 겹 전체에 깔리도록 고쳤습니다. 올림 · 누름의 색은 전과 같고, 「더 보기」 단추를 올리거나 누른 것은 지금처럼 그 단추만 바뀝니다. SwipeActions 안의 ListItem 은 이제 제 바탕을 칠하지 않으므로, 앱에서 바탕을 줄 전체로 넓히려고 덧붙인 클래스가 있다면 지워도 됩니다.
