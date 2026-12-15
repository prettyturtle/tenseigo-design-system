# @tenseigo/ui

## 0.17.0

### Minor Changes

- 3ed8fc2: 관리 화면에 AdminPage 를 더했습니다 — AdminShell 안 화면마다 ☰ 가 든 머리 막대와 굴러가는 본문(main)을 같은 여백으로 그립니다. 패키지에 화면 본보기(`templates/backoffice` — 틀 · 로그인 · 홈 · 목록 · 상세)를 싣고, AI-GUIDE.md 에 새 관리 화면은 본보기를 복사해서 시작하라는 안내를 더했습니다.

### Patch Changes

- @tenseigo/design-tokens@0.17.0

## 0.16.0

### Minor Changes

- 01af674: SwiftUI TTabBar 에 가운데 강조 탭(TTabBarItem prominent)과 동작 탭(action)을 더했습니다. 탭이 홀수 개일 때 가운데 탭이 막대 위로 솟은 포인트 색 원이 되고, action 을 주면 눌러도 고른 탭이 바뀌지 않습니다. 쓰지 않으면 모양은 그대로입니다.

### Patch Changes

- f0b194c: SwiftUI 후리가나도 최소 크기(type.ruby.minSize 10, 큰 글자 설정을 따름)보다 작아지지 않습니다. 짝 맞추기 낱말 칸은 칸에 들어가는 만큼만 키웁니다.
- Updated dependencies [f0b194c]
- Updated dependencies [01af674]
  - @tenseigo/design-tokens@0.16.0

## 0.15.1

### Patch Changes

- be93e2a: 후리가나가 10px(새 토큰 `type.ruby.minSize`)보다 작아지지 않습니다. 본문이 20px 보다 작은 곳(앱 본문 17px, 관리 화면)에서 0.5배로 줄어 읽기 어렵던 후리가나가 10px 로 커집니다. 본문이 20px 이상이면 그대로입니다. MatchPairs 낱말 칸에서는 10px 로 칸에 들어가지 않을 때만 들어갈 만큼 줄입니다. 줄 수와 글자 크기 단계는 전과 같고, 후리가나가 커진 만큼 칸이 조금 높아질 수 있습니다(줄 바꾼 상자 폭도 1px 남짓 달라질 수 있음).
- @tenseigo/design-tokens@0.15.1

## 0.15.0

### Minor Changes

- 43c003a: TabBar 에 가운데 강조 탭(`prominent`)을 더했습니다. 탭이 홀수(3 · 5)개일 때 가운데 탭이 막대 위로 솟은 포인트 색 원이 되고, 탭에 `onPress` 를 주면 탭 대신 동작으로 씁니다(눌러도 고른 탭이 바뀌지 않음). 새 토큰 `tabBar.centerSize` · `tabBar.centerRing`. 새 속성을 주지 않으면 지금 모양 그대로입니다.

### Patch Changes

- @tenseigo/design-tokens@0.15.0

## 0.14.2

### Patch Changes

- c8a30d0: Brand 로고 칸 설명(계약 · 타입 설명)에 남아 있던 내부 작업 이름을 지웠습니다.
- @tenseigo/design-tokens@0.14.2

## 0.14.1

### Patch Changes

- 001b82d: Table 칸 안의 화면 낭독기용 숨은 글(sr-only)이 좁은 화면에서 페이지를 옆으로 넘치게 하던 것을 고쳤습니다. Button block 을 가로 줄에 다른 버튼과 함께 두면 옆 버튼이 칸 밖으로 밀려나던 것을 고쳤습니다(남은 폭만 채움). 혼자 있는 block 버튼과 표의 보이는 모양은 그대로입니다.
- @tenseigo/design-tokens@0.14.1

## 0.14.0

### Minor Changes

- a569716: 부품 계약의 SwiftUI · Compose 메모가 실제 토큰 이름을 씁니다. 없는 이름 `TenseigoColor` · `TenseigoType` · `TenseigoFont` · `TenseigoTokens.socialButton*` 은 환경 값(SwiftUI `ts.colors` · `ts.type` · `ts.springs`, Compose `Tenseigo.colors` · `Tenseigo.type`)과 부품 토큰(`TenseigoComponent.SocialButton`)으로, 글자는 `.font(...)` 대신 `.tenseigoText(...)` 로 고쳤습니다. 이름 규칙은 DESIGN.md 「이름 규칙」에 있습니다.
  
  네이티브 토큰도 이 규칙에 맞췄습니다. `Tokens.kt` 의 글자 묶음(`TenseigoTypeScale`)은 자체 타입 대신 Compose `TextStyle` 을 담아 `style = Tenseigo.type.body` 로 바로 씁니다(`TenseigoTextStyle` 은 없어졌습니다). `Tokens.swift` 의 `TenseigoFontFamily` 는 `sans` · `jp` · `mono` 세 경우를 가진 열거형이 되었고, 글꼴 이름 목록은 `.names` 로 읽습니다.
- 9b2afbc: SwiftUI 를 웹 0.11.0 에 맞췄습니다. WordEntry 에 layout(.horizontal · .stacked), AnswerLine · WordTile 에 size(.md · .sm), ScrollFog 에 fade(.md · .lg), ChatComposer 에 wrapSuggestions 를 더했습니다. 고친 것은 세 가지입니다. Menu 를 키보드로 시트로 열면 고른 항목(없으면 첫 항목)에 키보드 포커스를 두고, ListItem 의 긴 글자 값은 한 줄 말줄임으로 자르며, MatchPairs 는 좁은 칸에서 열 밖으로 밀리지 않습니다. ChatComposer 의 답변 예시 칩 줄은 넘칠 때 끝을 흐립니다. Swift 토큰에는 TenseigoContainer.matchPairs(296)가 새로 나갑니다. 새로 더한 값(layout · size · fade · wrapSuggestions)은 주지 않으면 지금 모양 그대로지만, 고친 세 가지와 칩 줄 흐림은 기본 모양 · 동작이 바뀝니다.
- SwiftUI 부품이 웹 0.6.0 의 개선 요청 #15 – #18 반영분을 따라왔습니다.
  
  - TChatComposer 에 `refocusOnSend`(`.always` 기본 · `.never` · `.auto`) — `.never` 면 칸에 커서가 있을 때 보낸 뒤 커서를 빼 키보드를 내리고, `.auto` 면 하드웨어 키보드를 쓸 때만 칸에 둡니다. 키보드로 보내기 버튼 · 칩을 눌러 보냈으면 어느 값이든 칸으로 돌아가고, 앱이 onSend 에서 옮긴 포커스는 그대로 둡니다. 꺼졌던 칸이 다시 켜질 때의 autoFocus 도 이 값을 따릅니다. 주지 않으면 손가락으로 쓰는 동작은 지금 그대로이고, 하드웨어 키보드로 보내기 버튼 · 칩에 포커스를 옮겨 보냈을 때만 이제 칸으로 돌아갑니다(전에는 꺼진 버튼에서 포커스가 사라졌습니다).
  - TMicButton 에 `size`(`.sm` 40 · `.md` 56 · `.lg` 72, 기본 `.lg`) — 고리 자리 · 아이콘 · 안내 간격이 함께 바뀌고, `.sm` 도 누르는 영역은 44 입니다. 토큰 Tokens.swift 에 `TenseigoComponent.MicButton.sizeMd · sizeSm · ringRoomMd · ringRoomSm` 이 생겼습니다.
  - SwipeActions 고른 줄 · 테마 「시스템 설정」은 부품을 바꾸지 않고 쓰는 법을 문서와 계약에 적었습니다 — 고른 줄은 `TListItem(..., selected: true)` 가 행 전체에 고른 바탕을 깔고, 시스템 설정은 `.tenseigo(theme: nil)` 이며 TThemeToggle 에는 지금 보이는 밝기(`ts.theme`)를 넘깁니다.
- SwiftUI TSpeechResult 에 누락 판정(`judge: .missing`)과 표 칸에 넣는 글자만 모양(`variant: .compact`)을 더했습니다. 누락은 바탕 없이 짧은 점선 테두리(borderInput)와 옅은 글자(textMuted)로 그리고 「, 누락」으로 읽습니다. 글자만 모양은 점수 · 듣기 버튼 · 낱말 상자 없이 판정 바탕과 밑줄만 칠한 글이 놓인 칸의 글자 스타일로 줄을 바꾸며 흐르고, 비면 「인식된 말 없음」을 보입니다. `TSpeechResult.Judge` 로 빠짐없는 switch 를 쓴 코드는 `.missing` 칸을 더해야 합니다.
- SwiftUI TSpeechResult 에 낱말의 언어 `wordLang`(기본 `"ja"`)을 더했습니다. 일본어가 아닌 문장이면 언어를 넘깁니다(예: `"en"`). 낱말과 받아 적는 중인 글에만 그 언어가 붙어 VoiceOver 가 그 언어 발음으로 읽고, 판정 글자 · 「인식된 말 없음」 · 묶음 이름은 화면 언어 그대로입니다. 후리가나 표기를 읽지 않고 글자 그대로 기본 글꼴로 그리며, 기본 모양 · 글자만 모양 둘 다 됩니다. 주지 않으면 지금처럼 일본어입니다.
- SwiftUI ChatThread 에 말마다 plain · plainRuby(TChatMessage.plain · plainRuby)와 대화의 plainRuby 를, SpeakerBubble 에 plainRuby 를 더했습니다 — 웹 0.9.0 과 같습니다. 글 그대로인 줄 안의 `{漢字|かんじ}` 만 후리가나로 그리고, 후리가나가 든 줄만 위가 늘어납니다. VoiceOver 는 글 전체를 한 번에 읽고, 후리가나 조각의 한자만 일본어 음성으로 읽습니다. 주지 않으면 지금과 같습니다.
  
  ChatThread 대사 줄 안의 후리가나 대사(TRubyText)가 VoiceOver 에서 글자마다 따로 읽히던 것도 고쳤습니다.
- b13abff: SwiftUI 부품 165개(계약이 있는 부품 전부, 시스템 기능 조합 포함)가 생겼습니다 — 학습(TChatThread · TChatComposer · TRubyText · TSpeakerBubble · TTypewriterText · TAudioButton · TMicButton · TPitchAccent · TSpeechResult · TChoiceCard · TWordTile · TAnswerLine · TMatchPairs · `.tFeedbackSheet` · TKanaCard · TKanaKeypad · TStrokeTrace · TFlashcard · TWordEntry · TProgressDots · TStreakCounter · TBondHearts · TLevelUp · TReportCard · TCharacterCard · TCharacterReaction · TTimelineSlot · TDailySchedule · TShareCard · TStickerBook), 도장(공용 TStamp 와 내장 도장 32개, TSealStamp · TSchoolStamp · TSeasonStamp · TNameSeal · TStampRally · TRadioTaisoCard — 도장 모양은 웹 정의에서 뽑은 stamps.json 을 함께 실어 세 플랫폼이 같습니다), 소개 페이지(TBrand · THero · TFeatureCard · TCTABand · TTestimonial · TFAQ · TMarquee · TPricingCard · TRotatingWords · TVideoDialog), 자료 보기(TCalendarHeatmap · TCommentThread · TEventCalendar · TRadarChart), 알림(TToast · `.tToaster` · TInlineAlert · TBanner · TErrorSummary), 고르기 목록(TSelect · TMultiSelect · TCombobox), 이동(TTabBar · TTabs · TSteps · TWizard · TSidebar · TIndexBar · TPagination · TTableOfContents), 날짜 · 시각(TCalendar · TDatePicker · TTimePicker · TWheelPicker), 고급 입력(TTagInput · TInlineEdit · TMentionInput · TTreeSelect · TCascader · TPhotoAttach · TImageCropper · TSignaturePad · TSwatchPicker), 겹 나머지(`.tLightbox` · `.tTour`), 표 · 구조(TTable · TDescriptionList · TTimeline · TTree · TChecklist), 동작 나머지(TSplitButton · TToolbar · TThemeToggle), 개발자 보기(TCodeBlock · TJsonViewer · TQRCode · TKbd · TDeviceFrame), 화면 틀(TAppScreen · TTopBar · TScreenTop, 쌓기는 시스템 NavigationStack), 떠 있는 것 · 창(TPopover · `.tTooltip` · THelpTip · TMenu · `.tContextMenu` · `.tDialog` · `.tSheet` · `.tActionSheet`), 입력칸(TFieldFrame · TTextField · TPhoneField · TNumberStepper), 동작(TSocialButton · TCopyButton · TBottomCTA), 알림함 · 표시(TNotificationCenter · TAiLabel · TSeasonParticles), 줄바꿈 배치 TFlowLayout(줄 정렬 `alignment:` 앞 · 가운데 · 끝 · 사이), 목록(TList · TListItem · TLoadMore · TAccordion, 밀어서 동작 · 당겨서 새로고침은 시스템 `.swipeActions` · `.refreshable`), 상태 화면(TProgress · TGauge · `.tLoadingOverlay` · TEmptyState · TResult), 작은 표시(TSpinner · TDivider · TBadge · `.tIndicator` · TSkeleton), 버튼(TButton · TButtonStyle · TIconButton · TButtonGroup · TLink), 고르기(TCheckbox · TCheckboxGroup · TRadioGroup · TSwitch · TAgreement), 설정 조작(TChip · TSegmentedControl · TSlider · TRangeSlider · TRating), 카드 · 그림(TCard · TImage · TAvatar · TAvatarGroup · TTag · TTagGroup), 숫자 · 시간(TPrice · TCountdown · TStopwatch · TRelativeTime, 굴러가는 숫자는 시스템 `.contentTransition(.numericText())`), 넘기기 · 글(TCarousel · TScrollFog · TTruncate · THighlight · TProse). 모양 · 움직임 · 진동 · 읽어 주는 글은 계약과 웹을 따르고 토큰만 씁니다. `.tenseigoText` 가 `weight:` 를 받아 계약이 단계와 다른 굵기를 정한 자리(「caption 600」)를 그립니다. 기본 문구에 체크 상자 「일부 선택됨」(`checkboxMixed`), 펼침 상태 「펼쳐짐 · 접힘」(`accordionExpanded` · `accordionCollapsed`), 오류 상태 「오류」(`invalidState`), 요금제 카드(`pricingRecommended` · `pricingPerMonth` · `pricingWon` · `pricingSaveYearly` · `pricingBilledYearly` · `pricingFreeNote` · `pricingPlan`), 자주 묻는 질문 제목(`faqTitle`), 트리 펼치기 · 접기(`treeExpand` · `treeCollapse`), 사진을 읽지 못함(`photoFailed`), 라디오 체조 카드 기본 제목(`radioTaisoTitle`), 일정 달력을 화면 읽기에서 옮기는 안내(`calendarSwipeHint`)이 더해졌습니다. AI-GUIDE.md 에 SwiftUI 앱용 「SwiftUI 앱」 절과 연결 한 줄이 생겼습니다. `.tenseigo()` 가 안쪽 시스템 부품의 tint 를 계절 포인트 색(accentStrong)으로 정합니다 — 앱 색을 쓰려면 `.tenseigo()` 안쪽에서 `.tint` 를 겁니다. TCopyButton 에 `sensitive:`(기기 밖으로 안 나가고 2분 뒤 사라지는 복사), TTextField 에 `revealed:` 가 있습니다. 웹 PhoneField 는 전각 숫자(０１０…)를 반각으로 받습니다. 웹 RangeSlider 는 두 손잡이가 범위 끝에서 겹쳐 있으면 움직일 수 있는 쪽을 잡습니다(전에는 끌기가 멈췄습니다). TPhotoAttach 는 사진의 위치 정보를 빼고 받습니다(`keepsLocation: true` 로 남김). TCodeBlock · TJsonViewer 에 `sensitiveCopy`, TChecklistItem 에 걸러 받는 `untrustedHref:`, TVideoDialog · TAudioButton 은 https · 앱 안 파일 주소만 재생하고 그 밖은 실패로 알리며(`onError:`), `.tIndicator` 에 `dotSize` · `countSide` 가 있습니다. 카탈로그 접근성 검사(밝게 · 어둡게)를 모든 부품 페이지에 돌려 고쳤습니다 — TSwitch · TCheckbox 가 이름과 꺼짐을 읽고, TCountdown · TStopwatch 는 남은 · 지난 시간을 말로 읽고, TProgress · TGauge 고리 안 숫자는 큰 글자에서 줄어들어 들어맞고, TCarousel 칸 설명은 웹 Card 처럼 잘리지 않습니다. 문서의 SwiftUI 예제와 계약 메모를 실제 API 에 맞췄고, 문서의 SwiftUI 예제는 이제 실제 부품으로 컴파일해 검사합니다.
- 7ba42ce: SwiftUI TDeviceFrame 에 variant(.default · .realistic)를 더했습니다(웹 0.10.0 과 같음). .realistic 은 요즘 대표 휴대폰 비율(화면 402 × 874)의 금속 테 · 옆 버튼 · 카메라 자리 · 상태 줄 · 홈 표시를 그리고, 칸이 좁으면 모든 치수가 같은 비율로 줄어듭니다. 몸체는 화면 모드와 상관없이 어둡고 상태 줄 · 홈 표시는 화면 모드를 따릅니다. phone sm · md 에만 있고 lg · browser 는 기본 모양입니다. 주지 않으면 지금 모양 그대로입니다.
- e54d6c8: SwiftUI 화면 틀 · 행동 · 자료 표시 부품을 앱이 가져다 쓰기만 하면 되게 고쳤습니다.
  
  - `TAppScreen(aside:)` 를 더했습니다 — 틀 폭이 1024 이상이면 본문 오른쪽 칸에 붙어 따라오고, 좁으면 본문 아래로 내려갑니다. 아이폰을 가로로 돌리면 위 막대와 아래 칸도 본문과 함께 흘러갑니다(DESIGN.md 6장 「가로 화면」).
  - 시스템 「굵은 글씨」 설정을 모든 글자가 따릅니다. 아이패드 포인터를 올리면 누르는 부품이 옅게 덮입니다(웹 hover 와 같습니다).
  - `TPagination` 번호 줄이 아이폰 폭을 넘치면 그 줄만 가로로 굴러갑니다. `TTable` 은 한 벌만 그리고, 이름이 없으면 「표」로, `TTimeline` 은 「타임라인」으로 읽습니다.
  - 큰 글자에서 길게 누르면 크게 보기(`TTabBar` · `TIconButton` · `TButton` · `TTopBar` 제목 · `TTabs` · `TChip`)를 켰고, 큰 글자에서 넘치던 `TCard`(나눈 머리) · `TChip` · `TSplitButton` · `TCTABand` · `TPitchAccent` · `TKbd` 가 줄을 바꾸거나 쌓습니다.
  - `TTree` 는 하드웨어 키보드 화살표로, `TEventCalendar` 일정은 Space 로 들고 화살표로 옮기고 읽기 프로그램 동작(하루 앞 · 뒤, 끝 시각)으로도 옮길 수 있습니다.
  - `TChatThread` 는 넓은 화면에서 가운데 열에 놓이고, `TSidebar` 는 NavigationSplitView 칸 폭을 막대 폭에 맞춥니다. `TBottomCTA` 단추 줄은 폭이 바뀌어도 상태가 남습니다.
  
  이전 버전에서 올리는 법
  
  1. `TAppScreen<…>` 형을 직접 적었다면 새로 생긴 Aside 자리에 `EmptyView` 를 넣습니다.
- e54d6c8: SwiftUI 입력 부품을 앱이 따로 손보지 않아도 되게 고쳤습니다.
  
  - 키보드: 키보드 종류를 주지 않으면 자동 채우기 종류로 고르고(이메일 · 웹 주소(URL) · 전화), 이메일 · 웹 주소(URL) · 아이디 칸은 첫 글자를 대문자로 바꾸지 않습니다. `TTextField` · `TTagInput` · `TCombobox` · `TPhoneField` 에 `onNext` 가 생겨, 주면 반환 키와 키보드 위 막대가 「다음」이 되고 다음 칸으로 초점을 넘깁니다. 칸 밖을 눌러 키보드를 내릴 때, 누른 버튼이 다른 칸으로 초점을 옮겼으면 그 칸의 키보드는 그대로 둡니다.
  - 입력기 조합: `TTagInput` 은 일본어 · 한국어를 조합하는 동안 쉼표로 나누지 않고, 칸을 떠나면 친 글을 태그로 넣습니다. `TInlineEdit` 의 글자 수 상한과 `TMentionInput` 의 찾기는 조합이 끝난 뒤에 겁니다. `TChatComposer` 는 조합 중에 보내도 확정한 글을 보내고 칸을 비웁니다.
  - 목록: `TCombobox` 는 칸 아래 자리가 키보드에 가리면 목록을 칸 위로 엽니다. `TTagInput` · `TMentionInput` 의 추천 목록은 열리면 키보드에 가리지 않게 화면을 굴립니다. 하드웨어 키보드의 ↑↓ · Return 으로 추천 · 보기를 고릅니다.
  - 넓은 화면: `TCascader` · `TTreeSelect` 는 아이패드 · 맥에서 칸에 붙는 팝오버로 엽니다. `TSelect` · `TMultiSelect` · `TCombobox` 와 함께, 열린 채 기기를 돌리거나 창 크기가 바뀌어도 연 모양을 지킵니다. `TSignaturePad` 는 그은 때의 칸 비율을 저장해 칸 폭이 바뀌어도 서명을 늘이지 않습니다(`Value.aspect`).
  - `TChatComposer`: `sendDisabled` 로 보내기만 끄면 칸과 키보드가 그대로입니다. 보낸 뒤나 fill 칩을 고른 뒤에는 키보드를 올리지 않습니다. 하드웨어 키보드의 Return 은 보내기(Shift+Return 은 줄바꿈)이고, 바탕은 홈 표시줄까지 내려갑니다.
  - 읽기 프로그램: `TTextField` · `TNumberStepper` · `TRadioGroup` 의 오류는 값과 함께, `TCheckbox` 는 이름 뒤에 읽어 힌트를 끈 사람도 듣습니다. `TSelect`(시트) · `TMultiSelect` · `TCombobox` · 날짜 · 시각 고르기는 펼침 · 접힘을 읽습니다. `TSwitch` 는 기기의 「켬/끔 레이블」을 켰을 때만 길에 I · O 표시를 그립니다.
  - `TCascader` · `TTreeSelect` · `TMultiSelect` 의 찾기 칸은 `TTextField` 검색 칸이라 초점 고리 · 지우기 단추가 웹과 같습니다.
  
  이전 버전에서 올리는 법
  
  1. 상대가 답하는 동안 보내기를 막으려고 `disabled: true` 로 두던 `TChatComposer` 는 `sendDisabled: true` 로 바꿉니다. `disabled` 는 칸까지 꺼 키보드가 내려갑니다.
  2. 다음 칸으로 넘기려고 `submitLabel: .next` 와 `onSubmit` 에서 초점을 옮기던 칸은 `onNext:` 하나로 바꿀 수 있습니다(그대로 둬도 됩니다).
  3. `TSignaturePad.Value` 를 저장하는 앱은 `aspect` 도 함께 저장합니다. 없으면 예전처럼 칸에 맞춰 그립니다.
- e54d6c8: SwiftUI 덮개 · 알림 부품을 앱이 따로 손보지 않아도 되게 고쳤습니다.
  
  - 아이패드처럼 넓은 화면: `.tSheet` 는 가운데 창 높이가 내용만큼이고 손잡이 대신 닫기(×)를 답니다(`snapPoints` 는 쓰지 않음). `.tActionSheet` · `TNotificationCenter` 는 여는 버튼 옆 팝오버로 뜨고, 행동 목록 팝오버에는 「취소」 줄이 없습니다. 열린 채 회전하거나 창 크기가 바뀌어도 닫힐 때까지 연 모양을 지킵니다(`TMenu` 의 시트 갈래도).
  - 키보드: `.tDialog` 는 하드웨어 Return 이 확인(위험 변형은 취소)을 누르고, 입력 변형은 첫 입력칸에 처음 포커스가 가며 Return 이 저장을 누릅니다. `.tTour` 는 열자마자 Esc 로 닫힙니다. `TPopover` 안 입력칸이 키보드를 올리면 키보드 위로 자리를 다시 잡습니다. 찾기 칸이 있는 시트는 글을 치는 동안 높이가 들썩이지 않습니다.
  - 읽기 프로그램: 확인 창과 투어 단계는 제목부터 읽습니다. 투어 카드는 큰 글자에서도 화면 안에 머물고 글 칸만 구릅니다. `.tLoadingOverlay` 는 기다리는 동안 덮은 칸을 가리고, 끝나면 「완료했어요」를 알립니다. 행동 버튼이 있는 토스트는 스위치 제어가 켜져 있거나 키보드 포커스가 그 버튼에 있으면 저절로 닫히지 않습니다. `TPopover` 트리거는 열림 · 닫힘을 읽어 줍니다.
  - 투명도 줄이기를 켜면 확인 창 · 투어 · 기다림 막과 부모 틀 안 시트의 막이 더 진해집니다. `TBanner` 의 굵은 앞부분도 「굵은 글씨」 설정을 따릅니다.
  
  이전 버전에서 올리는 법
  
  1. `.tActionSheet` 는 여는 버튼에 답니다. 화면 전체에 달아 두면 아이패드에서 팝오버가 화면 가장자리에 붙습니다.
  2. 트리거가 자기 값(고른 날짜 등)을 읽어 주는 `TPopover` 는 `trigger: { toggle, isOpen in }` 꼴로 바꾸고 그 값에 열림을 함께 싣습니다. 인자 하나 꼴은 트리거에 「펼쳐짐」 · 「접힘」 값을 붙여 트리거의 값을 덮을 수 있습니다.
  3. `title` 이 없는 `.tSheet` · `TPopover` 에는 `label` 을 줍니다. 둘 다 없으면 개발 빌드에서 멈춥니다.
  4. 입력 변형 `.tDialog` 안 입력칸에 앱이 주던 첫 포커스 코드(`.focused` + `.task`)는 지워도 됩니다. 창이 첫 칸에 포커스를 주고, 남겨 두면 앱이 준 포커스가 이깁니다.
- 9ce7db6: SwiftUI 패키지에 가변 글꼴 Pretendard · Noto Sans JP 가 들어가고, 글자를 입히는 `.tenseigoText(ts.type.body, family:)` 가 생겼습니다. 크기 · 행간 · 자간 · 굵기를 토큰대로 맞추고 큰 글자 설정에 크기와 행간이 같은 배율로 커집니다. 한국어 글 속 한자는 Noto Sans JP, 일본어 글 속 한글은 Pretendard 로 이어 그립니다. DESIGN.md 「글꼴 불러오기」의 iOS 칸을 이에 맞췄습니다.
- d37e7e1: SwiftUI 패키지에 lucide 아이콘 전체(이 저장소가 생성에 쓴 lucide-react 1.63.0 판)가 들어가 `TIcon.heart`, `TIcon(.gift, size: .lg)`, `.label("좋아요")` 로 씁니다. 크기는 icon.size(16 · 20 · 24), 선 굵기는 icon.stroke 를 따르고 색은 둘레의 글자색을 따릅니다. 웹에서 쓰는 별칭(Home 등)도 같은 이름으로 있습니다. 웹에서 SwiftUI 와 같은 그림을 쓰려면 lucide-react 1.63.0 을 쓰세요 — 이 저장소가 lucide 를 올릴 때 SwiftUI 자료도 다시 만듭니다.
- f40fead: SwiftUI 입력 부품의 키보드 · 포커스 동작을 iOS 앱 관례에 맞췄습니다. 모양은 그대로입니다.
  
  - `TTextField` 비밀번호 보기 단추를 눌러도 키보드가 내려갔다 올라오지 않고, 커서 자리와 친 글이 이어집니다
  - `TTextField` 에 `submitLabel:` 을 더했습니다(없으면 지금처럼 칸 종류로 정함). 반환 키가 없는 숫자판 · 전화 · 여러 줄 · 코드 칸은 포커스가 있을 때 키보드 위에 「완료」 막대가 붙습니다 — `TPhoneField` · `TMentionInput` 도 같습니다
  - `TInlineEdit` 은 편집 중 키보드 위에 「취소 · 완료」 막대가 붙습니다
  - `TTagInput` 은 빈 칸에서 화면 키보드의 지우기로 마지막 태그를 지웁니다
  - `TSlider` · `TRangeSlider` 는 가로로 끌 때만 값을 잡고 세로 끌기는 화면 스크롤로 넘깁니다. 누른 자리로 바로 가고, 진동은 칸이 20개 이하일 때 칸마다, 더 촘촘하면 양 끝에서만 울립니다
  - `TCascader` · `TTreeSelect` · `TTagInput` 추천 · `TMentionInput` 목록 줄은 누를 때 줄어들지 않고 회색 바탕으로 칠해집니다
  - 고르기 시트 목록을 굴리면 키보드가 내려갑니다
  - 새 기본 문구 `keyboardDone`(완료 · 完了)
  - 자리표시를 주지 않은 입력칸(`TTextField` · 코드 칸 · `TMentionInput` · `TTagInput` · `TChatComposer`)에 칸 이름이 회색 자리표시로 그려지던 것을 고쳤습니다 — 웹처럼 비어 있고, 화면 읽기는 칸 이름을 그대로 읽습니다
  - `TTextField` 코드 칸이 넓은 화면(아이패드)에서 칸마다 화면 폭을 나눠 가지며 길게 늘어나던 것을 고쳤습니다 — 웹처럼 칸은 `otp.cellWidth`(48)까지만, 남는 폭은 오른쪽에 둡니다
  - 입력 중 입력칸 밖을 누르면 초점을 빼고 키보드를 내립니다(기본 켜짐). 끄려면 맨 바깥에 `.tenseigo(dismissesKeyboardOnTapOutside: false)`, 안쪽 `.tenseigo` 에 주면 그 영역만 꺼집니다. 눌러도 키보드를 남길 영역은 새 수식어 `.tenseigoKeepsKeyboard()` 로 표시합니다(꺼진 · 읽기 전용이면 `false` 를 넘김) — `TTextField`(보기 · 지우기 · 마이크 · 코드 칸) · `TTagInput` · `TMentionInput` · `TCombobox` · `TInlineEdit` · `TChatComposer` 와 `TMultiSelect` · `TTreeSelect` · `TCascader` 의 찾기 목록은 이미 표시되어 있습니다
  - `TAppScreen` 본문을 끌어내리면 키보드도 따라 내려갑니다
  - `TBottomCTA` 가 키보드 위로 올라오면 아래 여백이 space.3 이라 버튼이 키보드에 붙지 않습니다(`TWizard` 아래 버튼도 같습니다)
- d4a450f: SwiftUI 패키지에 부품이 함께 쓰는 누름 · 포커스 고리 · 누르는 영역 · 진동 · 등장 도구가 생겼습니다. 누름 `TPressStyle`(instant 로 줄고 snappy 로 복귀, 관리 화면은 누름 겹, 동작 줄이기는 투명도만 — 웹 `pressable` 과 같음), 키보드 포커스 고리 `.tenseigoFocusRing(cornerRadius:)`(Button 처럼 포커스를 받는 부품에 건다), 작은 그림의 누르는 영역을 44 로 넓히는 `.tenseigoHitArea()`, haptic 토큰 진동 `.tenseigoHaptic(_:trigger:)`(바뀐 방향을 따지는 `when:` 도), 목록 등장 `.tenseigoAppear(index:)`(늦춤은 duration.slow 까지) 와 넣고 빼는 전환 `TRiseTransition` 입니다.
- 7413884: SwiftUI 학습 부품이 웹의 개선 요청 #3–#8 반영분을 따라왔습니다.
  
  - `TChatThread` 에 `otherStyle: .text`(상대 말을 글 문단으로) · `showMeIdentity: false`(내 이름 · 얼굴 숨김) · `fitMine`(내 말풍선을 글 길이만큼) · `olderStatus` · `onLoadOlder`(위로 올려 앞쪽 대화 불러오기 — 앞에 붙여도 보던 자리를 지키고 「새 메시지 보기」를 띄우지 않음)를 더했습니다. `TChatMessage(continued:)` 는 같은 사람이 이어 말할 때 얼굴 · 이름 줄을 한 번만 그립니다.
  - `TSpeakerBubble(identity:)` — `.show`(기본) · `.continued` · `.hidden`.
  - `TAudioButton` 천천히 버튼 글자가 화면 언어를 따릅니다(한국어 「천천히」 · 일본어 「ゆっくり」). 화면 읽기도 그 글자의 언어로 읽습니다.
  - `TChatComposer(autoFocus:, focused:)` — 앱이 입력칸에 포커스를 줍니다. autoFocus 는 다른 칸의 포커스를 빼앗지 않습니다.
  - `TFlashcard(swipeHint:)` — 카드 아래 밀기 방향 안내(기본 꺼짐, 장식).
  - `TLoadMore` 의 「다시 시도」가 누를 때마다 다시 부릅니다(웹과 같음).
- 7412334: SwiftUI 부품이 웹 0.3.0 의 개선 요청 #9–#11 반영분을 따라왔습니다.
  
  - `TChatComposer(variant: .box)` — 앞 도구(`leading`) · 칸 · 뒤 도구(`trailing`) · 주 버튼을 한 상자에 담고, 글이 길어지거나 도구가 많으면 위 칸 / 아래 도구 줄로 바뀝니다(gentle 스프링, 동작 줄이기면 바로). 주 버튼은 칸이 비면 음성 모드(`onVoiceMode`), 글이 있으면 보내기, 답하는 중(`responding`)이면 정지(`onStop`)입니다.
  - `TInlineEdit(isEditing:, onEditingChange:)` — 앱이 편집을 열고 닫고, 끝난 방법(`TInlineEditReason` start · save · cancel · blur)을 받습니다.
  - `TChatThread(animateNew:)` — 새 말이 아래에서 차례로 올라옵니다. `TChatMessage(pending: .sending | .listening)` 은 말풍선 바탕 · 대사 글자만 옅게 그리고 상태를 읽어 주며, `rowModifier` 로 앱이 줄을 꾸밉니다.
  - `TSpeakerBubble(faded:)` — 바탕 · 대사 글자만 `TenseigoState.pending` 만큼 옅게.
  - `TChatMessage(transient:)` — 웹 0.4.0 #12 를 따라왔습니다. 맨 끝 뼈대 같은 임시 줄은 새 말 판정의 기준점이 아니고, 「새 메시지 보기」는 임시 줄을 빼고 견줍니다. 임시 줄은 화면 읽기에서 숨깁니다.
  - `TChatThread` 가 위 막대가 있는 화면에서 맨 아래를 맨 아래로 알아봅니다 — 전에는 위 막대 높이만큼 멀다고 봐서 새 말이 와도 따라 내려가지 않고 「새 메시지 보기」를 띄웠습니다.
- 89749ff: SwiftUI ChatThread 에 contentMaxWidth 를 더했습니다(웹 contentClassName 과 같음). 굴림 칸은 화면 폭 그대로 두고 메시지만 그 폭의 가운데 열로 모읍니다. 안 주면 예전처럼 sheet.maxWidth 입니다. SwiftUI MatchPairs 는 라틴 글자 낱말을 띄어 쓴 낱말 단위로 줄을 바꿔 칸에 들어가면 중간에서 끊지 않고 줄마다 가운데에 두며, 가나 · 한자 낱말은 줄을 바꾸면 도장 자리를 양쪽에 비운 폭으로 감싸 칸 가운데에 둡니다(웹 #37 · #38 과 같음).
- d364885: SwiftUI MatchPairs 에 낱말의 언어 wordLang(기본 "ja")을 더했습니다(웹 0.13.0 과 같음). 일본어가 아니면 낱말을 적힌 글자 그대로 그 언어로 읽고, 작게 그려도 칸에 안 들어가는 한 낱말만 그 언어 사전의 음절 자리에서 하이픈을 넣어 줄을 바꿉니다. 들어가는 낱말과 띄어 쓴 구는 모양이 그대로입니다. SwiftUI SpeechResult 의 wordLang 도 앞뒤 공백을 떼고 읽기 언어로 씁니다.
- c7cf373: SwiftUI TRotatingWords 에 slotWidth(.current · .longest)를 더했습니다 — 기본 .current 는 자리 폭이 지금 낱말을 따라가고, 바뀔 때 폭이 base 동안 부드럽게 바뀌어 뒤 글이 따라옵니다(넓어지면 폭 먼저, 좁아지면 낱말이 나간 뒤). 예전처럼 가장 긴 낱말 폭에 고정하려면 slotWidth: .longest 를 줍니다. 가운데 맞춤에서 앞뒤 빈칸이 사라지던 것과, 큰 글자에서 앞 글 · 뒤 글이 글자마다 접히던 것도 고쳤습니다.
- SwiftUI 부품이 웹 0.5.0 의 개선 요청 #13 · #14 반영분을 따라왔습니다.
  
  - TTabs 에 `panelHeight: .selected` — 고른 패널 높이만 차지하고, 탭을 바꾸면 높이가 gentle 스프링으로 따라가며 새 패널이 투명도로 나타납니다(동작 줄이기면 높이는 바로). 고른 패널 하나만 그리므로 패널 안 상태는 패널 밖(@State)에 둡니다. 주지 않으면 지금처럼 가장 긴 패널 높이입니다.
  - TWordEntry 에 `lang` — 일본어가 아닌 표현은 후리가나 없이 글자 그대로, 표시 · 품사 / 표현 / 발음 / 뜻 / 설명을 쌓고 뒤 칸에는 듣기만 둡니다. 표현에는 화면 읽기 언어(languageIdentifier)가 붙습니다. 주지 않으면 지금 그대로입니다.
- 8fe2371: SwiftUI 패키지에 모드를 정하는 `.tenseigo(theme:season:density:reduceMotion:language:)` 와 화면에서 읽는 `@Environment(\.tenseigo)`(`ts.colors` · `ts.type` · `ts.springs` · `ts.elevation`)가 생겼습니다. 정하지 않은 값은 바깥 `.tenseigo` 를, 그것도 없으면 기기(다크 모드 · 오늘 달 · 동작 줄이기 · 언어)를 따릅니다(화면 종류는 앱 `.app`). 창(상태 표시줄 · 알림창) 밝기는 맨 바깥 `.tenseigo` 가 밝기를 정했을 때만 맞추고, 앱이 직접 건 `.preferredColorScheme` 은 지우지 않습니다. 이를 위해 `Tokens.swift` 의 색 · 글자 · 그림자 · 스프링 묶음이 `Sendable` 이 되었습니다. 계절 페이지에 앱에서 모드를 정하는 법을 더했습니다.
- 196db92: `Tokens.swift` 가 모든 토큰을 냅니다. 상태 투명도(`TenseigoState`) · 아이콘 크기와 선 굵기(`TenseigoIcon`) · 최소 터치 영역(`TenseigoSize`) · 화면 너비 기준(`TenseigoBreakpoint`) · 글꼴 이름 목록(`TenseigoFontFamily`) · 진동(`TenseigoHaptic`) · 누름 · 등장 간격(`TenseigoMotion`)과 부품 토큰(`TenseigoComponent.Button.heightMd` 처럼 부품 이름별)이 새로 들어왔고, 부품 색은 의미 색의 별칭(`TenseigoColors.buttonPrimaryBg`)입니다. 네이티브 출력에 박는 숫자 · 이름은 모양을 확인한 뒤에만 씁니다.
- c76c28b: SwiftUI 패키지에 웹과 같은 기본 문구 사전(한국어 · 일본어, `uiText.ts` 에서 만듦)이 들어가 화면에서 `ts.messages.ui.cancel` 처럼 읽고, `{n}` 자리는 `TenseigoMessages.fill(_:_:)`, 조사 자리(`{f:이/가}`)는 `fillJosa(_:_:)` 로 채웁니다. 웹 `fill` · `fillJosa` 는 넘긴 값의 자기 키만 봅니다(`{constructor}` 같은 자리가 물려받은 함수로 채워지던 것을 고침). 언어는 `.tenseigo(language:)` 를 따릅니다. 몇 개만 바꾸기와 새 언어 넣기는 아직 SwiftUI 에 없습니다.
- f40fead: `TopBar`(웹) · `TTopBar`(SwiftUI)에 `onClose` · `closeLabel` 을 더했습니다. 아래에서 올라온 화면(시트 · 전체 화면 덮개)은 뒤로 꺾쇠 대신 닫기(X) 버튼을 둡니다. `onBack` 과 함께 주면 `onBack` 이 이깁니다. 기존 화면은 바뀌지 않습니다.
- f40fead: SwiftUI `TTopBar` 에 뒤로 버튼(`onBack`)이 있으면 밀어서 뒤로 가기가 됩니다 — 화면 왼쪽 가장자리에서, iOS 26 부터는 화면 한가운데서도. 시스템 막대를 숨기면(TAppScreen 에 이 막대를 두면 숨는다) iOS 가 이 몸짓을 꺼 버리던 것을 막대가 다시 켭니다. 첫 화면 · 화면이 넘어가는 중에는 시작하지 않고, 한가운데 밀기는 처음이 아닌 곳까지 넘긴 캐러셀 · 슬라이더 · 서명 칸 같은 화면 안의 끌기에 양보합니다.
  
  밀어서 뒤로는 `onBack` 을 거치지 않고 시스템이 바로 이전 화면으로 돌아갑니다. 나가기 전에 확인을 묻는 화면(편집 중 · 시험 중)은 `swipeBack: false` 를 주세요.

### Patch Changes

- f40fead: CopyButton 이 복사했을 때의 진동을 `haptic.success`(두 번 톡톡)에서 `haptic.selection`(짧은 한 번)으로 낮췄습니다 — 자주 누르는 작은 동작에 「성공」 진동은 셌습니다. 웹은 selection 진동이 없어 이제 울리지 않습니다.
- 6b1e303: DESIGN.md 5장 「컴포넌트 목록」에 제 항목이 없던 부품 60개(Select · Tabs · Menu · Checkbox · Card · Tooltip · 도장 · 관리 화면의 FilterBar · CommandPalette 등)의 항목을 더했습니다. Switch 는 「Toggle」, 그래프 셋은 없는 이름 「Chart」 로 적혀 있던 것을 실제 이름으로 고쳤습니다. 쓰는 앱의 AI 지침(AI-GUIDE.md)이 이 목록부터 보게 하므로, 목록에서 빠진 부품을 다시 만드는 일을 막습니다.
- 1c12b5c: DESIGN.md 3장 「파비콘」 표에 iOS 앱 아이콘을 만드는 법을 더했습니다 — 로고 표식 SVG 에서 바탕 네모의 둥근 모서리(`rx`)만 빼고(iOS 가 모서리를 깎습니다) 1024 × 1024 PNG 로, 투명한 칸 없이 내보냅니다.
- 19c6c4b: DESIGN.md 「컴포넌트 목록」에서 실제로 없는 부품 이름(Text · Field · LiveAnnouncer · CharacterAvatar · SceneEditor)을 실제 이름(RubyText · FieldFrame · `announce()`)으로 고치거나 부품이 아니라고 밝혔습니다. ChartLegend · ChartTooltip 은 그래프 안의 조각이고 범례는 LineChart · BarChart 의 `legend` 로 단다고 적었습니다. SpeakerBubble 의 얼굴 칸 설명도 없는 CharacterAvatar 대신 Avatar 를 가리킵니다.
- e9b019d: DESIGN.md 의 범례 안내에 ScatterChart 의 `legend` 를 더했습니다. 문서 사이트의 장면 편집 페이지(`/backoffice/scene-editor`) 제목을 없는 이름 SceneEditor 에서 실제 부품 이름 DialogueLineEditor 로 고쳤습니다.
- b13abff: MentionInput 이 글에서 언급(`@[이름](id)`)을 찾는 방식을 한 번 훑기로 바꿨습니다 — 결과는 같고, 아주 긴 글(수십만 자)에서 입력이 몇 초씩 멈추던 일이 없어집니다.
- SwiftUI MatchPairs 를 웹 0.11.1 에 맞췄습니다. 칸에 안 들어가는 긴 낱말은 그 낱말만 type.body 로 한 단계 작게 한 줄에 넣고, 그래도 넘치면 줄 시작을 맞춘 덩이째 칸 가운데에서 줄을 바꿉니다. 한자보다 넓은 후리가나는 칸 밖으로 나가지 않습니다. 낱말과 발음 줄은 웹처럼 칸 안에서 각각 가운데에 옵니다(예전에는 두 줄의 왼쪽 끝을 맞췄습니다). 이미 한 줄에 들어가던 낱말은 그대로이고 새 속성은 없습니다. 후리가나 줄(RubyText)로 일본어를 그리는 부품(RubyText · TypewriterText · WordTile · Flashcard · WordEntry · ChoiceCard · SpeechResult · 대사 줄)의 줄바꿈은 웹과 같은 일본어 금칙(작은 가나 · 닫는 괄호는 줄 머리에 두지 않음)을 지킵니다.
- SwiftUI Spinner · Progress(끝없음) · Skeleton 의 숨쉬기와 막대 흐름, ChatThread 입력 중 점, AudioButton 파형이 앱이 뜨는 첫 화면에 처음부터 있으면 한 번 움직이고 멈추던 것을 고쳤습니다(동작 줄이기 켬 · 끔 모두). 되풀이하는 움직임을 키프레임으로 걸고, 같은 곡선을 키프레임에 쓰는 토큰 TenseigoCurve(standard · enter · exit · emphasized)를 더했습니다.
- e0fa156: SwiftUI 부품 접근성 고침 — 큰 글자에서 글이 잘리지 않고, 화면에 안 보이는 글이 VoiceOver · 접근성 검사에 남지 않습니다. Avatar · Checklist 의 머리글자 · 번호는 그림으로 그려 이름은 한 번만 읽고, Brand · DatePicker · TimePicker · PhotoAttach · QRCode 는 큰 글자에서 줄을 바꿔 칸이 자랍니다. CharacterCard · SpeakerBubble · RubyText 의 가린 글은 그리지 않고 자리만 잡으며, ChatThread 의 읽음 표시와 ProgressDots 의 읽기 영역, RadioTaisoCard 날짜 칸의 큰 글자 상한, 입력칸 도움말 줄의 빈 요소를 고쳤습니다. 기본 크기의 모양은 그대로입니다.
- f40fead: SwiftUI 부품의 애니메이션이 부품 밖으로 새거나 겹치던 것을 고쳤습니다 — 시간 · 곡선 · 모양은 그대로입니다.
  
  - `TAccordion` · `TTree` · `TTabs` · `TTabBar` · `TWizard` · `TAnswerLine`: 앱이 넘긴 값을 애니메이션과 함께 써서, 그 값을 읽는 앱의 다른 뷰(결과 글 · 탭 내용)까지 같이 움직이던 것. 이제 부품 모양만 움직이고 앱 값은 바로 바뀝니다(펼침으로 아래 내용이 밀리는 움직임은 그대로).
  - `TBanner` · `TInlineAlert`(그리고 이를 쓰는 `TErrorSummary`): 앱이 `withAnimation` 으로 감싸지 않아도 부품이 스스로 접히고 펼쳐집니다. 감싸던 코드도 그대로 동작합니다.
  - `TChoiceCard` · `TKanaCard` · `TMatchPairs` · `TSpeechResult` · `TSpeakerBubble`: 넓게 걸린 애니메이션이 글자 · 높이까지 움직이던 것을 바탕 · 테두리 · 투명도로 좁혔습니다.
  - `TProgress` 모를 때 막대가 자리 잡는 중인 배치까지 되풀이해 흔들릴 수 있던 것, `TActionSheet` · 시트로 연 `TMenu` 의 누름 표시가 줄 내용까지 움직이던 것.
  - `TTabs` 밑줄이 탭을 바꿀 때 튀고 바닥 선에 가려 흐리던 것, `.tLightbox` 넘기는 도중 다시 넘기면 꼬이던 것.
- 7b6488e: SwiftUI ChatThread 가 iOS 26 에서 처음부터 맨 아래를 놓쳐, 키보드가 올라오거나 새 말이 와도 따라 내려가지 않고 마지막 말이 입력 줄 뒤에 가려지던 것을 고쳤습니다. 화면이 밀려 들어오는 동안 시스템이 굴림 자리를 옮긴 것을 사람이 위로 올린 것으로 읽었습니다 — 이제 사람이 굴렸을 때만 맨 아래에서 벗어납니다.
- e0fa156: SwiftUI 실기기(iOS 26 이후) 고침 — API 는 그대로입니다.
  
  - `TPopover`(그리고 `THelpTip` · `TWordEntry` · `TActionSheet` 의 말풍선 · `TNotificationCenter`)를 시스템 팝오버 대신 직접 그립니다. iOS 26 부터 시스템이 둥근 패널 대신 자기 유리 면과 부풀어 오르는 움직임으로 그리던 것을, 계약의 면 · 움직임(트리거 쪽 4pt · 0.96 → 1, 닫힘은 흐려짐)으로 되돌렸습니다. 바깥은 손이 닿는 순간 닫히고, 열린 동안 VoiceOver 는 패널 안과 「닫기」만 읽습니다.
  - `TMultiSelect` · `TDatePicker` · `TTimePicker` · `TTreeSelect` · `TCascader` 의 칸 겹침이 웹처럼 칸 앞쪽 아래에 붙고(폭은 칸 폭 이상 내용만큼), 투명도 + 4pt 로 열립니다. 열린 채 칸이 자라거나 화면이 돌면 자리를 다시 잡습니다.
  - `TTabBar` 가 화면 키보드가 떠 있는 동안 접혀, 키보드 위로 따라 올라오지 않습니다(시스템 탭 막대와 같다).
  - `TTextField` 비밀번호 칸을 바깥 `.focused(_:equals:)` 로 고르면(이메일 칸의 `onNext` 등) 초점이 숨은 칸으로 가서 키보드만 뜨고 칸은 비어 있던 것을 고쳤습니다.
- 37b172d: SwiftUI Dialog 가 앞 창이 완전히 내려간 뒤에 onClosed 를 불러, 거기서 연 다음 창이 뜨지 않던 것을 고쳤습니다. SwiftUI Tooltip 의 말풍선은 감싼 굴림 칸의 가장자리 space.3 안으로 가로로 당겨져, 화면 끝이나 아이패드 나눈 화면의 칸 끝에서 잘리거나 옆 칸에 가려지지 않습니다.
- f40fead: SwiftUI 부품의 동작 결함을 실기기 점검으로 고쳤습니다 — 모양은 그대로입니다.
  
  - `TTextField` 비밀번호 보기 단추가 눌러도 곧바로 다시 가려지던 것(가린 칸 ↔ 보이는 칸을 바꾸는 순간의 포커스 풀림을 「칸을 떠남」으로 봄)
  - `TTabBar` 숫자 · 점 배지가 막대 위로 삐져나가 잘리던 것 — 웹처럼 아이콘 칸(56×32) 위끝에, 칸 가운데에서 8 오른쪽(아이콘 오른쪽 위)에 둡니다
  - `.tLightbox` 옆으로 밀어 넘기면 그림이 가운데로 튕겨 돌아온 뒤 바뀌던 것 — 미는 쪽으로 빠지고 다음 그림이 반대쪽에서 들어옵니다. 아래로 밀어 닫으면 놓은 자리에서 아래로 마저 내려가며 사라집니다
  - `TSteps` 끝낸 단계로 바뀔 때 체크가 튀어나오지 않던 것(`onStepPress` 를 줄 때)
  - `TBondHearts` 새 하트의 고리가 퍼지지 않고 작은 원으로 멈춰 있던 것
  - `TCountdown` 끝나는 때를 바꾼 뒤 째깍임이 멈춰 보일 수 있던 것
  - `TTagInput` 완료로 태그를 넣으면 키보드가 내려가 다음 태그를 칠 수 없던 것
  - `TMultiSelect` 고른 태그 위를 누르면 목록이 열리지 않던 것
  - `TTreeSelect` 찾는 중에 펼치기 · 접기 단추가 아무 일도 안 하던 것
  - `TCheckbox` · `TNumberStepper` · `TImageCropper` · `TPhotoAttach` 꺼진 상태에서 화면 읽기 동작이나 끌어 놓기가 먹던 것
- f40fead: SwiftUI `TPopover`(그리고 이를 쓰는 `THelpTip` · `TDatePicker` · `TTimePicker` · `TMultiSelect` · `TWordEntry`)가 시스템 말풍선의 꼭지 없이 웹 Popover 와 같은 둥근 패널(surfaceRaised · 테두리 · radius.lg · 그림자, 트리거에서 8 떨어짐)로 열립니다. 위아래 뒤집기 규칙도 웹과 같습니다. 패널 내용은 트리거 자리의 환경(앱이 넣은 값 포함)을 그대로 받습니다. API 는 그대로입니다.
- 6980b3a: SwiftUI QRCode 가 iOS 18 에서 판 전체를 검은 칸으로 그리던 것을 고쳤습니다 — 그리기 판의 줄 바이트 수를 4 의 배수로 맞춰, 기호가 제대로 나옵니다(iOS 26 은 원래 제대로 그렸습니다).
- 13b33cc: SwiftUI Table 의 머리 칸 글이 좁은 표에서 말줄임으로 잘리던 것을 고쳤습니다(웹 whitespace-nowrap 과 같음) — 머리 글은 한 줄 그대로 두고, 넘치면 표가 넓어져 가로로 밉니다. DescriptionList 의 값은 VoiceOver 가 글로 읽습니다 — 값이 비어 「—」 만 보일 때 누르는 요소처럼 잡히던 것을 고쳤습니다.
- 2dac630: SwiftUI 패키지가 Xcode 26 에서 빌드되지 않던 것을 고쳤습니다 — ChoiceCard 의 진동 조건을 고르는 식을 컴파일러가 풀지 못해 멈췄습니다. 모양 · 동작은 그대로입니다.
- Updated dependencies [f40fead]
- Updated dependencies [6b1e303]
- Updated dependencies [1c12b5c]
- Updated dependencies [19c6c4b]
- Updated dependencies [e9b019d]
- Updated dependencies [b13abff]
- Updated dependencies [a569716]
- Updated dependencies [9b2afbc]
- Updated dependencies
- Updated dependencies
- Updated dependencies
- Updated dependencies
- Updated dependencies [e0fa156]
- Updated dependencies [f40fead]
- Updated dependencies
- Updated dependencies [7b6488e]
- Updated dependencies [b13abff]
- Updated dependencies [7ba42ce]
- Updated dependencies [e0fa156]
- Updated dependencies [37b172d]
- Updated dependencies [e54d6c8]
- Updated dependencies [e54d6c8]
- Updated dependencies [e54d6c8]
- Updated dependencies [9ce7db6]
- Updated dependencies [d37e7e1]
- Updated dependencies [f40fead]
- Updated dependencies [f40fead]
- Updated dependencies [d4a450f]
- Updated dependencies [7413884]
- Updated dependencies [7412334]
- Updated dependencies [89749ff]
- Updated dependencies [d364885]
- Updated dependencies [f40fead]
- Updated dependencies [6980b3a]
- Updated dependencies [c7cf373]
- Updated dependencies [13b33cc]
- Updated dependencies
- Updated dependencies [8fe2371]
- Updated dependencies [196db92]
- Updated dependencies [c76c28b]
- Updated dependencies [2dac630]
- Updated dependencies [f40fead]
- Updated dependencies [f40fead]
  - @tenseigo/design-tokens@0.14.0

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
