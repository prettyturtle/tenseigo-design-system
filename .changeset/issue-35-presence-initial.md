---
'@tenseigo/ui': patch
'@tenseigo/design-tokens': patch
---

ScreenStack 의 첫 화면에서 연 Sheet(휴대폰에서 시트로 여는 Menu 포함) · Dialog · Lightbox 가 들어오는 움직임 없이 제자리에 뜨던 것을 고쳤습니다(#35). 이제 ScreenStack 밖에서 열 때와 똑같이 시트는 아래에서 올라오고 막은 서서히 어두워집니다.

- 첫 화면이 미끄러지지 않게 하던 설정이 화면 안 모든 부품에 새어, 화면이 뜬 뒤 새로 나타난 움직임까지 처음 모습을 건너뛰었습니다. 이제 그 설정은 화면 칸과 첫 그림에만 걸립니다. 첫 화면이 처음 그려지는 모습은 그대로입니다.
- 쓰는 앱이 화면 전환에 `AnimatePresence initial={false}` 를 써도 Sheet · Dialog · Lightbox 는 들어오는 움직임을 냅니다.
- Banner · InlineAlert · SaveBar · Toast · Flashcard(소리 버튼 자리) · CharacterReaction(그림 자리) 안에 뒤에 나타난 내용도 같은 이유로 막히지 않습니다. 이 부품들이 처음 그려질 때 움직이지 않는 것은 그대로입니다.
- 같은 자리에서 처음부터 그려진 Spinner(로딩 중 버튼 · 저장 중 SaveBar 포함) · 원형 Progress(끝없음) · Skeleton 이 돌거나 숨쉬지 않고 멈춰 있던 것도 고쳤습니다. 첫 모습은 같습니다. 원형 Progress(끝없음)는 동작 줄이기에서 어디서든 숨쉬지 않던 것도 함께 고쳤습니다.
- 움직임 값 · 모양은 그대로이고, 새 속성은 없습니다.
