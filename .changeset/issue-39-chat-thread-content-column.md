---
'@tenseigo/ui': minor
'@tenseigo/design-tokens': minor
---

ChatThread 에 메시지 칸 class `contentClassName` 을 더했습니다. 넓은 화면에서 ChatThread 를 className 으로 좁히면 스크롤 막대가 가운데 칸 옆으로 들어오고 양옆 여백에서는 휠로 스크롤되지 않았습니다. 이제 부품은 화면 폭 그대로 두고 `contentClassName="max-w-(--sheet-max-width)"` 처럼 토큰 폭을 주면, 앞쪽 불러오기 · 말 · 입력 중만 가운데 칸에 모이고 스크롤 막대는 오른쪽 끝에 남으며 양옆 여백에서도 굴러갑니다. 「새 메시지 보기」는 칸 가운데에 뜹니다. 폭(max-w-*)만, 처음부터 같은 값으로 줍니다. 주지 않으면 지금 모양 그대로입니다(서버 그림도 그대로).
