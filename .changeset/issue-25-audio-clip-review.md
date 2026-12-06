---
'@tenseigo/ui': minor
'@tenseigo/design-tokens': minor
---

AudioClipPlayer 에 `review` 를 더했습니다. `review={false}` 면 재생만 하는 플레이어가 되어, 보통 모양과 한 줄(`compact`) 모두 유사도 배지(점수가 없을 때의 「점수 없음」 포함)와 「들린 말」 줄을 그리지 않습니다. `score` · `threshold` · `expected` · `transcript` 를 함께 줘도 `review={false}` 가 이기고, 화면 읽기도 점수와 기준을 읽지 않습니다. 목소리 이름(`voice`)과 다시 생성(`onRegenerate`)은 주면 그대로 보이고, 둘 다 없으면 보통 모양의 아래 줄을 그리지 않습니다. 생성 중에는 보이는 글 없이 「생성 중…」을 화면 읽기로만 읽을 수 있게 둡니다. 칸이 좁아 위 줄이 모자라면 속도 버튼이 칸 밖으로 넘치지 않고 다음 줄 오른쪽으로 내려갑니다(검수 모양은 그대로). 주지 않으면(기본 `true`) 지금 그림 그대로입니다.
