# SwiftUI 부품 진행표

부품 계약(`web/ui/src/<분류>/<이름>.contract.json`)마다 SwiftUI 부품이 있는지 적습니다. 단계 이름은 맨 아래 「단계」 줄에 있습니다. 「Swift」 칸은 문서 사이트 SwiftUI 예제가 쓰는 이름입니다 — `T<이름>` 은 부품, `.t<이름>` 은 수식어, `(시스템)` 은 SwiftUI 기본 기능을 조합하는 것이라 패키지 코드가 따로 없습니다.

- **있음** — 「Swift」 칸의 이름이 `ios/Sources/TenseigoUI` 에 있다(시스템 기능은 예제 · 카탈로그로 확인)
- **아직** — 그 단계에서 만든다
- **해당 없음** — 앱에서 쓰지 않는다(계약의 SwiftUI 칸이 그렇게 말하고, 비고에 이유)

부품을 만들면 그 줄을 「있음」으로 바꾸고 아래 합계도 고칩니다. `web/ui/test/ios-progress.test.ts` 가 계약 목록 · 실제 Swift 부품 · 합계와 이 표가 맞는지 봅니다.

합계: 있음 165 · 아직 0 · 해당 없음 6 (모두 171)

| 부품 | 분류 | 단계 | 상태 | Swift | 비고 |
|---|---|---|---|---|---|
| Badge | feedback | D1 | 있음 | TBadge |  |
| Divider | data-display | D1 | 있음 | TDivider |  |
| Indicator | feedback | D1 | 있음 | .tIndicator |  |
| Skeleton | feedback | D1 | 있음 | TSkeleton |  |
| Spinner | feedback | D1 | 있음 | TSpinner |  |
| Button | actions | D2 | 있음 | TButton |  |
| ButtonGroup | actions | D2 | 있음 | TButtonGroup |  |
| IconButton | actions | D2 | 있음 | TIconButton |  |
| Link | actions | D2 | 있음 | TLink |  |
| BottomCTA | actions | D3 | 있음 | TBottomCTA |  |
| CopyButton | actions | D3 | 있음 | TCopyButton |  |
| SocialButton | actions | D3 | 있음 | TSocialButton | 구글 G 로고는 공식 자산이 들어오기 전까지 그리지 않음(글만) |
| ContextMenu | overlays | D4 | 있음 | .tContextMenu |  |
| HelpTip | overlays | D4 | 있음 | THelpTip |  |
| Menu | overlays | D4 | 있음 | TMenu |  |
| Popover | overlays | D4 | 있음 | TPopover |  |
| Tooltip | overlays | D4 | 있음 | .tTooltip |  |
| ActionSheet | overlays | D5 | 있음 | .tActionSheet |  |
| Dialog | overlays | D5 | 있음 | .tDialog |  |
| Sheet | overlays | D5 | 있음 | .tSheet |  |
| Banner | feedback | D6 | 있음 | TBanner |  |
| ErrorSummary | feedback | D6 | 있음 | TErrorSummary |  |
| InlineAlert | feedback | D6 | 있음 | TInlineAlert |  |
| Toast | feedback | D6 | 있음 | .tToaster |  |
| EmptyState | feedback | D7 | 있음 | TEmptyState |  |
| Gauge | feedback | D7 | 있음 | TGauge |  |
| LoadingOverlay | feedback | D7 | 있음 | .tLoadingOverlay |  |
| Progress | feedback | D7 | 있음 | TProgress |  |
| Result | feedback | D7 | 있음 | TResult |  |
| NumberStepper | inputs | D8 | 있음 | TNumberStepper |  |
| PhoneField | inputs | D8 | 있음 | TPhoneField |  |
| TextField | inputs | D8 | 있음 | TTextField |  |
| Agreement | inputs | D9 | 있음 | TAgreement |  |
| Checkbox | inputs | D9 | 있음 | TCheckbox |  |
| CheckboxGroup | inputs | D9 | 있음 | TCheckboxGroup |  |
| Radio | inputs | D9 | 있음 | TRadioGroup |  |
| Switch | inputs | D9 | 있음 | TSwitch |  |
| Chip | inputs | D10 | 있음 | TChip |  |
| RangeSlider | inputs | D10 | 있음 | TRangeSlider |  |
| Rating | inputs | D10 | 있음 | TRating |  |
| SegmentedControl | inputs | D10 | 있음 | TSegmentedControl |  |
| Slider | inputs | D10 | 있음 | TSlider |  |
| Combobox | inputs | D11 | 있음 | TCombobox |  |
| LanguageSelect | inputs | D11 | 있음 | (시스템) Menu + Picker |  |
| MultiSelect | inputs | D11 | 있음 | TMultiSelect |  |
| Select | inputs | D11 | 있음 | TSelect |  |
| AppScreen | navigation | D12 | 있음 | TAppScreen |  |
| ScreenStack | navigation | D12 | 있음 | (시스템) NavigationStack |  |
| ScreenTop | navigation | D12 | 있음 | TScreenTop |  |
| TopBar | navigation | D12 | 있음 | TTopBar |  |
| Steps | navigation | D13 | 있음 | TSteps |  |
| TabBar | navigation | D13 | 있음 | TTabBar |  |
| Tabs | navigation | D13 | 있음 | TTabs |  |
| Wizard | navigation | D13 | 있음 | TWizard |  |
| Avatar | data-display | D14 | 있음 | TAvatar |  |
| AvatarGroup | data-display | D14 | 있음 | TAvatarGroup |  |
| Card | data-display | D14 | 있음 | TCard |  |
| Image | data-display | D14 | 있음 | TImage |  |
| Tag | data-display | D14 | 있음 | TTag |  |
| TagGroup | data-display | D14 | 있음 | TTagGroup |  |
| Accordion | data-display | D15 | 있음 | TAccordion |  |
| List | data-display | D15 | 있음 | TList |  |
| LoadMore | data-display | D15 | 있음 | TLoadMore |  |
| PullToRefresh | data-display | D15 | 있음 | (시스템) .refreshable |  |
| SwipeActions | data-display | D15 | 있음 | (시스템) .swipeActions |  |
| Countdown | data-display | D16 | 있음 | TCountdown |  |
| Price | data-display | D16 | 있음 | TPrice |  |
| RelativeTime | data-display | D16 | 있음 | TRelativeTime |  |
| RollingNumber | data-display | D16 | 있음 | (시스템) .contentTransition(.numericText()) |  |
| Stopwatch | data-display | D16 | 있음 | TStopwatch |  |
| Carousel | data-display | D17 | 있음 | TCarousel |  |
| Highlight | data-display | D17 | 있음 | THighlight |  |
| Prose | data-display | D17 | 있음 | TProse |  |
| ScrollFog | data-display | D17 | 있음 | TScrollFog |  |
| Truncate | data-display | D17 | 있음 | TTruncate |  |
| AiLabel | feedback | D18 | 있음 | TAiLabel |  |
| NotificationCenter | feedback | D18 | 있음 | TNotificationCenter |  |
| SeasonParticles | feedback | D18 | 있음 | TSeasonParticles |  |
| FileTrigger | actions | F1 | 있음 | (시스템) .fileImporter + TButton |  |
| SplitButton | actions | F1 | 있음 | TSplitButton |  |
| ThemeToggle | actions | F1 | 있음 | TThemeToggle |  |
| Toolbar | actions | F1 | 있음 | TToolbar |  |
| HoverCard | overlays | F2 | 있음 | (시스템) .popover + TButton |  |
| Lightbox | overlays | F2 | 있음 | .tLightbox |  |
| Tour | overlays | F2 | 있음 | .tTour |  |
| Calendar | inputs | F3 | 있음 | TCalendar |  |
| DatePicker | inputs | F3 | 있음 | TDatePicker |  |
| TimePicker | inputs | F3 | 있음 | TTimePicker |  |
| WheelPicker | inputs | F3 | 있음 | TWheelPicker |  |
| Cascader | inputs | F4 | 있음 | TCascader |  |
| InlineEdit | inputs | F4 | 있음 | TInlineEdit |  |
| MentionInput | inputs | F4 | 있음 | TMentionInput |  |
| TagInput | inputs | F4 | 있음 | TTagInput |  |
| TreeSelect | inputs | F4 | 있음 | TTreeSelect |  |
| ImageCropper | inputs | F5 | 있음 | TImageCropper |  |
| PhotoAttach | inputs | F5 | 있음 | TPhotoAttach |  |
| SignaturePad | inputs | F5 | 있음 | TSignaturePad |  |
| SwatchPicker | inputs | F5 | 있음 | TSwatchPicker |  |
| BackToTop | navigation | F6 | 있음 | (시스템) ScrollViewReader + TIconButton |  |
| IndexBar | navigation | F6 | 있음 | TIndexBar |  |
| Pagination | navigation | F6 | 있음 | TPagination |  |
| Sidebar | navigation | F6 | 있음 | TSidebar |  |
| TableOfContents | navigation | F6 | 있음 | TTableOfContents |  |
| Checklist | data-display | F7 | 있음 | TChecklist |  |
| DescriptionList | data-display | F7 | 있음 | TDescriptionList |  |
| Table | data-display | F7 | 있음 | TTable |  |
| Timeline | data-display | F7 | 있음 | TTimeline |  |
| Tree | data-display | F7 | 있음 | TTree |  |
| CalendarHeatmap | data-display | F8 | 있음 | TCalendarHeatmap |  |
| CommentThread | data-display | F8 | 있음 | TCommentThread |  |
| EventCalendar | data-display | F8 | 있음 | TEventCalendar |  |
| RadarChart | data-display | F8 | 있음 | TRadarChart |  |
| CodeBlock | data-display | F9 | 있음 | TCodeBlock |  |
| DeviceFrame | data-display | F9 | 있음 | TDeviceFrame |  |
| JsonViewer | data-display | F9 | 있음 | TJsonViewer |  |
| Kbd | data-display | F9 | 있음 | TKbd |  |
| QRCode | data-display | F9 | 있음 | TQRCode |  |
| Brand | marketing | F10 | 있음 | TBrand |  |
| CTABand | marketing | F10 | 있음 | TCTABand |  |
| FeatureCard | marketing | F10 | 있음 | TFeatureCard |  |
| Hero | marketing | F10 | 있음 | THero |  |
| Testimonial | marketing | F10 | 있음 | TTestimonial | 얼굴은 TAvatar md(44) — 계약은 40 · label 굵게, TAvatar 에 그 크기가 생기면 맞춤 |
| FAQ | marketing | F11 | 있음 | TFAQ |  |
| Marquee | marketing | F11 | 있음 | TMarquee |  |
| PricingCard | marketing | F11 | 있음 | TPricingCard |  |
| RotatingWords | marketing | F11 | 있음 | TRotatingWords |  |
| VideoDialog | marketing | F11 | 있음 | TVideoDialog |  |
| ChatComposer | learning | G1 | 있음 | TChatComposer |  |
| ChatThread | learning | G1 | 있음 | TChatThread |  |
| RubyText | learning | G1 | 있음 | TRubyText |  |
| SpeakerBubble | learning | G1 | 있음 | TSpeakerBubble |  |
| TypewriterText | learning | G1 | 있음 | TTypewriterText |  |
| AudioButton | learning | G2 | 있음 | TAudioButton |  |
| MicButton | learning | G2 | 있음 | TMicButton |  |
| PitchAccent | learning | G2 | 있음 | TPitchAccent |  |
| SpeechResult | learning | G2 | 있음 | TSpeechResult |  |
| AnswerLine | learning | G3 | 있음 | TAnswerLine |  |
| ChoiceCard | learning | G3 | 있음 | TChoiceCard |  |
| FeedbackSheet | learning | G3 | 있음 | .tFeedbackSheet |  |
| MatchPairs | learning | G3 | 있음 | TMatchPairs |  |
| WordTile | learning | G3 | 있음 | TWordTile |  |
| Flashcard | learning | G4 | 있음 | TFlashcard |  |
| KanaCard | learning | G4 | 있음 | TKanaCard |  |
| KanaKeypad | learning | G4 | 있음 | TKanaKeypad |  |
| StrokeTrace | learning | G4 | 있음 | TStrokeTrace |  |
| WordEntry | learning | G4 | 있음 | TWordEntry |  |
| BondHearts | learning | G5 | 있음 | TBondHearts |  |
| LevelUp | learning | G5 | 있음 | TLevelUp |  |
| ProgressDots | learning | G5 | 있음 | TProgressDots |  |
| ReportCard | learning | G5 | 있음 | TReportCard |  |
| StreakCounter | learning | G5 | 있음 | TStreakCounter |  |
| CharacterCard | learning | G6 | 있음 | TCharacterCard |  |
| CharacterReaction | learning | G6 | 있음 | TCharacterReaction |  |
| DailySchedule | learning | G6 | 있음 | TDailySchedule |  |
| ShareCard | learning | G6 | 있음 | TShareCard |  |
| Stamp | learning | G6 | 있음 | TStamp |  |
| StickerBook | learning | G6 | 있음 | TStickerBook |  |
| TimelineSlot | learning | G6 | 있음 | TTimelineSlot |  |
| NameSeal | stamps | G7 | 있음 | TNameSeal |  |
| SchoolStamp | stamps | G7 | 있음 | TSchoolStamp |  |
| SealStamp | stamps | G7 | 있음 | TSealStamp |  |
| SeasonStamp | stamps | G7 | 있음 | TSeasonStamp |  |
| RadioTaisoCard | stamps | G8 | 있음 | TRadioTaisoCard |  |
| StampRally | stamps | G8 | 있음 | TStampRally |  |
| TeacherMarks | stamps | G8 | 있음 | TStamp |  |
| AppStoreBadges | marketing | — | 해당 없음 | — | 스토어 배지는 웹 · 사이트용 |
| Breadcrumb | navigation | — | 해당 없음 | — | 앱은 NavigationStack 의 뒤로가 대신한다(iPad · Mac 백오피스는 HStack 으로 — 계약 참고) |
| Footer | marketing | — | 해당 없음 | — | 사이트 전용 — 설정 화면 약관 링크는 Link 로 |
| SiteHeader | marketing | — | 해당 없음 | — | 사이트 전용 — 같은 메뉴는 NavigationStack 툴바 + Menu 로 |
| SkipLink | navigation | — | 해당 없음 | — | VoiceOver 는 로터(머리글 이동)로 본문에 간다 |
| TopProgress | feedback | — | 해당 없음 | — | 앱에는 주소 이동이 없다 — 화면 안 기다림은 Progress · Skeleton |

단계: D1 작은 표시 · D2 버튼 · D3 동작 · D4 떠 있는 것 · D5 창 · D6 알림 · D7 상태 화면 · D8 입력 틀 · D9 고르기 · D10 설정 조작 · D11 목록 고르기 · D12 화면 틀 · D13 이동 · D14 카드·그림 · D15 목록 · D16 숫자·시간 · D17 넘기기·글 · D18 알림함 · F1 동작 나머지 · F2 겹 나머지 · F3 날짜·시각 · F4 고급 입력 · F5 그림·손 입력 · F6 이동 나머지 · F7 표·구조 · F8 큰 보기 · F9 개발자 보기 · F10 소개 1 · F11 소개 2 · F12 소개 3 · G1 글 · G2 소리 · G3 문제 · G4 글자 익히기 · G5 진도 · G6 캐릭터·일정 · G7 도장 1 · G8 도장 2
