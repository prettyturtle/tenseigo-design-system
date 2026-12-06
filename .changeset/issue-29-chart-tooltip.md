---
'@tenseigo/ui': patch
'@tenseigo/design-tokens': patch
---

그래프 말풍선(UptimeBars · FunnelChart · HeatmapGrid · ScatterChart · BarChart · LineChart · ScheduleTimeline)이 모서리를 둥글게 자르는 Card 처럼 overflow 를 가린 조상 안에서 잘리던 것을 고쳤습니다. 말풍선은 이제 화면 맨 위 층(popover)에 떠서 조상에 잘리지 않고, 자리가 넉넉하면 지금과 같은 자리 · 같은 모양입니다. 막대 아래에 뜨는 말풍선(UptimeBars · FunnelChart · HeatmapGrid 첫 줄 · ScheduleTimeline)은 화면 아래 끝에 닿으면 막대 위로 올라갑니다. ScheduleTimeline 은 옆으로 굴리면 말풍선이 고른 막대의 보이는 부분을 따라가고, 막대가 다 가려지면 닫힙니다(끄는 동안은 그대로). 그래프 칸이 화면보다 넓으면 말풍선을 화면 안으로 당깁니다. Popover API 가 없는 브라우저에서는 층 대신 고정 위치로 뜹니다. 가리키지 않은 그래프의 서버 그림은 그대로이고, 자리는 화면이 뜬 뒤에만 잽니다.

말풍선이 잘리지 않게 Card 에 `!overflow-visible` 같은 덮어쓰기를 넣어 두었다면 지워도 됩니다.
