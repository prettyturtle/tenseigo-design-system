---
'@tenseigo/ui': minor
'@tenseigo/design-tokens': minor
---

MicButton 에 크기 `size`(`sm` · `md` · `lg`)를 더했습니다. 지름은 sm 40 · md 56 · lg 72이고, 크기에 맞춰 고리 둘레에 비워 두는 자리(12 · 16 · 20), 아이콘(16 · 20 · 24), 안내 글자까지의 간격이 함께 바뀝니다. 고리 배율 · 길게 누르기 · 듣는 중 상태 · 동작 줄이기는 모든 크기에서 같습니다. sm 은 보이는 원이 40 이어도 누를 수 있는 영역은 44 입니다. 주지 않으면(기본 `lg`) 지금 그대로입니다. 토큰 `micButton.sizeMd` · `micButton.sizeSm` · `micButton.ringRoomMd` · `micButton.ringRoomSm` 을 더했습니다(`--mic-button-size-md` 등).
