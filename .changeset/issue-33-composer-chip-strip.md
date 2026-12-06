---
'@tenseigo/ui': minor
'@tenseigo/design-tokens': minor
---

ChatComposer 답변 예시 칩 줄을 고쳤습니다. 좁은 화면에서 칩이 넘칠 때 더 있는 쪽 끝을 흐리던 폭이 칩 안쪽 여백과 테두리에만 걸려 마지막 칩이 잘린 것처럼 보였습니다. 이제 space.12 폭으로 칩 글자까지 흐려 더 이어진다는 것이 드러납니다. 흐림은 화면이 뜬 뒤 넘칠 때만 달고, 넘치지 않으면 지금 모양 그대로입니다(서버 그림도 그대로). 새 속성 `wrapSuggestions` 를 켜면 칩을 옆으로 밀지 않고 줄을 바꿔 감습니다(기본 false). ScrollFog 에는 흐린 폭을 고르는 `fade`(`'md'` 기본 space.8 · `'lg'` space.12)를 더했고, 주지 않으면 지금과 같습니다.
