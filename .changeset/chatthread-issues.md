---
'@tenseigo/ui': minor
'@tenseigo/design-tokens': minor
---

ChatThread 개선 요청 세 가지를 반영합니다.

- 고침: 굴림 칸에 `position: relative` 를 줍니다. 말 아래 줄(footer)에 넣은 부품의 화면 읽기 전용 요소(sr-only 표 등)가 칸 밖으로 새어 바깥 화면이 길게 굴러가던 문제가 없어집니다.
- 앞쪽 대화 불러오기: `onLoadOlder` 와 `olderStatus`(`'idle' | 'loading' | 'error' | 'end'`, LoadMore 와 같음)를 더합니다. 위 끝 근처까지 올리면 `onLoadOlder` 를 부르고, 받은 말을 `messages` 앞에 붙이면 보던 자리를 지킵니다. 앞에 붙인 말에는 「새 메시지 보기」를 띄우지 않고, 화면 읽기도 옛 말을 줄줄이 읽지 않고 「N개를 더 불러왔어요」만 읽습니다. 맨 위에는 LoadMore 가 불러오는 중 · 실패(「다시 시도」)를 보여 줍니다. 새 문구 키 `chatOlderError`(한국어 · 일본어)를 더합니다.
- 맨 아래 유지: 굴림 칸 자체의 높이가 바뀌어도(입력 줄 위에 답변 예시 칩이 생김) 맨 아래를 보고 있었으면 맨 아래에 붙어 있습니다.
- 표시 선택지: `otherStyle="text"` 는 상대 말을 말풍선 · 얼굴 · 이름 없이 글 문단으로, `showMeIdentity={false}` 는 내 이름과 얼굴을 숨기고, `fitMine` 은 내 말풍선을 글 길이만큼(최대 폭 88% 는 그대로) 줄입니다. 메시지의 `continued` 는 같은 사람이 이어 말할 때 얼굴과 이름을 다시 그리지 않고 간격을 좁힙니다. 모두 기본값은 지금 모양 그대로입니다.
- SpeakerBubble 에 `identity`(`'show' | 'continued' | 'hidden'`)를 더합니다. `continued` 는 얼굴 자리를 같은 크기 빈 칸으로 두고 이름 줄과 꼬리 모서리를 빼며, `hidden` 은 얼굴과 이름 줄을 그리지 않습니다. 읽어 주는 이름 「{name}의 대사」는 그대로이고, 기본 `show` 는 지금 모양 그대로입니다. ChatThread 의 `showMeIdentity` · `continued` 가 이 속성을 씁니다.
