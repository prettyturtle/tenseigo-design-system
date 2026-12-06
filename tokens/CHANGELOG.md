# @tenseigo/design-tokens

## 0.9.0

### Minor Changes

- 30f8907: ChatThread 의 메시지에 `plain` 을 더했습니다. 한 대화 안에서 그 말만 일반 채팅 글(`true`) 또는 후리가나가 붙은 대사(`false`)로 그리고, 주지 않으면 지금처럼 대화의 `plain` 을 따릅니다. 대사 모양, `revealable` 기본값, 글 문단(`otherStyle="text"`) 모양이 모두 그 말의 값을 따르고 다른 말은 그대로입니다.
  
  글 그대로인 줄 안의 `{漢字|かんじ}` 만 후리가나로 그리는 `plainRuby` 를 SpeakerBubble(`plain` 과 함께)과 ChatThread(대화 전체, 메시지마다 덮어쓰기)에 더했습니다. 나머지 글 · 줄바꿈 · 본문 크기는 그대로이고, 일본어(`lang="ja"` · 일본어 글꼴)는 후리가나 조각에만 붙습니다. 학습자가 직접 친 말처럼 `{ }` 를 글 그대로 보여야 하는 말에는 메시지 `plainRuby: false` 를 줍니다. 새 속성을 주지 않으면 지금 그림 그대로입니다.

## 0.8.0

### Minor Changes

- 2d5cbf5: SpeechResult 에 낱말의 언어 `wordLang`(BCP 47, 기본 `ja`)을 더했습니다. 영어처럼 일본어가 아닌 문장이면 `wordLang="en"` 처럼 넘깁니다. 낱말과 받아 적는 중인 글(`interim`)에만 그 `lang` 이 붙어 화면 읽기가 그 언어 발음으로 읽고, 판정 글자(「, 정답」 등) · 「인식된 말 없음」 · 묶음 이름은 화면 언어 그대로 읽습니다. 일본어가 아니면 후리가나 표기를 읽지 않고 글자 그대로 기본 글꼴로 그리며, 기본 모양과 글자만 모양(`variant="compact"`) 둘 다 됩니다. 묶음 전체에 `lang` 을 주면 판정 글자까지 그 언어로 읽히므로 `wordLang` 을 씁니다. 주지 않으면(또는 `ja` · `ja-JP` · 빈 값) 지금 그림 그대로입니다.

### Patch Changes

- 2d5cbf5: Resizable 에 `stackBelow` 를 주면 넓은 나란히 배치에서도 목록 패널(첫 패널 · `stackedHeight` 를 준 패널)에 Tab 이 한 번 더 멈추던 것을 고쳤습니다. 이 패널들은 실제로 위아래로 쌓여 높이가 묶인 동안에만 Tab 으로 가서 키보드로 스크롤합니다. 쌓기는 CSS 컨테이너 쿼리라 쌓였는지는 화면이 뜬 뒤에 틀의 배치를 읽어 알고, 서버 첫 화면에는 Tab 멈춤이 없어 하이드레이션 결과는 그대로입니다.

## 0.7.0

### Minor Changes

- 7a81a31: SpeechResult 에 누락 판정 `judge: 'missing'`(본보기 문장에 있는데 말하지 않은 낱말)과 표 칸에 넣는 글자만 모양 `variant="compact"` 를 더했습니다. 누락은 바탕을 칠하지 않고 짧은 점선 테두리(`color.borderInput`)와 옅은 글자(`color.textMuted`)로 빈자리를 보이며, 화면 읽기는 낱말 뒤에 「, 누락」(일본어 「, 言い漏れ」)을 붙여 읽습니다. compact 는 점수 · 듣기 버튼 · 낱말 상자 없이 판정 바탕과 밑줄(비슷함 긴 점선 · 오답 실선 · 누락은 옅은 글자 색 `color.textMuted` 의 짧은 점선)만 칠한 글이 놓인 칸의 글 크기로 흐르며 칸 폭에서 줄을 바꾸고, 낱말도 받아 적는 중인 글도 없으면 「인식된 말 없음」(일본어 「認識された言葉なし」)을 보입니다. 관리 화면 표에서는 `label` 을 「인식 결과」처럼 넘깁니다(기본 「내가 말한 문장」은 학습자 시점). 학습 문구 사전(`LearnText`)에 판정 이름 `missing` 을, 문구 사전(`UiText`)에 `speechEmpty` 를 더했습니다. 정답 · 비슷함 · 오답의 모양과 variant 를 주지 않은 그림은 그대로입니다. `SpeechJudge` 로 빠짐없는 표나 switch 를 만든 코드는 `'missing'` 칸을 더해야 합니다.
- 98f4c8e: ContentDiff 가 대사가 아닌 여러 줄 글도 비교합니다. before · after 의 `lines` 에 문자열을 한 줄씩 넣으면(`text.split(/\r?\n/)`) 인물 · 일본어 · 한국어 칸 없이 글만 보이고, 줄 맞춤 · 바뀐 줄 · 더한 줄 · 뺀 줄 · 바뀐 글자 표시는 장면과 같습니다. 빈 문자열은 빈 줄로 한 줄을 차지하고, 긴 줄은 칸 안에서 접히며 앞 공백(들여쓰기)은 그대로 둡니다. 여러 줄 글 버전의 타입 `TextVersion` 을 더했습니다. before · after 는 둘 다 장면이거나 둘 다 글이어야 하며, 섞어 넘기면 타입 오류가 납니다. 줄 맞춤은 수백 줄까지의 글에 맞춰져 있습니다. 장면(`SceneLine[]`)을 넘기는 코드는 그대로입니다.
- 5d864a9: SaveBar 에 저장만 막는 `saveDisabled` 를 더했습니다. 검사에 걸린 칸이 있어 아직 저장할 수 없는 변경이면 저장 버튼만 꺼지고(누르기 · Enter · Space 모두 `onSave` 를 부르지 않음), 막대 · 「취소」 · 막대 글 · `guardUnload` · 편집 잠금 띠는 그대로입니다. 꺼진 저장 버튼은 막대 글을 설명(`aria-describedby`)으로 읽으므로, 무엇을 고치면 되는지 `message` 에 적습니다. `message` 를 주지 않으면 막대 글은 「아직 저장할 수 없어요. 오류가 있는 칸을 수정해 주세요.」(일본어 「まだ保存できません。エラーのある項目を修正してください。」)이고, 문구 사전에 `saveBlocked` 를 더했습니다. 저장을 누른 뒤 검사에서 오류가 나 `saveDisabled` 를 켜면 꺼진 버튼이 포커스를 잃으므로 포커스를 고칠 칸으로 옮깁니다. `saveDisabled` 를 주지 않으면 지금 그대로입니다.
- f106eef: Resizable 에 좁은 칸에서 패널을 위아래로 쌓는 `stackBelow`(`sm` · `md` · `lg` · `xl`)를 더했습니다. 좌우 배치에서 가장 가까운 `@container` 칸(AdminShell 의 틀 등)의 폭이 그 breakpoint(640 · 768 · 1024 · 1280)보다 좁으면, 손잡이를 숨기고(Tab · 읽어 주기에서도 빠짐) 첫 패널은 화면 높이의 40% 안에서 스크롤, 나머지 패널은 내용 길이대로 이어지게 쌓습니다. 넓어지면 조절해 둔 크기로 돌아오고, 쌓인 동안은 저장한 크기(`storageKey`)를 덮어쓰지 않습니다. 대화처럼 자기 칸 안에서 스크롤해야 하는 패널은 `stackedHeight`(숫자는 px, 문자열은 CSS 길이)로 쌓였을 때의 높이를 줍니다. CSS 컨테이너 쿼리로만 바뀌어 서버 첫 화면과 같습니다. 주지 않으면 지금 그대로입니다. 위에 `@container` 칸이 없으면 쌓이지 않고, 사이에 다른 `@container` 칸(FormSection · DataTable 등)이 있으면 그 칸 폭으로 잽니다.

## 0.6.0

### Minor Changes

- a3f43c6: MicButton 에 크기 `size`(`sm` · `md` · `lg`)를 더했습니다. 지름은 sm 40 · md 56 · lg 72이고, 크기에 맞춰 고리 둘레에 비워 두는 자리(12 · 16 · 20), 아이콘(16 · 20 · 24), 안내 글자까지의 간격이 함께 바뀝니다. 고리 배율 · 길게 누르기 · 듣는 중 상태 · 동작 줄이기는 모든 크기에서 같습니다. sm 은 보이는 원이 40 이어도 누를 수 있는 영역은 44 입니다. 주지 않으면(기본 `lg`) 지금 그대로입니다. 토큰 `micButton.sizeMd` · `micButton.sizeSm` · `micButton.ringRoomMd` · `micButton.ringRoomSm` 을 더했습니다(`--mic-button-size-md` 등).

## 0.5.0

No changes in this release.

## 0.4.0

No changes in this release.

## 0.3.0

### Minor Changes

- bcbbe4e: ChatThread 에 새 말 등장 움직임과 확정 전 말 표시, 줄 표시 자리를 더했습니다. `animateNew` 를 주면 화면이 뜬 뒤 뒤에 붙은 말이 아래에서 올라오며 나타나고, 한 번에 여럿이면 차례로 조금씩 늦게 들어옵니다. 처음 그린 말과 앞쪽 불러오기로 앞에 붙인 말은 움직이지 않고, 동작 줄이기에서는 투명도만 바뀝니다. 메시지의 `pending`(`'sending'` 보내는 중 · `'listening'` 받아 적는 중)은 글자 줄 없이 말풍선 바탕과 대사 글자만 옅게 하고(이름 · 후리가나 · 발음 · 뜻은 그대로), 화면 읽기에는 숨은 글자로 알립니다. 받아 적는 동안은 줄에 `aria-busy` 를 둡니다. 이를 위해 SpeakerBubble 에 `faded` 를 더했습니다. 메시지의 `className` · `data` 는 말 한 줄 요소에 붙어, 앱이 부품 안쪽 구조에 기대지 않고 줄을 꾸밀 수 있습니다. 새 속성을 주지 않으면 지금 모양 그대로입니다. 토큰 `state.pending`(0.65)과 문구 사전 `chatListening`(한국어 · 일본어)을 더했습니다.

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

## 0.1.3

### Patch Changes

- 3332493: 쓰는 앱의 AI 에이전트용 지침 `AI-GUIDE.md` 를 패키지에 싣습니다. 앱의 AGENTS.md · CLAUDE.md 에 `node_modules/@tenseigo/ui/AI-GUIDE.md` 를 따르라는 한 줄을 두면, 에이전트가 부품을 먼저 찾고 → 기존 부품으로 대신할 수 있는지 보고 → 그래도 없을 때만 직접 만듭니다. 개선 요청 이슈 초안은 쓸지 먼저 묻고(「앞으로 묻지 마」면 다시 묻지 않음), 개발자가 확인한 뒤에만 올립니다.

## 0.1.2

### Patch Changes

- 406eaa3: ThemeProvider 에 준 밀도(defaults.density)와 실제로 그린 밀도가 다르면 개발 모드에서 콘솔 경고를 냅니다. 관리 화면 앱은 첫 화면 스크립트(`makeThemeInitScript({ density: 'admin' })`)와 `ThemeProvider` 둘 다에 같은 밀도를 줍니다. Vite 로 빌드한 운영 화면에서 DataTable 의 개발용 경고가 나오던 문제도 고쳤습니다. 함께 실린 DESIGN.md 에 로고 · 파비콘 범위, 「학습 화면 규칙」 표시, 그림 카드 격자 규칙을 더했습니다.

## 0.1.1

### Patch Changes

- 8f2ff30: 문서 · 주석 · 부품 계약의 설명 글을 특정 앱에 묶이지 않은 말로 다듬었습니다. 부품의 모양 · 동작 · 이름은 그대로라 올리기만 하면 됩니다.
- e8227c4: @tenseigo/ui 에 디자인 정본(DESIGN.md)을 함께 싣습니다. 설치하면 `node_modules/@tenseigo/ui/DESIGN.md` 에서 원칙 · 토큰 표 · 움직임 · 부품 명세를 바로 읽을 수 있습니다.

## 0.1.0

### Minor Changes

- 첫 공개 배포. 디자인 시스템을 npm 으로 냅니다 — 부품은 파일마다 JS + .d.ts 로 빌드하고('use client' 유지), `@tenseigo/ui/styles.css` 가 부품 클래스를 스스로 Tailwind 에 알립니다. React 짝 의존성은 ^19. 워크스페이스로 원본을 쓰던 앱에서 올리는 법은 문서 사이트 「변경 기록」 0.1.0 을 봅니다.
