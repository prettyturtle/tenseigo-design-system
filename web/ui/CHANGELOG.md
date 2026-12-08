# @tenseigo/ui

## 0.13.0

### Minor Changes

- ee86de6: MatchPairs 에 낱말의 언어 `wordLang`(기본 `'ja'`)을 더했습니다. 영어 낱말도 일본어로 표시되어, 칸에 안 들어가는 `pronunciation` 이 하이픈 없이 「pronunciatio / n」 처럼 끊기고 화면 읽기도 일본어 음성으로 읽었습니다. 이제 `wordLang="en"` 처럼 주면 칸의 읽어 주는 이름에서 낱말을 영어로 읽고, 작게 그려도 칸에 안 들어가는 한 낱말(띄어쓰기 없음)만 그 언어 사전의 음절 자리에서 하이픈으로 끊습니다(칸 폭 140px 에서 「pronuncia- / tion」, 끊는 자리는 칸 폭에 따라 다름). 칸에 들어가는 낱말과 띄어 쓴 구는 글자 크기 · 자리가 그대로입니다. 짝을 맞혔을 때 알림은 화면 언어 그대로 읽습니다. 한 판 안에서 언어를 섞을 수는 없습니다. 일본어가 아니면 후리가나 표기를 읽지 않고 적힌 글자 그대로 그립니다. 주지 않으면 지금 모양 그대로입니다(서버 그림도 그대로).
  
  SpeechResult 의 `wordLang` 도 앞뒤 공백을 떼고 봅니다. 공백만인 값은 일본어(기본)로, `" en "` 은 `lang="en"` 으로 그립니다.

### Patch Changes

- Updated dependencies [ee86de6]
  - @tenseigo/design-tokens@0.13.0

## 0.12.0

### Minor Changes

- c50f635: ChatThread 에 메시지 칸 class `contentClassName` 을 더했습니다. 넓은 화면에서 ChatThread 를 className 으로 좁히면 스크롤 막대가 가운데 칸 옆으로 들어오고 양옆 여백에서는 휠로 스크롤되지 않았습니다. 이제 부품은 화면 폭 그대로 두고 `contentClassName="max-w-(--sheet-max-width)"` 처럼 토큰 폭을 주면, 앞쪽 불러오기 · 말 · 입력 중만 가운데 칸에 모이고 스크롤 막대는 오른쪽 끝에 남으며 양옆 여백에서도 굴러갑니다. 「새 메시지 보기」는 칸 가운데에 뜹니다. 폭(max-w-*)만, 처음부터 같은 값으로 줍니다. 주지 않으면 지금 모양 그대로입니다(서버 그림도 그대로).

### Patch Changes

- 9cef205: MatchPairs 낱말 칸의 세 가지를 고쳤습니다. 새 속성은 없고, 이미 한 줄에 들어가던 낱말의 크기와 가로 위치는 그대로입니다.
  
  - 영어처럼 라틴 글자로 된 낱말이 칸에 들어가는데도 중간에서 끊기던 것(「consona / nt」)을 고쳤습니다. 줄 폭을 한 글자 단위로 깎는 것은 이제 글자가 모두 가나 · 한자 · 전각 부호인 낱말에만 적용합니다. 라틴 글자가 섞인 낱말은 칸에 들어가면 한 줄이고, 작게 그려도 칸보다 길 때만 끊습니다.
  - 줄을 바꾼 가나 · 한자 낱말(「ありがとうございます」 등)이 칸 왼쪽으로 쏠려 보이던 것을 고쳤습니다. 글자가 모두 가나 · 한자 · 전각 부호인 낱말은 이제 덩이가 도장 자리를 비운 채 칸 가운데에 옵니다(좌우 틈 차이 반 글자 이내). 전에는 오른쪽 틈이 왼쪽보다 24px 넓었습니다. 라틴 글자 · 숫자 · 반각 부호 · 띄어쓰기처럼 네모가 아닌 글자가 하나라도 섞인 낱말은 아래처럼 줄마다 가운데에 둡니다.
  - 띄어 쓴 영어 구(「This is a / pen.」 등)가 줄을 바꾸면 가장 긴 줄보다 넓은 상자의 왼쪽에 붙어, 칸마다 줄 시작 자리가 달라 보이던 것을 고쳤습니다(이슈 #38). 이제 줄마다 가운데에 둡니다. 가나 · 한자 낱말은 전처럼 줄 시작을 맞춥니다.
  
  알아 둘 점: 가운데에 두려고 한 줄 폭을 한 글자 줄였으므로, 좁은 칸에서는 줄 바꾼 낱말이 한 줄 늘고 판 전체가 그만큼 높아질 수 있습니다. 같은 판의 다른 낱말도 그만큼 아래로 내려옵니다. 그리고 발음 줄은 단어 중간에서 꺾이지 않도록 폭을 묶지 않습니다. 발음 줄이 낱말 덩이보다 넓으면 지금처럼 좌우 틈 차이가 최대 24px 까지 납니다. 앱에서 이것이 문제가 되면 알려 주세요. 띄어 쓴 영어 구는 상자가 도장 자리 앞의 글 자리를 다 쓰므로, 줄을 바꾸면 줄 덩이가 칸 가운데보다 최대 12px 왼쪽에 놓입니다. 또 라틴 글자도 한 글자로 세어 글자 크기를 정하므로, 띄어 쓴 구는 실제로는 들어갈 폭에서도 작게 그려질 수 있습니다(이번에 바꾸지 않았습니다).
- Updated dependencies [9cef205]
- Updated dependencies [c50f635]
  - @tenseigo/design-tokens@0.12.0

## 0.11.2

### Patch Changes

- afc5c7b: ScreenStack 의 첫 화면에서 연 Sheet(휴대폰에서 시트로 여는 Menu 포함) · Dialog · Lightbox 가 들어오는 움직임 없이 제자리에 뜨던 것을 고쳤습니다(#35). 이제 ScreenStack 밖에서 열 때와 똑같이 시트는 아래에서 올라오고 막은 서서히 어두워집니다.
  
  - 첫 화면이 미끄러지지 않게 하던 설정이 화면 안 모든 부품에 새어, 화면이 뜬 뒤 새로 나타난 움직임까지 처음 모습을 건너뛰었습니다. 이제 그 설정은 화면 칸과 첫 그림에만 걸립니다. 첫 화면이 처음 그려지는 모습은 그대로입니다.
  - 쓰는 앱이 화면 전환에 `AnimatePresence initial={false}` 를 써도 Sheet · Dialog · Lightbox 는 들어오는 움직임을 냅니다.
  - Banner · InlineAlert · SaveBar · Toast · Flashcard(소리 버튼 자리) · CharacterReaction(그림 자리) 안에 뒤에 나타난 내용도 같은 이유로 막히지 않습니다. 이 부품들이 처음 그려질 때 움직이지 않는 것은 그대로입니다.
  - 같은 자리에서 처음부터 그려진 Spinner(로딩 중 버튼 · 저장 중 SaveBar 포함) · 원형 Progress(끝없음) · Skeleton 이 돌거나 숨쉬지 않고 멈춰 있던 것도 고쳤습니다. 첫 모습은 같습니다. 원형 Progress(끝없음)는 동작 줄이기에서 어디서든 숨쉬지 않던 것도 함께 고쳤습니다.
  - 움직임 값 · 모양은 그대로이고, 새 속성은 없습니다.
- Updated dependencies [afc5c7b]
  - @tenseigo/design-tokens@0.11.2

## 0.11.1

### Patch Changes

- 694b798: MatchPairs 에서 여섯 글자 이상 낱말이 중간에서 꺾이던 것을 고쳤습니다(「はじめまし / て」). 둘째 줄이 따로 가운데로 떨어지던 것도 고쳤습니다.
  
  - 칸에 jaLine 크기로 안 들어가는 낱말은 그 낱말만 한 단계 작게(type.body) 그립니다. 굵기는 그대로입니다.
  - 화면 390 카드 안(칸 약 153px)의 「はじめまして」 · 「おやすみなさい」는 이제 한 줄입니다.
  - 작게 그려도 안 들어가면 칸 안에서 줄을 바꿉니다. 줄은 모두 같은 자리에서 시작하고, 줄 덩이는 칸 가운데에 옵니다.
  - 금칙으로 첫 줄이 짧아지면 덩이가 반 글자 이내로 치우칩니다. 글자 사이는 벌리지 않습니다.
  - 한자보다 넓은 후리가나(예: 承 위 うけたまわ)는 그만큼 자리를 두어 칸 밖으로 나가지 않습니다.
  - 크기는 글자 수로 정합니다. 그래서 화면이 뜬 뒤 바뀌지 않고 서버 그림과 같습니다.
  - 새 속성은 없습니다. 이미 한 줄에 들어가던 낱말은 지금 모양 그대로입니다.
- 0e599f9: README 와 npm 설명을 영어로 바꿨습니다. 한국 밖에서도 쓸 수 있게 패키지 README(npm 에 보이는 글)와 `package.json` 의 설명을 영어로 쓰고, 한국어 글은 저장소의 `README.ko.md` 로 옮겼습니다. 두 README 맨 위에 서로 오가는 언어 전환 줄이 있습니다. 부품 · 토큰은 그대로입니다.
- Updated dependencies [694b798]
- Updated dependencies [0e599f9]
  - @tenseigo/design-tokens@0.11.1

## 0.11.0

### Minor Changes

- 60a9080: WordEntry 에 일본어 표현을 놓는 자리 `layout`(`'horizontal'` · `'stacked'`)을 더했습니다. `layout="stacked"` 면 일본어 표현도 일본어가 아닌 표현과 같은 쌓인 모양이 되어, 앞 칸 없이 글 칸 맨 위에 후리가나가 붙은 표현(`lang="ja"` · 일본어 글꼴 · `type.jaLine`, 긴 문장은 칸 폭에서 줄바꿈)을 두고 그 아래에 발음 · 뜻 · 장면을 쌓습니다. 표시(`badge`) · 품사는 표현 위 한 줄로 옮기고 뒤 칸에는 듣기 버튼만 남깁니다. 앞 칸 폭이 줄마다 달라 낱말과 문장(예: よろしくお願いします)을 섞은 목록에서 뜻이 시작하는 자리와 줄 사이 선이 어긋나던 것을, 목록의 모든 줄에 같은 값을 주어 맞춥니다. 일본어가 아닌 표현은 지금처럼 늘 쌓인 모양입니다. 주지 않으면(기본 `'horizontal'`) 지금 그림 그대로입니다.
- 6ceadc8: AnswerLine · WordTile 에 작은 조각(size="sm")을 더했습니다 — 글자는 본문 크기(type.body), 최소 높이 44, 좌우 여백 12 입니다. AnswerLine 에 주면 답 줄 · 보관함 · 빈 칸 모든 조각이 함께 따르고 답 줄 최소 높이는 64 가 됩니다. 조각 하나라도 후리가나가 있으면 후리가나 없는 조각도 보이지 않는 읽기 자리를 두어 글자를 키워도 조각 높이가 같습니다. 새 토큰 wordTile.sm.minHeight · wordTile.sm.paddingY · answerLine.sm.minHeight. 주지 않으면 지금 그대로입니다.
- 0e2e65a: ChatComposer 답변 예시 칩 줄을 고쳤습니다. 좁은 화면에서 칩이 넘칠 때 더 있는 쪽 끝을 흐리던 폭이 칩 안쪽 여백과 테두리에만 걸려 마지막 칩이 잘린 것처럼 보였습니다. 이제 space.12 폭으로 칩 글자까지 흐려 더 이어진다는 것이 드러납니다. 흐림은 화면이 뜬 뒤 넘칠 때만 달고, 넘치지 않으면 지금 모양 그대로입니다(서버 그림도 그대로). 새 속성 `wrapSuggestions` 를 켜면 칩을 옆으로 밀지 않고 줄을 바꿔 감습니다(기본 false). 줄보다 긴 칩이 있으면 감은 칩 묶음 전체가 옆으로 밀립니다. ScrollFog 에는 흐린 폭을 고르는 `fade`(`'md'` 기본 space.8 · `'lg'` space.12)를 더했고, 주지 않으면 흐림 모양은 지금과 같습니다. 한 가지 고침이 모든 ScrollFog 에 들어갑니다 — Tab 으로 온 칸이 흐리지 않은 폭(양쪽 흐린 폭을 뺀 자리)보다 넓으면 줄 가운데로 굴립니다. 전에는 WebKit 에서 처음 쪽에 붙어 칸 끝이 줄 밖으로 나갔습니다.

### Patch Changes

- 78538d6: Menu 를 시트로 열 때(`presentation="sheet"`, 휴대폰의 `"auto"`) 손가락이나 마우스로 열면 첫 항목에 포커스 선이 그려져 이미 고른 것처럼 보이던 것을 고쳤습니다. 모바일 Safari 는 누른 버튼에 포커스를 주지 않아, 첫 항목으로 옮긴 포커스가 포커스 선으로 보였습니다. 이제 손가락 · 마우스 · 펜으로 열면 시트에 포커스를 두고, 시트에서 ↓ · Home 은 첫 항목, ↑ · End 는 끝 항목으로 가며 Tab 은 손잡이를 거쳐 항목으로 갑니다. iOS VoiceOver · Android TalkBack 으로 열어도 손가락으로 연 것처럼 시트에 포커스가 가고, 다음 항목으로 넘기면 첫 항목입니다. 키보드(Enter · Space)로 열면 지금처럼 첫 항목(또는 고른 항목)에 포커스가 갑니다. Sheet 가 항목 대신 시트에 포커스를 줄 때(항목이 없는 Sheet 포함)는 시트가 포커스 선 대상(`:focus-visible`)이 되지 않습니다 — 시트 바탕은 원래 포커스 선을 그리지 않으므로 보이는 모양은 같습니다. 떠 있는 메뉴(`presentation="popover"`, 기본)와 ActionSheet 는 그대로입니다.
- 4b6b62d: ListItem 의 뒤 칸(`trailing`)에 문자열이나 숫자로 준 값이 길면 줄 안에서 끝을 말줄임표로 자릅니다. 전에는 값이 줄지 않아 제목이 한 글자 폭까지 눌리고 › 가 줄 밖으로 밀려 보이지 않았습니다. 이제 제목은 가장 긴 어절보다 좁아지지 않고(제목 · 값 칸 폭의 절반까지 — 일본어 · 영어 화면에서도), › 는 늘 다 보입니다. JSX 로 준 값(`<>{n}개</>` 등)은 줄이지 않으니 길어질 수 있는 값은 문자열로 넘깁니다. 잘린 값은 `title` 툴팁으로 전체를 보이고 화면 낭독기는 전체를 읽습니다. 다 들어가는 줄은 전과 같은 모양이고, 태그 · 스위치 · 배지 · 아이콘처럼 부품을 넣은 뒤 칸은 서버 그림까지 전과 같습니다. 글자 값 칸의 마크업은 바뀌었습니다(`flex shrink-0` 칸 → `min-w-0 truncate` 칸 + `title`, 제목 칸 `min-w-0 flex-1` → `w-1/2 flex-1 break-keep wrap-break-word`). 숫자 `0` 도 이제 다른 값과 같은 칸에 그립니다.
- b87cc9d: 그래프 말풍선(UptimeBars · FunnelChart · HeatmapGrid · ScatterChart · BarChart · LineChart · ScheduleTimeline)이 모서리를 둥글게 자르는 Card 처럼 overflow 를 가린 조상 안에서 잘리던 것을 고쳤습니다. 말풍선은 이제 화면 맨 위 층(popover)에 떠서 조상에 잘리지 않고, 자리가 넉넉하면 지금과 같은 자리 · 같은 모양입니다. 막대 아래에 뜨는 말풍선(UptimeBars · FunnelChart · HeatmapGrid 첫 줄 · ScheduleTimeline)은 화면 아래 끝에 닿으면 막대 위로 올라갑니다. ScheduleTimeline 은 옆으로 굴리면 말풍선이 고른 막대의 보이는 부분을 따라가고, 막대가 다 가려지면 닫힙니다(끄는 동안은 그대로). 그래프 칸이 화면보다 넓으면 말풍선을 화면 안으로 당깁니다. Popover API 가 없는 브라우저에서는 층 대신 고정 위치로 뜹니다. 가리키지 않은 그래프의 서버 그림은 그대로이고, 자리는 화면이 뜬 뒤에만 잽니다.
  
  말풍선이 잘리지 않게 Card 에 `!overflow-visible` 같은 덮어쓰기를 넣어 두었다면 지워도 됩니다.
- 64000c6: MatchPairs 가 좁은 칸(대화 카드 안처럼 담는 폭이 약 300px 이하)에서 깨지던 것을 고쳤습니다. 긴 뜻 · 낱말이 칸을 줄 밖으로 밀어내지 않고 칸 안에서 줄을 바꿉니다. 글이 칸에 들어가지 않을 때만 도장 자리가 없는 왼쪽 여백을 `space.1` 까지 줄여 씁니다. 담는 폭이 새 토큰 `container.matchPairs`(296px — 다섯 글자 낱말이 `type.jaLine` 으로 한 줄에 들어가는 가장 좁은 폭)보다 좁으면 낱말 글자를 `type.body` 크기로 한 단계 줄이고 굵기는 그대로 둬서, 「こんにちは」 같은 다섯 글자 낱말이 한 줄에 들어갑니다. 296px 이상에서 글이 들어가는 칸은 지금과 모양이 같습니다. MatchPairs 는 이제 `@container` 이고 담는 칸의 폭을 채웁니다(`w-full`). 넘침을 막으려고 바깥에 `overflow-wrap` 을 붙였다면 걷어 내도 됩니다. 모든 칸의 높이를 가장 높은 칸에 맞추는 방식(긴 글 하나가 모든 칸을 키움)은 이번에 바꾸지 않았습니다.
- Updated dependencies [60a9080]
- Updated dependencies [78538d6]
- Updated dependencies [4b6b62d]
- Updated dependencies [b87cc9d]
- Updated dependencies [6ceadc8]
- Updated dependencies [64000c6]
- Updated dependencies [0e2e65a]
  - @tenseigo/design-tokens@0.11.0

## 0.10.0

### Minor Changes

- 987edd5: DeviceFrame 에 실물 휴대폰 모양 `variant="realistic"` 을 더했습니다. 요즘 대표 휴대폰의 비율(화면 402 × 874pt)을 따라 금속 테 · 옆 버튼 · 화면 위 카메라 자리 · 상태 줄 · 홈 표시를 그리고, 로고 · 상표는 그리지 않습니다. 화면 폭은 `size` 의 폭(md 390 · sm 320)이고 칸이 더 좁으면 모든 치수가 같은 비율로 줄어듭니다(서버 그림과 첫 화면이 같도록 JS 측정 없이 CSS 로). `safeArea` 는 상태 줄 · 홈 표시 자리만큼 비우고, 끄면 내용이 상태 줄 밑까지 깔립니다. 태블릿(`lg`) · 브라우저는 기본 모양 그대로입니다. 주지 않으면 지금 그림 그대로입니다.
  
  기기 몸체 색 토큰 `deviceFrame.metal` · `deviceFrame.metalHighlight` · `deviceFrame.bezel` 을 더했습니다. 밝게 · 어둡게 모드와 계절을 따르지 않습니다. 실물 모양의 1pt 를 정하는 `--device-pt` 를 `@tenseigo/ui/styles.css` 가 길이로 등록합니다.
- 8e4bc34: AudioClipPlayer 에 `review` 를 더했습니다. `review={false}` 면 재생만 하는 플레이어가 되어, 보통 모양과 한 줄(`compact`) 모두 유사도 배지(점수가 없을 때의 「점수 없음」 포함)와 「들린 말」 줄을 그리지 않습니다. `score` · `threshold` · `expected` · `transcript` 를 함께 줘도 `review={false}` 가 이기고, 화면 읽기도 점수와 기준을 읽지 않습니다. 목소리 이름(`voice`)과 다시 생성(`onRegenerate`)은 주면 그대로 보이고, 둘 다 없으면 보통 모양의 아래 줄을 그리지 않습니다. 생성 중에는 보이는 글 없이 「생성 중…」을 화면 읽기로만 읽을 수 있게 둡니다. 칸이 좁아 위 줄이 모자라면 속도 버튼이 칸 밖으로 넘치지 않고 다음 줄 오른쪽으로 내려갑니다(검수 모양은 그대로). 주지 않으면(기본 `true`) 지금 그림 그대로입니다.
- 25bec02: RotatingWords 의 바뀌는 자리가 이제 가장 긴 낱말이 아니라 지금 낱말의 폭만 차지합니다. 낱말이 바뀌면 자리 폭이 `motion.duration.base` · `motion.ease.enter` 로 부드럽게 늘거나 줄어 뒤 글이 건너뛰지 않고 따라 움직입니다. 넓어질 때는 자리가 먼저 넓어진 뒤 새 낱말이 들어오고, 좁아질 때는 앞 낱말이 나간 뒤 자리가 줄어들어 보이는 낱말이 잘리지 않습니다. 서버 그림과 첫 화면은 재지 않고 첫 낱말 폭이고(하이드레이션 차이 없음), 화면이 뜬 뒤 낱말 폭을 재며 글꼴이 늦게 오거나 글자 크기가 바뀌면 다시 잽니다. 동작 줄이기에서는 지금처럼 첫 낱말에 멈추고 뒤 글도 움직이지 않습니다. 화면 읽기는 지금처럼 한 문장만 읽습니다. 기본 모양에서는 낱말이 줄을 바꾸지 않으므로, 줄보다 긴 낱말 · 구절은 잘립니다 — 짧게 줄이거나 `slotWidth="longest"` 를 줍니다.
  
  예전처럼 자리를 가장 긴 낱말 폭에 고정하려면 `slotWidth="longest"` 를 줍니다 — 0.9.0 까지의 기본과 같은 그림입니다. 가운데 맞춘 첫 화면 제목처럼 낱말이 바뀔 때 줄이 흔들리면 안 되는 곳에 씁니다.

### Patch Changes

- Updated dependencies [987edd5]
- Updated dependencies [8e4bc34]
- Updated dependencies [25bec02]
  - @tenseigo/design-tokens@0.10.0

## 0.9.0

### Minor Changes

- 30f8907: ChatThread 의 메시지에 `plain` 을 더했습니다. 한 대화 안에서 그 말만 일반 채팅 글(`true`) 또는 후리가나가 붙은 대사(`false`)로 그리고, 주지 않으면 지금처럼 대화의 `plain` 을 따릅니다. 대사 모양, `revealable` 기본값, 글 문단(`otherStyle="text"`) 모양이 모두 그 말의 값을 따르고 다른 말은 그대로입니다.
  
  글 그대로인 줄 안의 `{漢字|かんじ}` 만 후리가나로 그리는 `plainRuby` 를 SpeakerBubble(`plain` 과 함께)과 ChatThread(대화 전체, 메시지마다 덮어쓰기)에 더했습니다. 나머지 글 · 줄바꿈 · 본문 크기는 그대로이고, 일본어(`lang="ja"` · 일본어 글꼴)는 후리가나 조각에만 붙습니다. 학습자가 직접 친 말처럼 `{ }` 를 글 그대로 보여야 하는 말에는 메시지 `plainRuby: false` 를 줍니다. 새 속성을 주지 않으면 지금 그림 그대로입니다.

### Patch Changes

- Updated dependencies [30f8907]
  - @tenseigo/design-tokens@0.9.0

## 0.8.0

### Minor Changes

- 2d5cbf5: SpeechResult 에 낱말의 언어 `wordLang`(BCP 47, 기본 `ja`)을 더했습니다. 영어처럼 일본어가 아닌 문장이면 `wordLang="en"` 처럼 넘깁니다. 낱말과 받아 적는 중인 글(`interim`)에만 그 `lang` 이 붙어 화면 읽기가 그 언어 발음으로 읽고, 판정 글자(「, 정답」 등) · 「인식된 말 없음」 · 묶음 이름은 화면 언어 그대로 읽습니다. 일본어가 아니면 후리가나 표기를 읽지 않고 글자 그대로 기본 글꼴로 그리며, 기본 모양과 글자만 모양(`variant="compact"`) 둘 다 됩니다. 묶음 전체에 `lang` 을 주면 판정 글자까지 그 언어로 읽히므로 `wordLang` 을 씁니다. 주지 않으면(또는 `ja` · `ja-JP` · 빈 값) 지금 그림 그대로입니다.

### Patch Changes

- 2d5cbf5: Resizable 에 `stackBelow` 를 주면 넓은 나란히 배치에서도 목록 패널(첫 패널 · `stackedHeight` 를 준 패널)에 Tab 이 한 번 더 멈추던 것을 고쳤습니다. 이 패널들은 실제로 위아래로 쌓여 높이가 묶인 동안에만 Tab 으로 가서 키보드로 스크롤합니다. 쌓기는 CSS 컨테이너 쿼리라 쌓였는지는 화면이 뜬 뒤에 틀의 배치를 읽어 알고, 서버 첫 화면에는 Tab 멈춤이 없어 하이드레이션 결과는 그대로입니다.
- Updated dependencies [2d5cbf5]
- Updated dependencies [2d5cbf5]
  - @tenseigo/design-tokens@0.8.0

## 0.7.0

### Minor Changes

- 7a81a31: SpeechResult 에 누락 판정 `judge: 'missing'`(본보기 문장에 있는데 말하지 않은 낱말)과 표 칸에 넣는 글자만 모양 `variant="compact"` 를 더했습니다. 누락은 바탕을 칠하지 않고 짧은 점선 테두리(`color.borderInput`)와 옅은 글자(`color.textMuted`)로 빈자리를 보이며, 화면 읽기는 낱말 뒤에 「, 누락」(일본어 「, 言い漏れ」)을 붙여 읽습니다. compact 는 점수 · 듣기 버튼 · 낱말 상자 없이 판정 바탕과 밑줄(비슷함 긴 점선 · 오답 실선 · 누락은 옅은 글자 색 `color.textMuted` 의 짧은 점선)만 칠한 글이 놓인 칸의 글 크기로 흐르며 칸 폭에서 줄을 바꾸고, 낱말도 받아 적는 중인 글도 없으면 「인식된 말 없음」(일본어 「認識された言葉なし」)을 보입니다. 관리 화면 표에서는 `label` 을 「인식 결과」처럼 넘깁니다(기본 「내가 말한 문장」은 학습자 시점). 학습 문구 사전(`LearnText`)에 판정 이름 `missing` 을, 문구 사전(`UiText`)에 `speechEmpty` 를 더했습니다. 정답 · 비슷함 · 오답의 모양과 variant 를 주지 않은 그림은 그대로입니다. `SpeechJudge` 로 빠짐없는 표나 switch 를 만든 코드는 `'missing'` 칸을 더해야 합니다.
- 98f4c8e: ContentDiff 가 대사가 아닌 여러 줄 글도 비교합니다. before · after 의 `lines` 에 문자열을 한 줄씩 넣으면(`text.split(/\r?\n/)`) 인물 · 일본어 · 한국어 칸 없이 글만 보이고, 줄 맞춤 · 바뀐 줄 · 더한 줄 · 뺀 줄 · 바뀐 글자 표시는 장면과 같습니다. 빈 문자열은 빈 줄로 한 줄을 차지하고, 긴 줄은 칸 안에서 접히며 앞 공백(들여쓰기)은 그대로 둡니다. 여러 줄 글 버전의 타입 `TextVersion` 을 더했습니다. before · after 는 둘 다 장면이거나 둘 다 글이어야 하며, 섞어 넘기면 타입 오류가 납니다. 줄 맞춤은 수백 줄까지의 글에 맞춰져 있습니다. 장면(`SceneLine[]`)을 넘기는 코드는 그대로입니다.
- 5d864a9: SaveBar 에 저장만 막는 `saveDisabled` 를 더했습니다. 검사에 걸린 칸이 있어 아직 저장할 수 없는 변경이면 저장 버튼만 꺼지고(누르기 · Enter · Space 모두 `onSave` 를 부르지 않음), 막대 · 「취소」 · 막대 글 · `guardUnload` · 편집 잠금 띠는 그대로입니다. 꺼진 저장 버튼은 막대 글을 설명(`aria-describedby`)으로 읽으므로, 무엇을 고치면 되는지 `message` 에 적습니다. `message` 를 주지 않으면 막대 글은 「아직 저장할 수 없어요. 오류가 있는 칸을 수정해 주세요.」(일본어 「まだ保存できません。エラーのある項目を修正してください。」)이고, 문구 사전에 `saveBlocked` 를 더했습니다. 저장을 누른 뒤 검사에서 오류가 나 `saveDisabled` 를 켜면 꺼진 버튼이 포커스를 잃으므로 포커스를 고칠 칸으로 옮깁니다. `saveDisabled` 를 주지 않으면 지금 그대로입니다.
- f106eef: Resizable 에 좁은 칸에서 패널을 위아래로 쌓는 `stackBelow`(`sm` · `md` · `lg` · `xl`)를 더했습니다. 좌우 배치에서 가장 가까운 `@container` 칸(AdminShell 의 틀 등)의 폭이 그 breakpoint(640 · 768 · 1024 · 1280)보다 좁으면, 손잡이를 숨기고(Tab · 읽어 주기에서도 빠짐) 첫 패널은 화면 높이의 40% 안에서 스크롤, 나머지 패널은 내용 길이대로 이어지게 쌓습니다. 넓어지면 조절해 둔 크기로 돌아오고, 쌓인 동안은 저장한 크기(`storageKey`)를 덮어쓰지 않습니다. 대화처럼 자기 칸 안에서 스크롤해야 하는 패널은 `stackedHeight`(숫자는 px, 문자열은 CSS 길이)로 쌓였을 때의 높이를 줍니다. CSS 컨테이너 쿼리로만 바뀌어 서버 첫 화면과 같습니다. 주지 않으면 지금 그대로입니다. 위에 `@container` 칸이 없으면 쌓이지 않고, 사이에 다른 `@container` 칸(FormSection · DataTable 등)이 있으면 그 칸 폭으로 잽니다.

### Patch Changes

- Updated dependencies [7a81a31]
- Updated dependencies [98f4c8e]
- Updated dependencies [5d864a9]
- Updated dependencies [f106eef]
  - @tenseigo/design-tokens@0.7.0

## 0.6.0

### Minor Changes

- 99721b9: ChatComposer 에 보낸 뒤 칸에 커서를 다시 둘지 고르는 `refocusOnSend` 를 더했습니다. 기본값 `true` 는 지금처럼 칸으로 돌아옵니다. `false` 면 보낸 뒤 칸에서 커서를 빼 휴대폰 키보드를 내려, 상대의 답이 가려지지 않습니다. `'auto'` 면 마우스 화면(`(pointer: fine)`)에서만 칸으로 돌아오고, 판별은 보내는 순간에 하므로 서버 그림은 값과 상관없이 같습니다. 키보드로 보내기 버튼이나 칩을 눌러 보냈으면 어느 값이든 칸으로 가서, 꺼진 버튼에서 포커스를 잃지 않습니다. 다만 `false` · `'auto'` 일 때 앱이 onSend 안에서 포커스를 다른 곳으로 옮겼으면 그대로 둡니다. 답하는 동안 꺼졌던 칸이 다시 켜질 때 `autoFocus` 가 커서를 다시 두는 것도 이 값을 따라, 휴대폰 키보드가 다시 뜨지 않습니다. onSend 안에서 setTimeout 으로 blur 하던 우회는 이 속성으로 바꿀 수 있습니다.
- a72be61: ThemeProvider 에 밝기를 기기에 맡기는 「시스템 설정」(themeMode: 'system')을 더했습니다. useTheme 의 themeMode · setThemeMode 로 고르고, 기기의 다크 모드가 바뀌면 화면도 바로 따라 바뀝니다. theme 은 그대로 지금 보이는 'light' · 'dark' 입니다.
  
  - 사용자가 직접 고른 밝기(테마 버튼 · setTheme · setThemeMode)는 저장값과 쿠키에 themeMode 를 함께 적습니다. 고르기 전의 자동 저장은 예전 형식(`{ theme, season, density }`) 그대로입니다.
  - `defaults={{ themeMode: 'system' }}` 를 주면 직접 고른 적 없는 사용자는 기기를 따라갑니다. themeMode 가 없는 예전 저장값(0.5.0 이하가 처음 본 밝기를 자동으로 적은 것)도 고르지 않은 것으로 봅니다. 그래서 0.5.0 이하에서 테마 버튼으로 직접 다크 모드를 고른 사용자는 한 번 다시 골라야 합니다. defaults 를 주지 않으면 예전처럼 저장된 밝기를 씁니다.
  - 첫 화면 스크립트(makeThemeInitScript)에 `themeMode: 'system'` 을 줘 ThemeProvider defaults 와 같은 규칙으로 그립니다. parseThemeCookie 는 themeMode('system' · 'light' · 'dark')를 읽습니다.
  - 첫 화면 스크립트의 글자가 바뀌었습니다. 해시로 인라인 스크립트를 허용하는 CSP(`script-src 'sha256-…'`)를 쓰면 해시를 다시 계산해 넣습니다.
  - 저장할 때 저장값 안의 모르는 키를 지우지 않습니다. 같은 주소에서 0.5.0 이하를 쓰는 다른 앱이 같은 저장 키에 다시 적으면 themeMode 가 지워집니다.
- 2e2a1f3: SwipeActions 에 고른 줄 `selected` 를 더했습니다. 고른 줄은 줄 끝 「더 보기」 칸까지 한 줄 전체가 옅은 강조 바탕(accentSoft)이 되고, 안의 ListItem 은 지금 고른 줄(`aria-current`)로 읽힙니다. ListItem 에만 `selected` 를 줘도 줄 전체가 고른 바탕이 됩니다. SwipeActions 에 `selected` 를 주면 안의 ListItem 이 `selected={false}` 여도 고른 줄로 읽혀 바탕과 어긋나지 않습니다. 안의 내용이 ListItem 이 아니면 바탕만 바뀌므로 읽기 표시는 앱이 답니다.
  
  고침: SwipeActions 안의 ListItem 에 마우스를 올리거나 누르면 그 바탕이 ListItem 칸에만 깔려 「더 보기」 칸 앞에서 끊기던 것을, 밀리는 줄 한 겹 전체에 깔리도록 고쳤습니다. 보통 줄의 올림 · 누름 색은 전과 같고 「더 보기」 칸까지 이어집니다. 고른 줄은 올려도 고른 바탕이 남고 그 위에 올림 색이 겹칩니다(누르면 전처럼 누름 색). 「더 보기」 단추를 올리거나 누른 것은 지금처럼 그 단추만 바뀝니다. 줄 안에서 뜬 Popover · Menu 속 목록(List)은 제 올림 · 누름 바탕을 그대로 칠합니다. SwipeActions 안의 ListItem 은 이제 제 바탕을 칠하지 않으므로, 앱에서 바탕을 줄 전체로 넓히려고 덧붙인 클래스가 있다면 지워도 됩니다.
- a3f43c6: MicButton 에 크기 `size`(`sm` · `md` · `lg`)를 더했습니다. 지름은 sm 40 · md 56 · lg 72이고, 크기에 맞춰 고리 둘레에 비워 두는 자리(12 · 16 · 20), 아이콘(16 · 20 · 24), 안내 글자까지의 간격이 함께 바뀝니다. 고리 배율 · 길게 누르기 · 듣는 중 상태 · 동작 줄이기는 모든 크기에서 같습니다. sm 은 보이는 원이 40 이어도 누를 수 있는 영역은 44 입니다. 주지 않으면(기본 `lg`) 지금 그대로입니다. 토큰 `micButton.sizeMd` · `micButton.sizeSm` · `micButton.ringRoomMd` · `micButton.ringRoomSm` 을 더했습니다(`--mic-button-size-md` 등).

### Patch Changes

- Updated dependencies [a3f43c6]
  - @tenseigo/design-tokens@0.6.0

## 0.5.0

### Minor Changes

- 63a7d23: Tabs 에 패널 자리 높이 `panelHeight` 를 더했습니다. `panelHeight="selected"` 를 주면 패널 자리가 고른 패널 높이만 차지해, 요약은 길고 목록은 짧은 화면에서 짧은 탭 아래가 길게 비지 않습니다. 탭을 바꾸면 높이가 직전 높이에서 새 높이로 스프링으로 바뀌고(동작 줄이기에서는 바로), 새 패널은 지금처럼 투명도로 나타납니다. 고르지 않은 패널도 높이 0 으로 접어 둘 뿐 그려 두므로 탭의 `aria-controls` 와 패널 안 입력값 · Carousel 의 넘긴 장이 그대로 남고, 숨어 있는 동안에도 안쪽 부품이 크기를 재고 제자리로 굴러갑니다. `swipeable` 과 함께 주면 쓰지 않습니다. 주지 않으면(기본 `tallest`) 지금처럼 가장 큰 패널 높이입니다.
- 63a7d23: WordEntry 에 표현 언어 `lang` 을 더했습니다. 일본어가 아닌 표현(영어 구 · 문장 등)에 `lang="en"` 처럼 주면, 후리가나 표기를 읽지 않고 글자 그대로 기본 글꼴로 그립니다. 표현은 앞 칸이 아니라 글 칸에 놓이고 뜻 · 처음 만난 장면 · `footer` 가 그 아래에 쌓여, 한 줄을 넘는 문장도 줄바꿈되어 뜻 칸을 밀어내지 않습니다. `badge` · 품사는 표현 위 한 줄로 옮기고 뒤 칸에는 듣기 버튼만 남겨, 320 폭 폰에서도 글 칸이 좁아지지 않습니다. 표현 칸에는 `lang` 속성이 붙고, 듣기 버튼 이름은 일본어 줄과 같은 「{표현} 듣기」 문구입니다. 주지 않거나 `ja` 로 시작하는 태그(`ja-JP` 등) · 빈 값이면 지금 그대로입니다.

### Patch Changes

- 63a7d23: ChatThread 계약의 임시 줄(transient) 접근성 메모를 실제 동작에 맞췄습니다. 네이티브도 기다리는 동안 뼈대 행을 숨기고, 같은 id 로 풀린 결과는 「새 메시지 보기」와 같은 판정으로 부품이 새 말로 읽어 줍니다. 앱은 기다림만 알리고 결과를 따로 알리지 않습니다(두 번 읽힘).
- @tenseigo/design-tokens@0.5.0

## 0.4.0

### Minor Changes

- 8951d3d: ChatThread 메시지에 임시 줄 표시 `transient` 를 더했습니다. 기다리는 동안 맨 끝에 두는 뼈대 말풍선처럼 곧 사라질 줄에 붙이면, 그 줄은 새 말 판정(`animateNew`)과 「새 메시지 보기」의 기준점이 되지 않습니다. 그래서 뼈대가 떠 있는 동안 그 앞에 붙는 말도 아래에서 올라오고, 위로 올려 읽는 중이면 그 말이나, 같은 id 그대로 결과로 바뀐 뼈대에 「새 메시지 보기」가 뜹니다. 임시 줄만 있는 대화는 빈 대화로 봅니다. 임시 줄 자신은 처음 나타날 때 보통 말과 같이 움직이고, 화면 읽기에는 바쁨(`aria-busy`)으로 표시됩니다. 표시하지 않으면 지금 그대로입니다.

### Patch Changes

- @tenseigo/design-tokens@0.4.0

## 0.3.0

### Minor Changes

- bcbbe4e: InlineEdit 을 밖에서 열고 닫을 수 있게 제어 속성 `editing` 과 `onEditingChange(editing, reason)` 을 더했습니다. `editing` 이 true 가 되면 눌러 시작할 때처럼 입력칸에 포커스를 주고 글자 전체를 고릅니다. 끝남은 이유(`save` · `cancel` · `blur`)와 함께 저장이 끝난 뒤에 알리고, 같은 값 저장과 Esc 취소도 알립니다. 키로 끝낸 알림은 그 키 이벤트 안에서 바로 오므로 받은 자리에서 줄을 거두고 포커스를 옮겨도 Esc 가 감싼 Sheet 로 새지 않습니다. `editing` 을 쥐고 있으면 저장이 실패해도 편집을 닫지 않고 오류 문구를 보입니다. 새 속성을 주지 않으면 지금 모양 · 동작 그대로입니다.
- bcbbe4e: ChatThread 에 새 말 등장 움직임과 확정 전 말 표시, 줄 표시 자리를 더했습니다. `animateNew` 를 주면 화면이 뜬 뒤 뒤에 붙은 말이 아래에서 올라오며 나타나고, 한 번에 여럿이면 차례로 조금씩 늦게 들어옵니다. 처음 그린 말과 앞쪽 불러오기로 앞에 붙인 말은 움직이지 않고, 동작 줄이기에서는 투명도만 바뀝니다. 메시지의 `pending`(`'sending'` 보내는 중 · `'listening'` 받아 적는 중)은 글자 줄 없이 말풍선 바탕과 대사 글자만 옅게 하고(이름 · 후리가나 · 발음 · 뜻은 그대로), 화면 읽기에는 숨은 글자로 알립니다. 받아 적는 동안은 줄에 `aria-busy` 를 둡니다. 이를 위해 SpeakerBubble 에 `faded` 를 더했습니다. 메시지의 `className` · `data` 는 말 한 줄 요소에 붙어, 앱이 부품 안쪽 구조에 기대지 않고 줄을 꾸밀 수 있습니다. 새 속성을 주지 않으면 지금 모양 그대로입니다. 토큰 `state.pending`(0.65)과 문구 사전 `chatListening`(한국어 · 일본어)을 더했습니다.
- bcbbe4e: ChatComposer 에 버튼을 품는 입력 상자 `variant="box"` 를 더했습니다. 테두리 상자 하나가 앞 도구(`leading`) · 칸 · 마이크와 뒤 도구(`mic` · `trailing`) · 주 버튼을 품고, 글이 줄을 바꾸거나 도구가 넘치면 위 칸 / 아래 도구 줄로 나뉘며 높이가 스프링으로 이어집니다. 주 버튼은 비어 있으면 「음성 모드 시작」(`onVoiceMode`), 글이 있으면 「보내기」, 상대가 답하는 중이면 「답변 정지」(`responding` · `onStop`)로 바뀌고, 이 두 상태는 기본 모양에서도 씁니다. 새 속성을 주지 않으면 지금 모양 그대로입니다. 문구 사전에 `composerVoiceMode` · `composerStop`(한국어 · 일본어)을 더했습니다.

### Patch Changes

- Updated dependencies [bcbbe4e]
  - @tenseigo/design-tokens@0.3.0

## 0.2.0

### Minor Changes

- 5483957: ChatThread 개선 요청 세 가지를 반영합니다.
  
  - 고침: 굴림 칸에 `position: relative` 를 줍니다. 말 아래 줄(footer)에 넣은 부품의 화면 읽기 전용 요소(sr-only 표 등)가 칸 밖으로 새어 바깥 화면이 길게 굴러가던 문제가 없어집니다.
  - 앞쪽 대화 불러오기: `onLoadOlder` 와 `olderStatus`(`'idle' | 'loading' | 'error' | 'end'`, LoadMore 와 같음)를 더합니다. 위 끝 근처까지 올리면 `onLoadOlder` 를 부르고, 받은 말을 `messages` 앞에 붙이면 보던 자리를 지킵니다. 앞에 붙인 말에는 「새 메시지 보기」를 띄우지 않고, 화면 읽기도 옛 말을 줄줄이 읽지 않고 「N개를 더 불러왔어요」만 읽습니다. 맨 위에는 LoadMore 가 불러오는 중 · 실패(「다시 시도」)를 보여 줍니다. 새 문구 키 `chatOlderError`(한국어 · 일본어)를 더합니다.
  - 맨 아래 유지: 굴림 칸 자체의 높이가 바뀌어도(입력 줄 위에 답변 예시 칩이 생김) 맨 아래를 보고 있었으면 맨 아래에 붙어 있습니다.
  - 표시 선택지: `otherStyle="text"` 는 상대 말을 말풍선 · 얼굴 · 이름 없이 글 문단으로, `showMeIdentity={false}` 는 내 이름과 얼굴을 숨기고, `fitMine` 은 내 말풍선을 글 길이만큼(최대 폭 88% 는 그대로) 줄입니다. 메시지의 `continued` 는 같은 사람이 이어 말할 때 얼굴과 이름을 다시 그리지 않고 간격을 좁힙니다. 모두 기본값은 지금 모양 그대로입니다.
  - SpeakerBubble 에 `identity`(`'show' | 'continued' | 'hidden'`)를 더합니다. `continued` 는 얼굴 자리를 같은 크기 빈 칸으로 두고 이름 줄과 꼬리 모서리를 빼며, `hidden` 은 얼굴과 이름 줄을 그리지 않습니다. 읽어 주는 이름 「{name}의 대사」는 그대로이고, 기본 `show` 는 지금 모양 그대로입니다. ChatThread 의 `showMeIdentity` · `continued` 가 이 속성을 씁니다.
- 5483957: 학습 부품 개선 요청 세 가지를 반영합니다.
  
  - AudioButton 천천히 버튼의 글자가 일본어 `ゆっくり` 로 고정되어 있던 것을 고칩니다. 이제 문구 사전의 새 키 `audioSlow`(한국어 「천천히」 · 일본어 「ゆっくり」)를 따릅니다. 한국어 화면에서는 「천천히」로 보입니다. 글자의 언어(`lang`)는 글자가 내장 사전 글자와 같으면 그 사전 언어(ko · ja), 앱이 넘긴 글자면 화면 언어 태그입니다. 사전에 없는 언어는 `UiTextProvider` 의 `messages.learn.audioSlow` 로 넘깁니다.
    - 한국어 화면에서도 예전처럼 「ゆっくり」를 보이려면 `messages={{ learn: { audioSlow: 'ゆっくり' } }}` 로 덮습니다. 그러면 예전처럼 일본어 글꼴과 `lang="ja"` 가 붙습니다.
  - ChatComposer 에 `autoFocus` 와 `ref`(입력칸 textarea)를 더합니다. `autoFocus` 는 화면이 뜬 뒤 스크롤 없이 칸에 커서를 두고, `disabled` 가 풀릴 때도 포커스가 아무 데도 없으면 다시 둡니다. 이미 다른 칸 · 버튼에 있는 포커스는 처음에도 가져오지 않습니다(브라우저 기본 autofocus 와 같음).
  - Flashcard 에 `swipeHint` 를 더합니다. 켜면 카드 아래에 밀기 방향 안내(← 다시 · 알아요 →)가 늘 보입니다. 기본은 꺼져 있어 지금 모양 그대로입니다.

### Patch Changes

- Updated dependencies [5483957]
- Updated dependencies [5483957]
  - @tenseigo/design-tokens@0.2.0

## 0.1.3

### Patch Changes

- 3332493: 쓰는 앱의 AI 에이전트용 지침 `AI-GUIDE.md` 를 패키지에 싣습니다. 앱의 AGENTS.md · CLAUDE.md 에 `node_modules/@tenseigo/ui/AI-GUIDE.md` 를 따르라는 한 줄을 두면, 에이전트가 부품을 먼저 찾고 → 기존 부품으로 대신할 수 있는지 보고 → 그래도 없을 때만 직접 만듭니다. 개선 요청 이슈 초안은 쓸지 먼저 묻고(「앞으로 묻지 마」면 다시 묻지 않음), 개발자가 확인한 뒤에만 올립니다.
- Updated dependencies [3332493]
  - @tenseigo/design-tokens@0.1.3

## 0.1.2

### Patch Changes

- 406eaa3: ThemeProvider 에 준 밀도(defaults.density)와 실제로 그린 밀도가 다르면 개발 모드에서 콘솔 경고를 냅니다. 관리 화면 앱은 첫 화면 스크립트(`makeThemeInitScript({ density: 'admin' })`)와 `ThemeProvider` 둘 다에 같은 밀도를 줍니다. Vite 로 빌드한 운영 화면에서 DataTable 의 개발용 경고가 나오던 문제도 고쳤습니다. 함께 실린 DESIGN.md 에 로고 · 파비콘 범위, 「학습 화면 규칙」 표시, 그림 카드 격자 규칙을 더했습니다.
- Updated dependencies [406eaa3]
  - @tenseigo/design-tokens@0.1.2

## 0.1.1

### Patch Changes

- 8f2ff30: 문서 · 주석 · 부품 계약의 설명 글을 특정 앱에 묶이지 않은 말로 다듬었습니다. 부품의 모양 · 동작 · 이름은 그대로라 올리기만 하면 됩니다.
- e8227c4: @tenseigo/ui 에 디자인 정본(DESIGN.md)을 함께 싣습니다. 설치하면 `node_modules/@tenseigo/ui/DESIGN.md` 에서 원칙 · 토큰 표 · 움직임 · 부품 명세를 바로 읽을 수 있습니다.
- Updated dependencies [8f2ff30]
- Updated dependencies [e8227c4]
  - @tenseigo/design-tokens@0.1.1

## 0.1.0

### Minor Changes

- 첫 공개 배포. 디자인 시스템을 npm 으로 냅니다 — 부품은 파일마다 JS + .d.ts 로 빌드하고('use client' 유지), `@tenseigo/ui/styles.css` 가 부품 클래스를 스스로 Tailwind 에 알립니다. React 짝 의존성은 ^19. 워크스페이스로 원본을 쓰던 앱에서 올리는 법은 문서 사이트 「변경 기록」 0.1.0 을 봅니다.

### Patch Changes

- Updated dependencies
  - @tenseigo/design-tokens@0.1.0
