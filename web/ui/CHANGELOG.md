# @tenseigo/ui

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
