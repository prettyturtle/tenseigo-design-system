# SwiftUI 부품 진행표

부품 계약(`web/ui/src/<분류>/<이름>.contract.json`)마다 SwiftUI 부품이 있는지 적습니다. 단계 이름은 맨 아래 「단계」 줄에 있습니다. 「Swift」 칸은 문서 사이트 SwiftUI 예제가 쓰는 이름입니다 — `T<이름>` 은 부품, `.t<이름>` 은 수식어, `(시스템)` 은 SwiftUI 기본 기능을 조합하는 것이라 패키지 코드가 따로 없습니다.

- **있음** — 「Swift」 칸의 이름이 `ios/Sources/TenseigoUI` 에 있다(시스템 기능은 예제 · 카탈로그로 확인)
- **아직** — 그 단계에서 만든다
- **해당 없음** — 앱에서 쓰지 않는다(계약의 SwiftUI 칸이 그렇게 말하고, 비고에 이유)

부품을 만들면 그 줄을 「있음」으로 바꾸고 아래 합계도 고칩니다. `web/ui/test/ios-progress.test.ts` 가 계약 목록 · 실제 Swift 부품 · 합계와 이 표가 맞는지 봅니다.

합계: 있음 0 · 아직 165 · 해당 없음 6 (모두 171)

| 부품 | 분류 | 단계 | 상태 | Swift | 비고 |
|---|---|---|---|---|---|
| Badge | feedback | D1 | 아직 | TBadge |  |
| Divider | data-display | D1 | 아직 | TDivider |  |
| Indicator | feedback | D1 | 아직 | .tIndicator |  |
| Skeleton | feedback | D1 | 아직 | TSkeleton |  |
| Spinner | feedback | D1 | 아직 | TSpinner |  |
| Button | actions | D2 | 아직 | TButton |  |
| ButtonGroup | actions | D2 | 아직 | TButtonGroup |  |
| IconButton | actions | D2 | 아직 | TIconButton |  |
| Link | actions | D2 | 아직 | TLink |  |
| BottomCTA | actions | D3 | 아직 | TBottomCTA |  |
| CopyButton | actions | D3 | 아직 | TCopyButton |  |
| SocialButton | actions | D3 | 아직 | TSocialButton |  |
| ContextMenu | overlays | D4 | 아직 | .tContextMenu |  |
| HelpTip | overlays | D4 | 아직 | THelpTip |  |
| Menu | overlays | D4 | 아직 | TMenu |  |
| Popover | overlays | D4 | 아직 | TPopover |  |
| Tooltip | overlays | D4 | 아직 | .tTooltip |  |
| ActionSheet | overlays | D5 | 아직 | .tActionSheet |  |
| Dialog | overlays | D5 | 아직 | .tDialog |  |
| Sheet | overlays | D5 | 아직 | .tSheet |  |
| Banner | feedback | D6 | 아직 | TBanner |  |
| ErrorSummary | feedback | D6 | 아직 | TErrorSummary |  |
| InlineAlert | feedback | D6 | 아직 | TInlineAlert |  |
| Toast | feedback | D6 | 아직 | .tToaster |  |
| EmptyState | feedback | D7 | 아직 | TEmptyState |  |
| Gauge | feedback | D7 | 아직 | TGauge |  |
| LoadingOverlay | feedback | D7 | 아직 | .tLoadingOverlay |  |
| Progress | feedback | D7 | 아직 | TProgress |  |
| Result | feedback | D7 | 아직 | TResult |  |
| NumberStepper | inputs | D8 | 아직 | TNumberStepper |  |
| PhoneField | inputs | D8 | 아직 | TPhoneField |  |
| TextField | inputs | D8 | 아직 | TTextField |  |
| Agreement | inputs | D9 | 아직 | TAgreement |  |
| Checkbox | inputs | D9 | 아직 | TCheckbox |  |
| CheckboxGroup | inputs | D9 | 아직 | TCheckboxGroup |  |
| Radio | inputs | D9 | 아직 | TRadioGroup |  |
| Switch | inputs | D9 | 아직 | TSwitch |  |
| Chip | inputs | D10 | 아직 | TChip |  |
| RangeSlider | inputs | D10 | 아직 | TRangeSlider |  |
| Rating | inputs | D10 | 아직 | TRating |  |
| SegmentedControl | inputs | D10 | 아직 | TSegmentedControl |  |
| Slider | inputs | D10 | 아직 | TSlider |  |
| Combobox | inputs | D11 | 아직 | TCombobox |  |
| LanguageSelect | inputs | D11 | 아직 | (시스템) Menu + Picker |  |
| MultiSelect | inputs | D11 | 아직 | TMultiSelect |  |
| Select | inputs | D11 | 아직 | TSelect |  |
| AppScreen | navigation | D12 | 아직 | TAppScreen |  |
| ScreenStack | navigation | D12 | 아직 | (시스템) NavigationStack |  |
| ScreenTop | navigation | D12 | 아직 | TScreenTop |  |
| TopBar | navigation | D12 | 아직 | TTopBar |  |
| Steps | navigation | D13 | 아직 | TSteps |  |
| TabBar | navigation | D13 | 아직 | TTabBar |  |
| Tabs | navigation | D13 | 아직 | TTabs |  |
| Wizard | navigation | D13 | 아직 | TWizard |  |
| Avatar | data-display | D14 | 아직 | TAvatar |  |
| AvatarGroup | data-display | D14 | 아직 | TAvatarGroup |  |
| Card | data-display | D14 | 아직 | TCard |  |
| Image | data-display | D14 | 아직 | TImage |  |
| Tag | data-display | D14 | 아직 | TTag |  |
| TagGroup | data-display | D14 | 아직 | TTagGroup |  |
| Accordion | data-display | D15 | 아직 | TAccordion |  |
| List | data-display | D15 | 아직 | TList |  |
| LoadMore | data-display | D15 | 아직 | TLoadMore |  |
| PullToRefresh | data-display | D15 | 아직 | (시스템) .refreshable |  |
| SwipeActions | data-display | D15 | 아직 | (시스템) .swipeActions |  |
| Countdown | data-display | D16 | 아직 | TCountdown |  |
| Price | data-display | D16 | 아직 | TPrice |  |
| RelativeTime | data-display | D16 | 아직 | TRelativeTime |  |
| RollingNumber | data-display | D16 | 아직 | (시스템) .contentTransition(.numericText()) |  |
| Stopwatch | data-display | D16 | 아직 | TStopwatch |  |
| Carousel | data-display | D17 | 아직 | TCarousel |  |
| Highlight | data-display | D17 | 아직 | THighlight |  |
| Prose | data-display | D17 | 아직 | TProse |  |
| ScrollFog | data-display | D17 | 아직 | TScrollFog |  |
| Truncate | data-display | D17 | 아직 | TTruncate |  |
| AiLabel | feedback | D18 | 아직 | TAiLabel |  |
| NotificationCenter | feedback | D18 | 아직 | TNotificationCenter |  |
| SeasonParticles | feedback | D18 | 아직 | TSeasonParticles |  |
| FileTrigger | actions | F1 | 아직 | (시스템) .fileImporter + TButton |  |
| SplitButton | actions | F1 | 아직 | TSplitButton |  |
| ThemeToggle | actions | F1 | 아직 | TThemeToggle |  |
| Toolbar | actions | F1 | 아직 | TToolbar |  |
| HoverCard | overlays | F2 | 아직 | (시스템) .popover + TLink |  |
| Lightbox | overlays | F2 | 아직 | .tLightbox |  |
| Tour | overlays | F2 | 아직 | TTour |  |
| Calendar | inputs | F3 | 아직 | TCalendar |  |
| DatePicker | inputs | F3 | 아직 | TDatePicker |  |
| TimePicker | inputs | F3 | 아직 | TTimePicker |  |
| WheelPicker | inputs | F3 | 아직 | TWheelPicker |  |
| Cascader | inputs | F4 | 아직 | TCascader |  |
| InlineEdit | inputs | F4 | 아직 | TInlineEdit |  |
| MentionInput | inputs | F4 | 아직 | TMentionInput |  |
| TagInput | inputs | F4 | 아직 | TTagInput |  |
| TreeSelect | inputs | F4 | 아직 | TTreeSelect |  |
| ImageCropper | inputs | F5 | 아직 | TImageCropper |  |
| PhotoAttach | inputs | F5 | 아직 | TPhotoAttach |  |
| SignaturePad | inputs | F5 | 아직 | TSignaturePad |  |
| SwatchPicker | inputs | F5 | 아직 | TSwatchPicker |  |
| BackToTop | navigation | F6 | 아직 | (시스템) ScrollViewReader + TIconButton |  |
| IndexBar | navigation | F6 | 아직 | TIndexBar |  |
| Pagination | navigation | F6 | 아직 | TPagination |  |
| Sidebar | navigation | F6 | 아직 | TSidebar |  |
| TableOfContents | navigation | F6 | 아직 | TTableOfContents |  |
| Checklist | data-display | F7 | 아직 | TChecklist |  |
| DescriptionList | data-display | F7 | 아직 | TDescriptionList |  |
| Table | data-display | F7 | 아직 | TTable |  |
| Timeline | data-display | F7 | 아직 | TTimeline |  |
| Tree | data-display | F7 | 아직 | TTree |  |
| CalendarHeatmap | data-display | F8 | 아직 | TCalendarHeatmap |  |
| CommentThread | data-display | F8 | 아직 | TCommentThread |  |
| EventCalendar | data-display | F8 | 아직 | TEventCalendar |  |
| RadarChart | data-display | F8 | 아직 | TRadarChart |  |
| CodeBlock | data-display | F9 | 아직 | TCodeBlock |  |
| DeviceFrame | data-display | F9 | 아직 | TDeviceFrame |  |
| JsonViewer | data-display | F9 | 아직 | TJsonViewer |  |
| Kbd | data-display | F9 | 아직 | TKbd |  |
| QRCode | data-display | F9 | 아직 | TQRCode |  |
| Brand | marketing | F10 | 아직 | TBrand |  |
| CTABand | marketing | F10 | 아직 | TCTABand |  |
| FeatureCard | marketing | F10 | 아직 | TFeatureCard |  |
| Hero | marketing | F10 | 아직 | THero |  |
| Testimonial | marketing | F10 | 아직 | TTestimonial |  |
| FAQ | marketing | F11 | 아직 | TFAQ |  |
| Marquee | marketing | F11 | 아직 | TMarquee |  |
| PricingCard | marketing | F11 | 아직 | TPricingCard |  |
| RotatingWords | marketing | F11 | 아직 | TRotatingWords |  |
| VideoDialog | marketing | F11 | 아직 | TVideoDialog |  |
| ChatComposer | learning | G1 | 아직 | TChatComposer |  |
| ChatThread | learning | G1 | 아직 | TChatThread |  |
| RubyText | learning | G1 | 아직 | TRubyText |  |
| SpeakerBubble | learning | G1 | 아직 | TSpeakerBubble |  |
| TypewriterText | learning | G1 | 아직 | TTypewriterText |  |
| AudioButton | learning | G2 | 아직 | TAudioButton |  |
| MicButton | learning | G2 | 아직 | TMicButton |  |
| PitchAccent | learning | G2 | 아직 | TPitchAccent |  |
| SpeechResult | learning | G2 | 아직 | TSpeechResult |  |
| AnswerLine | learning | G3 | 아직 | TAnswerLine |  |
| ChoiceCard | learning | G3 | 아직 | TChoiceCard |  |
| FeedbackSheet | learning | G3 | 아직 | TFeedbackSheet |  |
| MatchPairs | learning | G3 | 아직 | TMatchPairs |  |
| WordTile | learning | G3 | 아직 | TWordTile |  |
| Flashcard | learning | G4 | 아직 | TFlashcard |  |
| KanaCard | learning | G4 | 아직 | TKanaCard |  |
| KanaKeypad | learning | G4 | 아직 | TKanaKeypad |  |
| StrokeTrace | learning | G4 | 아직 | TStrokeTrace |  |
| WordEntry | learning | G4 | 아직 | TWordEntry |  |
| BondHearts | learning | G5 | 아직 | TBondHearts |  |
| LevelUp | learning | G5 | 아직 | TLevelUp |  |
| ProgressDots | learning | G5 | 아직 | TProgressDots |  |
| ReportCard | learning | G5 | 아직 | TReportCard |  |
| StreakCounter | learning | G5 | 아직 | TStreakCounter |  |
| CharacterCard | learning | G6 | 아직 | TCharacterCard |  |
| CharacterReaction | learning | G6 | 아직 | TCharacterReaction |  |
| DailySchedule | learning | G6 | 아직 | TDailySchedule |  |
| ShareCard | learning | G6 | 아직 | TShareCard |  |
| Stamp | learning | G6 | 아직 | TStamp |  |
| StickerBook | learning | G6 | 아직 | TStickerBook |  |
| TimelineSlot | learning | G6 | 아직 | TTimelineSlot |  |
| NameSeal | stamps | G7 | 아직 | TNameSeal |  |
| SchoolStamp | stamps | G7 | 아직 | TSchoolStamp |  |
| SealStamp | stamps | G7 | 아직 | TSealStamp |  |
| SeasonStamp | stamps | G7 | 아직 | TSeasonStamp |  |
| RadioTaisoCard | stamps | G8 | 아직 | TRadioTaisoCard |  |
| StampRally | stamps | G8 | 아직 | TStampRally |  |
| TeacherMarks | stamps | G8 | 아직 | TStamp |  |
| AppStoreBadges | marketing | — | 해당 없음 | — | 스토어 배지는 웹 · 사이트용 |
| Breadcrumb | navigation | — | 해당 없음 | — | 앱은 NavigationStack 의 뒤로가 대신한다(iPad · Mac 백오피스는 HStack 으로 — 계약 참고) |
| Footer | marketing | — | 해당 없음 | — | 사이트 전용 — 설정 화면 약관 링크는 Link 로 |
| SiteHeader | marketing | — | 해당 없음 | — | 사이트 전용 — 같은 메뉴는 NavigationStack 툴바 + Menu 로 |
| SkipLink | navigation | — | 해당 없음 | — | VoiceOver 는 로터(머리글 이동)로 본문에 간다 |
| TopProgress | feedback | — | 해당 없음 | — | 앱에는 주소 이동이 없다 — 화면 안 기다림은 Progress · Skeleton |

단계: D1 작은 표시 · D2 버튼 · D3 동작 · D4 떠 있는 것 · D5 창 · D6 알림 · D7 상태 화면 · D8 입력 틀 · D9 고르기 · D10 설정 조작 · D11 목록 고르기 · D12 화면 틀 · D13 이동 · D14 카드·그림 · D15 목록 · D16 숫자·시간 · D17 넘기기·글 · D18 알림함 · F1 동작 나머지 · F2 겹 나머지 · F3 날짜·시각 · F4 고급 입력 · F5 그림·손 입력 · F6 이동 나머지 · F7 표·구조 · F8 큰 보기 · F9 개발자 보기 · F10 소개 1 · F11 소개 2 · F12 소개 3 · G1 글 · G2 소리 · G3 문제 · G4 글자 익히기 · G5 진도 · G6 캐릭터·일정 · G7 도장 1 · G8 도장 2
