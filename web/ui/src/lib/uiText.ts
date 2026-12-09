// 공유 부품의 기본 문구 — 화면 언어(ko · ja)마다. 부품에 문구를 props 로 넘기면 그것이 이긴다.
// 서버 부품도 읽을 수 있게 데이터만 둔다(문맥은 UiTextProvider.tsx). 일본어는 .hako/reviews/terms-audit.md E 와 시안을 따른다
import type { QueryEnd, QueryOperator } from '../backoffice/QueryBuilder.tsx';
import type { ContentStatus } from '../backoffice/StatusBadge.tsx';

/** 내장 사전이 있는 화면 언어. 다른 언어는 UiTextProvider 의 messages 로 넣는다 */
export type UiLocale = 'ko' | 'ja';

/** 일요일부터 이레 */
export type Weekdays = readonly [string, string, string, string, string, string, string];

export interface UiText {
  cancel: string;
  ok: string;
  delete: string;
  save: string;
  continue: string;
  close: string;
  closeSheet: string;
  dismiss: string;
  notifications: string;
  prevPage: string;
  nextPage: string;
  pageNav: string;
  noMatch: string;
  noRows: string;
  loading: string;
  /** LoadingOverlay — 기다림 막이 걷힐 때 읽기 프로그램에 알리는 말(앱 — 막이 보였을 때만) */
  loadingDone: string;
  select: string;
  darkMode: string;
  showPassword: string;
  hidePassword: string;
  /** 앱(SwiftUI · Compose) 키보드 위 막대 — 반환 키가 없는 키보드(숫자판 · 전화 · 여러 줄)에서 입력을 마치고 키보드를 닫는다 */
  keyboardDone: string;
  /** 앱(SwiftUI · Compose) 키보드 위 막대 — 다음 칸이 있는 칸(onNext)에서 입력을 마치고 다음 칸으로 */
  keyboardNext: string;
  menu: string;
  /** AdminShell — 좁은 화면에서 옆 메뉴 서랍을 여는 ☰ 단추 */
  openMenu: string;
  /** CommandPalette — 대화상자 이름 · 검색칸 안내 · 결과 없음(「{q}」 자리에 검색어) · 결과 목록 이름 · 아래 줄 · 개수(「{n}」 자리에 수) */
  palette: string;
  palettePlaceholder: string;
  paletteEmpty: string;
  paletteResults: string;
  paletteMove: string;
  paletteRun: string;
  paletteCount: string;
  /** 날짜 — {y}{m}{d} 는 숫자, {w} 는 weekdays 의 이름. 시각·시간대를 읽지 않고 이 틀만 채운다 */
  weekdays: Weekdays;
  dateFull: string;
  yearMonth: string;
  monthDay: string;
  monthDayWeek: string;
  monthDayTime: string;
  weekdayName: string;
  today: string;
  todayMark: string;
  yesterday: string;
  justNow: string;
  minutesAgo: string;
  hoursAgo: string;
  daysAgo: string;
  prevMonth: string;
  nextMonth: string;
  /** DatePicker · DateRangePicker */
  datePlaceholder: string;
  calendarOf: string;
  rangeLabel: string;
  rangePlaceholder: string;
  rangeNone: string;
  rangeOpen: string;
  rangePresets: string;
  rangeLast7: string;
  rangeLast30: string;
  rangeThisMonth: string;
  rangeFrom: string;
  /** 입력 부품 */
  helpOf: string;
  clearField: string;
  micInput: string;
  micStop: string;
  otpDigit: string;
  decrease: string;
  increase: string;
  listOpen: string;
  listClose: string;
  /** 링크 · 내비게이션 */
  newWindow: string;
  back: string;
  pageN: string;
  breadcrumb: string;
  breadcrumbExpand: string;
  tabBar: string;
  tabNew: string;
  tabNewCount: string;
  steps: string;
  stepBack: string;
  stepHelp: string;
  stepDone: string;
  stepCurrent: string;
  /** 데이터 표시 */
  removeTag: string;
  people: string;
  peopleOf: string;
  heatLabel: string;
  heatUnit: string;
  heatLess: string;
  heatMore: string;
  heatStudied: string;
  heatSummary: string;
  notYet: string;
  noRecord: string;
  /** 백오피스 — 표 · 일괄 작업 · 찾기 */
  count: string;
  rangeOf: string;
  selectPage: string;
  selectRow: string;
  pageNavOf: string;
  bulkLabel: string;
  bulkCount: string;
  bulkClear: string;
  filterLabel: string;
  search: string;
  /** 백오피스 — 활동 기록 */
  auditLabel: string;
  auditCreate: string;
  auditEdit: string;
  auditReview: string;
  auditPublish: string;
  auditAudio: string;
  auditFail: string;
  auto: string;
  more: string;
  /** 백오피스 — 음성 토막 */
  clipSeek: string;
  clipPlay: string;
  clipPause: string;
  clipFailed: string;
  clipMissing: string;
  clipScoreTitle: string;
  clipPass: string;
  clipBelow: string;
  clipMatch: string;
  clipGenerating: string;
  clipNoScore: string;
  clipGenerate: string;
  clipRegenerate: string;
  clipHeard: string;
  /** 백오피스 — 그래프 · 지표 */
  barHint: string;
  lineHint: string;
  chartItem: string;
  legendOf: string;
  statUp: string;
  statDown: string;
  statFlat: string;
  /** 백오피스 — 버전 비교 */
  diffChanged: string;
  diffAdded: string;
  diffRemoved: string;
  diffAddedRow: string;
  diffRemovedRow: string;
  diffEmpty: string;
  diffCompare: string;
  /** 백오피스 — 대사 행 편집 */
  lineName: string;
  lineSpeaker: string;
  lineJa: string;
  lineKo: string;
  lineKoPlaceholder: string;
  lineUp: string;
  lineDown: string;
  lineRemove: string;
  linePreview: string;
  lineReading: string;
  /** 백오피스 — 파일 올리기 */
  dropTitle: string;
  dropButton: string;
  dropRelease: string;
  dropMaxSize: string;
  dropMultiple: string;
  dropBadType: string;
  dropTooBig: string;
  dropOne: string;
  // ── 새 부품 C1 (이 줄 바로 아래에 이 묶음의 키만 더한다) ──
  /** ChatComposer — 입력칸 이름 · 보내기 버튼 · 답변 예시 칩 묶음 */
  composerLabel: string;
  composerSend: string;
  composerSuggestions: string;
  /** ChatComposer 주 버튼 — 비어 있을 때 음성 대화로 넘어가기 · 상대가 답하는 중 멈추기 */
  composerVoiceMode: string;
  composerStop: string;
  /** SpeechResult — 묶음 이름 · 점수 이름 · 내 녹음 다시 듣기 */
  speechResult: string;
  speechScore: string;
  speechMine: string;
  /** SpeechResult — 글자만 모양(compact)의 빈 상태 */
  speechEmpty: string;
  /** WordEntry · WordPopover — 처음 만난 장면({scene}) · 발음 듣기({word}) · 낱말 버튼({word}) */
  wordFirstScene: string;
  wordListen: string;
  wordShow: string;
  /** Stopwatch — 시작 · 일시 정지 · 초기화 */
  stopwatchStart: string;
  stopwatchPause: string;
  stopwatchReset: string;
  // ── 새 부품 C2 (이 줄 바로 아래에 이 묶음의 키만 더한다) ──
  /** StickerBook — 수첩 이름 · 못 받은 칸 · 방금 받은 칸 · 계절 스티커 연도({year}) · 받은 수({n}/{total}) */
  stickerBook: string;
  stickerLocked: string;
  stickerNew: string;
  stickerYear: string;
  stickerCount: string;
  /** DailySchedule — 제목 · 세 칸 이름과 하는 일 · 칸 상태 · 다 채움 · 채운 칸 수({n}/{total}) */
  scheduleTitle: string;
  scheduleMorning: string;
  scheduleMorningHint: string;
  scheduleClass: string;
  scheduleClassHint: string;
  scheduleAfter: string;
  scheduleAfterHint: string;
  scheduleDone: string;
  scheduleTodo: string;
  scheduleAllDone: string;
  scheduleProgress: string;
  /** ShareCard — 변형별 제목(연속 등교는 {n}일) · 저장 · 공유 버튼 · 만드는 중 · 결과 */
  shareCertificate: string;
  shareDiploma: string;
  shareStreak: string;
  shareSave: string;
  shareShare: string;
  shareBusy: string;
  shareSaved: string;
  shareShared: string;
  shareFailed: string;
  /** RadarChart — 읽어 주는 이름 · 표의 항목 열 */
  radarLabel: string;
  radarAxis: string;
  /** StreakCounter · CalendarHeatmap — 보건실 쉬는 날 · 몇 주 요약 뒤에 붙는 날 수({n}) */
  restDay: string;
  restDaySummary: string;
  /** FeedbackSheet — 학습자가 낸 답 */
  myAnswer: string;
  // ── 새 부품 C3 (이 줄 바로 아래에 이 묶음의 키만 더한다) ──
  /** StrokeTrace — 따라 쓰기 칸 ({char} 는 글자, {n}/{total} 은 획) */
  strokeTraceOf: string;
  strokeShowOrder: string;
  strokeRetry: string;
  strokeProgress: string;
  strokeHint: string;
  strokeOk: string;
  strokeDirection: string;
  strokePosition: string;
  strokeShort: string;
  strokeDone: string;
  /** PitchAccent — 읽어 주는 높낮이 ({pattern} 은 박마다 높고·낮고) */
  pitchOf: string;
  pitchHigh: string;
  pitchLow: string;
  /** KanaKeypad — 화면 가나 자판 */
  kanaKeypad: string;
  kanaScript: string;
  kanaHiragana: string;
  kanaKatakana: string;
  kanaDakuten: string;
  kanaHandakuten: string;
  kanaSmall: string;
  kanaLong: string;
  kanaBackspace: string;
  /** MatchPairs — 낱말과 뜻 짝 맞추기 ({word} · {meaning}) */
  matchPairs: string;
  matchWords: string;
  matchMeanings: string;
  matchHit: string;
  matchMiss: string;
  matchDone: string;
  // ── 새 부품 C4 (이 줄 바로 아래에 이 묶음의 키만 더한다) ──
  /** Sheet 멈춤 높이 — 손잡이가 다음 높이로 키울 때 · 가장 낮은 높이로 줄일 때의 이름 */
  sheetExpand: string;
  sheetCollapse: string;
  // ── 새 부품 C5 (이 줄 바로 아래에 이 묶음의 키만 더한다) ──
  /** PullToRefresh — 새로고침 버튼 · 새로고침하는 동안 읽어 주는 말 */
  pullRefresh: string;
  pullRefreshing: string;
  /** LoadMore — 실패 · 다시 시도 버튼 · 끝 · 새로 불러온 개수({n}) */
  loadMoreError: string;
  loadMoreRetry: string;
  loadMoreEnd: string;
  loadMoreLoaded: string;
  /** Result — 종류별 기본 제목 · 설명 */
  resultSuccess: string;
  resultError: string;
  resultErrorDescription: string;
  resultNotFound: string;
  resultNotFoundDescription: string;
  resultForbidden: string;
  resultForbiddenDescription: string;
  resultEmptyDone: string;
  // ── 새 부품 C6 (이 줄 바로 아래에 이 묶음의 키만 더한다) ──
  /** IndexBar — 긴 목록 옆 세로 색인의 이름 */
  indexBarLabel: string;
  // ── 새 부품 C7 (이 줄 바로 아래에 이 묶음의 키만 더한다) ──
  /** SaveStatus · SaveBar — 저장 상태 줄({time} 자리에 「방금 · 3분 전」) · 저장하지 않은 변경 막대 · 편집 잠금({name} 편집 중인 사람) */
  saveSaving: string;
  saveSaved: string;
  saveSavedAt: string;
  saveDirty: string;
  /** SaveBar — saveDisabled 인데 message 가 없을 때의 막대 글 */
  saveBlocked: string;
  saveError: string;
  saveRetry: string;
  saveConflict: string;
  saveReload: string;
  saveBarLabel: string;
  editLockTitle: string;
  editLockBody: string;
  /** ReviewThread — 칸에 붙은 의견 묶음({location} 칸 이름, {name} 에이전트 이름, {n} 답글 수) */
  reviewThread: string;
  reviewThreadOf: string;
  reviewSuggestion: string;
  reviewCurrent: string;
  reviewAccept: string;
  reviewReject: string;
  reviewAccepted: string;
  reviewRejected: string;
  reviewResolve: string;
  reviewResolved: string;
  reviewReopen: string;
  reviewReply: string;
  reviewReplyLabel: string;
  reviewReplyPlaceholder: string;
  reviewSend: string;
  reviewAgent: string;
  reviewExpand: string;
  reviewReplies: string;
  /** ProblemsPanel — 검사 결과 묶음({label} 종류 이름, {n} 개수) */
  problemsTitle: string;
  problemsError: string;
  problemsWarning: string;
  problemsInfo: string;
  problemsCount: string;
  problemsAll: string;
  problemsFilter: string;
  problemsNone: string;
  problemsGo: string;
  problemsGoOf: string;
  /** VersionHistory — 버전 목록({n} 버전 번호) */
  versionsLabel: string;
  versionNo: string;
  versionCurrent: string;
  versionPreview: string;
  versionCompare: string;
  versionCompareClose: string;
  versionRestore: string;
  versionRestoreTitle: string;
  versionRestoreConfirm: string;
  /** Checklist — 할 일 목록({done} 끝낸 수, {total} 전체) */
  checklistLabel: string;
  checklistProgress: string;
  checklistProgressOf: string;
  checklistDone: string;
  checklistTodo: string;
  checklistLink: string;
  // ── 새 부품 C8 (이 줄 바로 아래에 이 묶음의 키만 더한다) ──
  /** DataTable — 열 선택 단추 · 그 창 제목 · 좁게 보기 토글 */
  tableColumns: string;
  tableColumnsTitle: string;
  tableCompact: string;
  /** 앱(SwiftUI) Table · Timeline — 이름(caption · label)을 주지 않았을 때 읽어 주는 묶음 이름(화면에 보이지 않음) */
  tableLabel: string;
  timelineLabel: string;
  /** FileList — 목록 이름 · 상태 · 단추 ({name} 은 파일 이름, {percent} 는 진행률) */
  fileListLabel: string;
  fileUploading: string;
  fileDone: string;
  fileFailed: string;
  fileRemoved: string;
  fileRetry: string;
  fileRestore: string;
  fileRemove: string;
  fileCancel: string;
  fileProgress: string;
  /** TagGroup — 묶음 이름 · 「+N」 단추의 글자와 읽어 주는 이름 · 나머지 창 이름 */
  tagGroupLabel: string;
  tagGroupMore: string;
  tagGroupMoreLabel: string;
  tagGroupRest: string;
  /** TransferList — 두 목록 이름 · 검색칸 · 개수 · 옮기기 단추 · 빈 목록 */
  transferAvailable: string;
  transferChosen: string;
  transferSearch: string;
  transferCount: string;
  transferAdd: string;
  transferRemove: string;
  transferAddAll: string;
  transferRemoveAll: string;
  transferEmpty: string;
  // ── 새 부품 C9 (이 줄 바로 아래에 이 묶음의 키만 더한다) ──
  /** Cascader — 고르는 창 이름({label}) · 이름 없는 목록({n} 번째) · 검색 결과 목록 · 경로 사이 글자 */
  cascaderPanel: string;
  cascaderColumn: string;
  cascaderResults: string;
  cascaderSeparator: string;
  /** JsonViewer — 개수({n}) · 더 보기({n} 남은 수) · 경로 복사 · 값 복사 */
  jsonCount: string;
  jsonMore: string;
  jsonCopyPath: string;
  jsonCopyValue: string;
  /** FunnelChart — 그림 이름({label}) · 표 머리(단계 · 수 · 이전 단계 대비 · 첫 단계 대비) */
  funnelHint: string;
  funnelStep: string;
  funnelValue: string;
  funnelFromPrev: string;
  funnelFromFirst: string;
  /** ImageCropper — 자를 영역 이름 · 조작 안내 · 확대 · 회전 · 초기화 · 적용 · 만들지 못함 */
  cropArea: string;
  cropHint: string;
  cropZoom: string;
  cropRotateLeft: string;
  cropRotateRight: string;
  cropReset: string;
  cropApply: string;
  cropFailed: string;
  /** ScheduleTimeline — 보기 단위 · 월 · 주 · 기간 이름({label} {start} {end}) · 일 수({n}) */
  scheduleZoom: string;
  scheduleMonth: string;
  scheduleWeek: string;
  schedulePeriod: string;
  scheduleDays: string;
  /** DeviceFrame — 휴대폰 · 브라우저 미리보기 이름 */
  devicePhone: string;
  deviceBrowser: string;
  // ── 새 부품 C10 (이 줄 바로 아래에 이 묶음의 키만 더한다) ──
  /** AiLabel — 표시 글자 · "?" 안의 설명 */
  aiLabel: string;
  aiLabelHelp: string;
  /** ErrorSummary — 제목({n} 은 확인할 칸 수) */
  errorSummaryTitle: string;
  /** TableOfContents — 목차 이름 · BackToTop — 버튼 이름 */
  tocLabel: string;
  backToTop: string;
  /** LanguageSelect — 칸 이름 · 아이콘 버튼 이름({name} 은 지금 언어) */
  languageLabel: string;
  languageOf: string;
  /** Wizard — 이전 · 다음 · 마지막 단계 버튼 · 단계가 바뀔 때 읽어 주는 말({n} 지금, {total} 전체, {label} 단계 이름) */
  wizardBack: string;
  wizardNext: string;
  wizardFinish: string;
  wizardProgress: string;
  // ── 새 부품 C11 (이 줄 바로 아래에 이 묶음의 키만 더한다) ──
  /** CodeBlock — 복사 버튼 이름 · 줄 바꿈 버튼 */
  codeCopy: string;
  codeWrap: string;
  /** QRCode — 읽어 주는 기본 이름 */
  qrCode: string;
  /** QRCode — 값이 너무 길어 그리지 못했을 때 */
  qrTooLong: string;
  /** AppStoreBadges — 묶음 이름 · 배지 그림의 기본 대체 글(그림 속 글과 같게) */
  appBadges: string;
  appStoreAlt: string;
  googlePlayAlt: string;
  /** VideoDialog — 미리보기 그림 버튼 ({title} 은 영상 제목) */
  videoPlay: string;
  /** NotificationCenter — 종 버튼({n} 은 읽지 않은 수) · 모서리 배지 · 읽지 않음 점 · 읽음 표시({title} 은 알림 제목) · 빈 목록 */
  notificationsButton: string;
  notificationsUnreadCount: string;
  notificationUnread: string;
  notificationMarkRead: string;
  notificationMarkAllRead: string;
  notificationsEmpty: string;
  notificationsEmptyDescription: string;
  // ── 보강 G2 (날짜 연도 · 금액 단위 — 이 줄 바로 아래에 이 묶음의 키만 더한다) ──
  /** 해가 다른 날짜 — {y}{m}{d} 는 숫자, {w} 는 요일 */
  dateYmdWeek: string;
  /** 금액 뒤에 붙이는 말 — 통화 코드 → 「원」 「円」 (formatMoney 의 display: 'suffix') */
  moneySuffix: Readonly<Record<string, string>>;
  // ── 보강 G3 (약관 제자리 펼침 — 이 줄 바로 아래에 이 묶음의 키만 더한다) ──
  /** Agreement expand="inline" — 펼친 항목의 「접기」 · 읽어 주는 이름({label} 은 약관 이름) */
  agreeHide: string;
  agreeHideOf: string;
  // ── 기본 단위(체크 상자 묶음 · 건너뛰기 · 날짜 글자) ──
  /** RelativeTime — 해가 다른 날짜 · 그 날짜와 시각 ({y}{m}{d} 는 숫자, {time} 은 13:05) */
  dateYmd: string;
  dateYmdTime: string;
  /** SkipLink — 키보드로 맨 앞에서 본문으로 */
  skipToContent: string;
  /** PricingCard — 추천 띠 · 가격 앞뒤 · 연간 절약 안내 · 무료 안내 ({n} 은 절약 %, {amount} 는 연간 금액) */
  pricingRecommended: string;
  pricingPerMonth: string;
  pricingWon: string;
  pricingSaveYearly: string;
  pricingBilledYearly: string;
  pricingFreeNote: string;
  /** PricingCard 읽어 주는 이름 ({name} 은 요금제 이름) */
  pricingPlan: string;
  /** FAQ — 제목 기본값 */
  faqTitle: string;
  /** 입력 부품 — 오류 상태를 읽어 줄 말(웹은 aria-invalid 를 브라우저가 읽고, SwiftUI 는 안내 앞에 붙인다) */
  invalidState: string;
  /** RadioTaisoCard — 기본 제목(일본 여름 방학 라디오 체조 카드의 원래 이름이라 두 언어 모두 일본어) */
  radioTaisoTitle: string;
  /** PhotoAttach — 읽지 못한 사진 수 ({n} 은 장 수) */
  photoFailed: string;
  /** Tree · JsonViewer — 줄을 펼치고 접는 동작 이름 */
  treeExpand: string;
  treeCollapse: string;
  /** Accordion — 펼침 상태를 읽어 줄 값(웹은 aria-expanded 를 브라우저가 읽고, SwiftUI 는 이 글을 값으로 붙인다) */
  accordionExpanded: string;
  accordionCollapsed: string;
  /** Checkbox — 일부만 고른 상태를 읽어 줄 값(웹은 aria-checked=mixed 를 브라우저가 읽고, SwiftUI 는 이 글을 값으로 붙인다) */
  checkboxMixed: string;
  /** CheckboxGroup — 고른 개수가 모자랄 때 · 더 고를 수 없을 때 ({n} 은 개수) */
  checkboxGroupMin: string;
  checkboxGroupMax: string;
  // ── 입력(여러 개 고르기 · 태그 · 범위 · 제자리 편집) ──
  /** MultiSelect — 고른 개수({n}) */
  multiSelectCount: string;
  /** MultiSelect · TagInput — 고를 · 더할 수 있는 개수({n})에 닿았을 때 */
  multiSelectMax: string;
  tagInputMax: string;
  tagInputPlaceholder: string;
  /** RangeSlider — 손잡이 둘의 이름 · 값 줄({from} ~ {to}) */
  rangeSliderMin: string;
  rangeSliderMax: string;
  rangeSliderValue: string;
  /** InlineEdit — 읽기 버튼 이름 · 빈 값 안내 · 저장 중 · 저장 실패 */
  inlineEditEdit: string;
  inlineEditEmpty: string;
  inlineEditSaving: string;
  inlineEditFailed: string;
  // ── 시각 · 별점 · 달력 ──
  /** TimePicker · WheelPicker · PhoneField · Rating · Calendar — 시각 글자 틀은 {ampm} 오전·오후, {h} 시(1~12), {mm} 분(두 자리) */
  am: string;
  pm: string;
  meridiemColumn: string;
  hourColumn: string;
  minuteColumn: string;
  time12: string;
  timePlaceholder: string;
  timePickerOf: string;
  ratingOf: string;
  ratingStar: string;
  calendarMarked: string;
  // ── 누르기 · 겹침(복사 · 안내 · 크게 보기 · 로딩) ──
  /** CopyButton — 버튼 이름 · 복사한 뒤 알림 · 실패 알림 */
  copyLabel: string;
  copyDone: string;
  copyFailed: string;
  /** Tour — 이전 · 다음 · 건너뛰기 · 보이는 단계(「{n}」 지금, 「{total}」 전체) · 읽어 주는 단계 */
  tourPrev: string;
  tourNext: string;
  tourSkip: string;
  tourStep: string;
  tourStepOf: string;
  /** Lightbox — 창 이름 · 이전 · 다음 · 보이는 순서 · 읽어 주는 순서 */
  lightboxLabel: string;
  lightboxPrev: string;
  lightboxNext: string;
  lightboxCount: string;
  lightboxPosition: string;
  /** Image — 눌러서 크게 보기(「{alt}」 자리에 대체 글) · 불러오지 못한 그림의 이름 */
  imageOpen: string;
  imageFailed: string;
  // ── 보여 주기(항목 목록 · 접기 · 캐러셀 · 남은 시간) ──
  /** DescriptionList 빈 값(보이는 글자 · 읽어 주는 글자) · Truncate 접기(펼치기는 more) · Carousel · Countdown({d}{h}{m}{s} 는 숫자, clock 꼴만 분·초를 두 자리로) */
  descEmpty: string;
  descEmptyLabel: string;
  truncateLess: string;
  carouselRole: string;
  carouselSlideRole: string;
  carouselSlide: string;
  carouselPrev: string;
  carouselNext: string;
  carouselPause: string;
  carouselPlay: string;
  countdownPlaceholder: string;
  countdownClock: string;
  countdownClockHours: string;
  countdownDays: string;
  countdownHours: string;
  countdownMinutes: string;
  countdownSeconds: string;
  // ── 백오피스 · 학습 · 사이트(순서 · 패널 · 서식 · 대화 · 약관 · 위 막대) ──
  /** SortableList — 손잡이 이름 · 손잡이 설명 · 들었을 때 · 옮기는 중 · 놓았을 때 · 취소 ({label} 항목 이름, {from}{to} 순서) */
  sortHandle: string;
  sortHint: string;
  sortPicked: string;
  sortMoving: string;
  sortDropped: string;
  sortCancelled: string;
  /** Resizable — 가르는 손잡이 이름 */
  resizeHandle: string;
  /** RichTextEditor — 서식 도구 · 단추 · 편집/미리보기 */
  mdToolbar: string;
  mdBold: string;
  mdItalic: string;
  mdHeading: string;
  mdBullet: string;
  mdNumbered: string;
  mdLink: string;
  mdCode: string;
  mdQuote: string;
  mdView: string;
  mdWrite: string;
  mdPreview: string;
  mdEmpty: string;
  /** ChatThread — 대화 기록 이름 · 새 메시지로 가기 · 입력 중({name}) · 내 이름 */
  chatLog: string;
  chatJump: string;
  chatTyping: string;
  chatMe: string;
  /** Agreement — 전체 동의 · 필수/선택 표시 · 내용 보기({label}) · 묶음 이름 */
  agreeAll: string;
  agreeRequired: string;
  agreeOptional: string;
  agreeView: string;
  agreeViewOf: string;
  agreeGroup: string;
  /** SiteHeader — 주 메뉴 이름 · 로고 링크({brand}) */
  siteNav: string;
  siteHome: string;
  /** SwipeActions — 밀지 않고 동작을 고르는 메뉴 단추({label} 줄 이름) */
  swipeMoreOf: string;
  // ── 정리 W1 보여 주기 · 알림 · 이동 (이 줄 바로 아래에 이 묶음의 키만 더한다) ──
  /** 학습 기록 달력 단계 이름 — 0 · 1 · 2 · 3단계 (heatLevelLabels 로 묶어 쓴다) */
  heatLevel0: string;
  heatLevel1: string;
  heatLevel2: string;
  heatLevel3: string;
  // ── Wave 3 v-inputs 입력 변형 (이 줄 바로 아래에 이 묶음의 키만 더한다) ──
  /** TextField 비밀번호 — Caps Lock 이 켜져 있을 때 도움말 줄 */
  capsLockOn: string;
  /** Combobox 지울 수 있는 항목(최근 검색어) — 지우기 단추({label}) · 지운 뒤 읽어 주는 말 */
  removeItemOf: string;
  itemRemovedOf: string;
  /** DatePicker 월 · 주 · 연 고르기 — 빈 안내 · 칸 글자({y}{m}) · 쪽 제목({a}{b}) · 주 범위({start}{end}) · 넘김 단추({n}) */
  monthPlaceholder: string;
  weekPlaceholder: string;
  yearPlaceholder: string;
  yearName: string;
  monthName: string;
  yearSpan: string;
  weekRange: string;
  prevYear: string;
  nextYear: string;
  prevYears: string;
  nextYears: string;
  // ── Wave 4 v-inputs 새 입력 부품 (이 줄 바로 아래에 이 묶음의 키만 더한다) ──
  /** TreeSelect — 여럿 고른 요약({first} 외 {n}개) · 찾기 칸 이름({label}) · 고른 것 모두 끄기 */
  treeSelectSummary: string;
  treeSelectSearch: string;
  treeSelectClear: string;
  /** MentionInput — 사람 목록이 열렸을 때 읽어 주는 수({n}) */
  mentionCount: string;
  /** SignaturePad — 그리는 칸의 이름({label}) · 빈 칸 안내 · 다시 쓰기 · 한 획 되돌리기 · 두 방식 · 이름 칸 · 읽어 주는 결과 */
  signatureCanvas: string;
  signaturePlaceholder: string;
  signatureClear: string;
  signatureUndo: string;
  signatureModeDraw: string;
  signatureModeType: string;
  signatureModeLabel: string;
  signatureTypedLabel: string;
  signatureDone: string;
  signatureCleared: string;
  /** PhotoAttach — 추가 칸 · 사진 이름({n}) · 대표 표시 · 장수 한도({max}) */
  photoAdd: string;
  photoName: string;
  photoCover: string;
  photoMax: string;
  // ── Wave 3 v-data 그래프 범례 · 재생 속도 · 일정 기간 바꾸기 (이 줄 바로 아래에 이 묶음의 키만 더한다) ──
  /** BarChart layout='stacked' — 말풍선의 막대 합 */
  chartTotal: string;
  /** AudioClipPlayer rates — 버튼 이름 · 속도 글자({n} 은 1.25 같은 배수) */
  clipRate: string;
  clipRateValue: string;
  /** ScheduleTimeline onItemChange · progress — 키보드 안내 · 들었을 때 · 바꾼 뒤 · 취소 ({label} 기간 이름, {start}{end} 날짜) · 진행({n} 백분율) */
  scheduleChangeHint: string;
  schedulePicked: string;
  scheduleChanged: string;
  scheduleCancelled: string;
  scheduleProgressOf: string;
  // ── Wave 4 v-data 두 축 열지도 · 점 그래프 · 가동 막대 (이 줄 바로 아래에 이 묶음의 키만 더한다) ──
  /** HeatmapGrid · ScatterChart · UptimeBars — 키보드 안내 ({label} 그림 이름) */
  heatGridHint: string;
  scatterHint: string;
  /** ScatterChart — 숨은 표의 계열 열 머리 */
  chartSeries: string;
  uptimeHint: string;
  /** UptimeBars — 날마다 상태 이름 · 요약({n} 날 수, {ok}{degraded}{down} 날 수) · 가동률({rate} 백분율) · 표 머리 */
  uptimeOk: string;
  uptimeDegraded: string;
  uptimeDown: string;
  uptimeNone: string;
  uptimeSummary: string;
  uptimeRate: string;
  uptimeDate: string;
  uptimeStatus: string;
  // ── Wave 3 v-content 채팅 보냄 상태 · 답장 · 사업자 정보 (이 줄 바로 아래에 이 묶음의 키만 더한다) ──
  /** ChatThread — 내 말의 보냄 상태 · 보내지 못했을 때 버튼 · 답장 인용({name}) */
  chatSending: string;
  chatListening: string;
  chatSent: string;
  chatRead: string;
  chatFailed: string;
  chatRetry: string;
  chatReplyTo: string;
  /** ChatThread — 위로 올려 앞쪽 대화를 불러오지 못했을 때 */
  chatOlderError: string;
  /** Footer 사업자 정보 — 전자상거래법이 정한 항목 이름 · 공정위 확인 링크 · 묶음 이름 */
  bizName: string;
  bizCeo: string;
  bizNumber: string;
  bizMailOrder: string;
  bizAddress: string;
  bizPhone: string;
  bizEmail: string;
  bizHosting: string;
  bizVerify: string;
  bizLabel: string;
  // ── Wave 4 v-content 가격 · 댓글 (이 줄 바로 아래에 이 묶음의 키만 더한다) ──
  /** Price — 화면 읽기용 판매가 · 정가 이름, 할인율({n}), 「부터」({price}), 단위 가격({per} · {price}) */
  priceSale: string;
  priceOriginal: string;
  priceDiscount: string;
  priceFrom: string;
  priceUnit: string;
  /** CommentThread — 목록 이름 · 좋아요 · 답글 · 메뉴 · 신고 · 삭제 · 삭제된 자리글 · 답글 목록 이름({name}) · 남은 답글({n}) */
  commentList: string;
  commentLike: string;
  commentReply: string;
  commentMenu: string;
  commentReport: string;
  commentDelete: string;
  commentDeleted: string;
  commentRepliesOf: string;
  commentMoreReplies: string;
  // ── Wave 4 v-board 칸반 · 일정 달력 (이 줄 바로 아래에 이 묶음의 키만 더한다) ──
  /** Kanban — 손잡이({label} 카드 이름) · 키보드 안내 · 들기 · 옮기는 중 · 놓음 · 취소({column} 열 이름, {n} 몇 번째) · 수 표시({n}{max}) · 열 이름 · 빈 열 · 추가 버튼 */
  kanbanHandle: string;
  kanbanHint: string;
  kanbanPicked: string;
  kanbanMoving: string;
  kanbanDropped: string;
  kanbanCancelled: string;
  kanbanCount: string;
  kanbanCountLimit: string;
  kanbanOverLimit: string;
  kanbanColumnOf: string;
  kanbanEmpty: string;
  kanbanAdd: string;
  /** EventCalendar — 보기 단위 · 월 · 주 · 일 · 앞뒤 이동 · 하루 종일 · 「N개 더」(좁은 달력은 +N) · 날짜 칸 이름({date}{n}) · 일정 이름({title}{date}{when}{start}{end}) · 시각 범위 · 끌기 안내 · 들기({label}) · 바꿈 · 취소 */
  calendarView: string;
  calendarMonth: string;
  calendarWeek: string;
  calendarDay: string;
  calendarPrevWeek: string;
  calendarNextWeek: string;
  calendarPrevDay: string;
  calendarNextDay: string;
  calendarAllDay: string;
  calendarMore: string;
  calendarMoreShort: string;
  calendarMoreOf: string;
  calendarDayOf: string;
  calendarEventTime: string;
  calendarEventAllDay: string;
  calendarEventDays: string;
  calendarTimeRange: string;
  calendarChangeHint: string;
  /** EventCalendar — 화면 읽기(VoiceOver · TalkBack)에서 일정을 옮기는 법 ({n} 은 한 번에 옮기는 분) */
  calendarSwipeHint: string;
  calendarPicked: string;
  calendarChanged: string;
  calendarCancelled: string;
  /** 앱(SwiftUI) EventCalendar — 끌지 않고 일정을 옮기는 읽기 프로그램 동작 이름(주 보기 하루씩 · 끝 시각 {n}분씩) */
  calendarMoveDayEarlier: string;
  calendarMoveDayLater: string;
  calendarEndLater: string;
  calendarEndEarlier: string;
  // ── Wave 4 v-grid 고치는 표 · 조건 만들기 (이 줄 바로 아래에 이 묶음의 키만 더한다) ──
  /** EditableGrid — 아래 줄 안내 · 행 머리 열 이름 · 편집 칸 이름({row}{column}) · 오류 칸 아래 줄({message}{text}) */
  gridHint: string;
  gridRowHeader: string;
  gridCellLabel: string;
  gridCellError: string;
  /** EditableGrid 값 검사 — 숫자 · 날짜 · 목록 열 */
  gridNotNumber: string;
  gridNotDate: string;
  gridNotOption: string;
  /** EditableGrid 읽어 주는 말 — 보기만 하는 칸 · 붙여넣기 · 복사 · 비우기 ({n} 은 칸 수) */
  gridReadOnly: string;
  gridPasted: string;
  gridPasteErrors: string;
  gridPasteSkipped: string;
  gridCopied: string;
  gridCleared: string;
  /** QueryBuilder — 묶는 방식 · 두 값 · 칸 이름 · 버튼 · 줄 이름({n} 은 순서) · 미리보기 · 조건 없음 · 참 거짓 기본 이름 */
  qbCombinator: string;
  qbAll: string;
  qbAny: string;
  qbField: string;
  qbOperator: string;
  qbValue: string;
  qbAddRule: string;
  qbAddGroup: string;
  qbRuleOf: string;
  qbGroupOf: string;
  qbRemoveRule: string;
  qbRemoveGroup: string;
  qbPreview: string;
  qbEmpty: string;
  qbTrue: string;
  qbFalse: string;
  /** QueryBuilder 비교 방법 이름 */
  qbOps: Readonly<Record<QueryOperator, string>>;
  /**
   * QueryBuilder 요약 문장 — {f} 항목 이름 · {v} 값 · {end} 조건 끝말. {f:이/가} 처럼 쓰면 받침에 맞는 조사를 고른다.
   * {end} 는 qbEnds 의 [그리고로 이을 때, 또는으로 이을 때, 마지막] 중 하나(이을 때는 다음 조건과의 띄어쓰기까지) — 어느 묶음을 쓰는지는 비교 방법이 정한다(QueryBuilder END)
   */
  qbSay: Readonly<Record<QueryOperator, string>>;
  qbEnds: Readonly<Record<QueryEnd, readonly [string, string, string]>>;
  /** 하위 묶음 괄호({inner}) · 글자 값 따옴표({v}) */
  qbGroupWrap: string;
  qbQuote: string;
}

export const UI_TEXT: Record<UiLocale, UiText> = {
  ko: {
    cancel: '취소',
    ok: '확인',
    delete: '삭제',
    save: '저장',
    continue: '계속',
    close: '닫기',
    closeSheet: '시트 닫기',
    dismiss: '알림 닫기',
    notifications: '알림',
    prevPage: '이전 페이지',
    nextPage: '다음 페이지',
    pageNav: '페이지 이동',
    noMatch: '맞는 항목이 없어요',
    noRows: '조건에 맞는 항목이 없어요',
    loading: '불러오는 중',
    loadingDone: '완료했어요',
    select: '선택해 주세요',
    darkMode: '다크 모드',
    showPassword: '비밀번호 보기',
    hidePassword: '비밀번호 숨기기',
    keyboardDone: '완료',
    keyboardNext: '다음',
    menu: '메뉴',
    openMenu: '메뉴 열기',
    palette: '빠른 실행',
    palettePlaceholder: '명령이나 화면 이름을 입력하세요',
    paletteEmpty: '「{q}」에 맞는 명령이 없어요',
    paletteResults: '결과',
    paletteMove: '이동',
    paletteRun: '실행',
    paletteCount: '{n}개',
    weekdays: ['일', '월', '화', '수', '목', '금', '토'],
    dateFull: '{y}년 {m}월 {d}일 ({w})',
    yearMonth: '{y}년 {m}월',
    monthDay: '{m}월 {d}일',
    monthDayWeek: '{m}월 {d}일 ({w})',
    monthDayTime: '{m}월 {d}일 {time}',
    weekdayName: '{w}요일',
    today: '오늘',
    todayMark: ' (오늘)',
    yesterday: '어제',
    justNow: '방금',
    minutesAgo: '{n}분 전',
    hoursAgo: '{n}시간 전',
    daysAgo: '{n}일 전',
    prevMonth: '이전 달',
    nextMonth: '다음 달',
    datePlaceholder: '날짜를 선택해 주세요',
    calendarOf: '{label} — 달력',
    rangeLabel: '기간',
    rangePlaceholder: '기간 선택',
    rangeNone: '선택 안 함',
    rangeOpen: '{label} 선택',
    rangePresets: '빠른 선택',
    rangeLast7: '최근 7일',
    rangeLast30: '최근 30일',
    rangeThisMonth: '이번 달',
    rangeFrom: '{date} 부터 — 끝 날짜를 선택해 주세요',
    helpOf: '{label} 도움말',
    clearField: '{label} 지우기',
    micInput: '말해서 입력',
    micStop: '듣는 중 · 눌러서 멈추기',
    otpDigit: '{n}번째 숫자',
    decrease: '{label} 줄이기',
    increase: '{label} 늘리기',
    listOpen: '목록 열기',
    listClose: '목록 닫기',
    newWindow: ' (새 창)',
    back: '뒤로',
    pageN: '{n}페이지',
    breadcrumb: '위치',
    breadcrumbExpand: '숨긴 위치 {n}개 펼치기',
    tabBar: '주 메뉴',
    tabNew: ', 새 소식',
    tabNewCount: ', 새 소식 {n}개',
    steps: '진행 단계',
    stepBack: '{n}단계 {label}로 돌아가기',
    stepHelp: '{label} 단계 도움말',
    stepDone: ' (끝냄)',
    stepCurrent: ' (지금 단계)',
    removeTag: '{label} 지우기',
    people: '함께하는 사람',
    peopleOf: '{label} {n}명: {names}',
    heatLabel: '학습 기록',
    heatUnit: '분',
    heatLess: '적게',
    heatMore: '많이',
    heatStudied: '{n}{unit} 학습',
    heatSummary: '{label}: 최근 {weeks}주 중 {days}일 학습, 합계 {total}{unit}',
    notYet: '아직',
    noRecord: '기록 없음',
    count: '{n}개',
    rangeOf: '{from}–{to} / {n}개',
    selectPage: '이 페이지 전체 선택',
    selectRow: '{id} 선택',
    pageNavOf: '{label} 페이지 이동',
    bulkLabel: '선택한 항목 일괄 작업',
    bulkCount: '{n}개 선택됨',
    bulkClear: '선택 해제',
    filterLabel: '상태 필터',
    search: '검색',
    auditLabel: '변경 기록',
    auditCreate: '생성',
    auditEdit: '수정',
    auditReview: '검수',
    auditPublish: '배포',
    auditAudio: '음성',
    auditFail: '실패',
    auto: '자동',
    more: '더 보기',
    clipSeek: '{label} 재생 위치',
    clipPlay: '{label} 재생',
    clipPause: '{label} 일시정지',
    clipFailed: '음성을 생성하지 못했어요',
    clipMissing: '음성이 아직 없어요',
    clipScoreTitle: '음성 인식 유사도 — 기준 {n}%',
    clipPass: '인식 통과',
    clipBelow: '인식 미달',
    clipMatch: '일치 {n}%',
    clipGenerating: '생성 중…',
    clipNoScore: '점수 없음',
    clipGenerate: '음성 생성',
    clipRegenerate: '다시 생성',
    clipHeard: '들린 말',
    barHint: '{label} — ←→ 키로 막대별 값을 봅니다',
    lineHint: '{label} — ←→ 키로 지점별 값을 봅니다',
    chartItem: '항목',
    legendOf: '{label} 범례',
    statUp: '증가',
    statDown: '감소',
    statFlat: '변화 없음',
    diffChanged: '바뀐 줄',
    diffAdded: '더한 줄',
    diffRemoved: '뺀 줄',
    diffAddedRow: '추가된 줄',
    diffRemovedRow: '삭제된 줄',
    diffEmpty: '없던 줄',
    diffCompare: '{before} 과 {after} 비교',
    lineName: '{n}번 대사',
    lineSpeaker: '{name} 말하는 사람',
    lineJa: '{name} 일본어',
    lineKo: '{name} 한국어 뜻',
    lineKoPlaceholder: '한국어 뜻',
    lineUp: '{name} 위로',
    lineDown: '{name} 아래로',
    lineRemove: '{name} 지우기',
    linePreview: '{name} 후리가나·발음 미리보기',
    lineReading: '읽는 법 (히라가나)',
    dropTitle: '파일을 여기에 끌어다 놓으세요',
    dropButton: '파일 선택',
    dropRelease: '놓으면 업로드돼요',
    dropMaxSize: '{size} 이하',
    dropMultiple: '여러 개 가능',
    dropBadType: '{name} — 받지 않는 형식이에요',
    dropTooBig: '{name} — {size} 보다 커요',
    dropOne: '한 번에 하나만 올릴 수 있어요',
    // ── 새 부품 C1 (이 줄 바로 아래에 이 묶음의 키만 더한다) ──
    composerLabel: '보낼 말',
    composerSend: '보내기',
    composerSuggestions: '답변 예시',
    composerVoiceMode: '음성 모드 시작',
    composerStop: '답변 정지',
    speechResult: '내가 말한 문장',
    speechScore: '발음 점수',
    speechMine: '내 녹음 듣기',
    speechEmpty: '인식된 말 없음',
    wordFirstScene: '처음 만난 장면: {scene}',
    wordListen: '{word} 듣기',
    wordShow: '{word} 뜻 보기',
    stopwatchStart: '시작',
    stopwatchPause: '일시 정지',
    stopwatchReset: '초기화',
    // ── 새 부품 C2 (이 줄 바로 아래에 이 묶음의 키만 더한다) ──
    stickerBook: '스티커 수첩',
    stickerLocked: '아직 못 받은 스티커',
    stickerNew: '새 스티커',
    stickerYear: '{year}년',
    stickerCount: '{total}개 중 {n}개',
    scheduleTitle: '오늘의 일과',
    scheduleMorning: '아침 조회',
    scheduleMorningHint: '복습',
    scheduleClass: '수업',
    scheduleClassHint: '새 장면',
    scheduleAfter: '방과 후',
    scheduleAfterHint: '단어장',
    scheduleDone: '끝냄',
    scheduleTodo: '아직',
    scheduleAllDone: '참 잘했어요',
    scheduleProgress: '{total}칸 중 {n}칸',
    shareCertificate: '상장',
    shareDiploma: '졸업장',
    shareStreak: '연속 등교 {n}일',
    shareSave: '이미지 저장',
    shareShare: '이미지 공유',
    shareBusy: '이미지를 만드는 중이에요',
    shareSaved: '이미지를 저장했어요',
    shareShared: '이미지를 공유했어요',
    shareFailed: '이미지를 만들지 못했어요. 다시 시도해 주세요.',
    radarLabel: '항목별 점수',
    radarAxis: '항목',
    restDay: '보건실 쉬는 날',
    restDaySummary: '보건실 쉬는 날 {n}일',
    myAnswer: '내 답',
    // ── 새 부품 C3 (이 줄 바로 아래에 이 묶음의 키만 더한다) ──
    strokeTraceOf: '{char} 따라 쓰기',
    strokeShowOrder: '획순 보기',
    strokeRetry: '다시 쓰기',
    strokeProgress: '{n}/{total}획',
    strokeHint: '동그라미에서 시작해 흐린 획을 따라 그어 보세요',
    strokeOk: '잘 썼어요',
    strokeDirection: '방향이 반대예요. 동그라미에서 시작해 보세요',
    strokePosition: '자리가 달라요. 흐린 획 위를 따라 그어 보세요',
    strokeShort: '조금 더 길게 그어 보세요',
    strokeDone: '다 썼어요',
    pitchOf: '높낮이: {pattern}',
    pitchHigh: '높고',
    pitchLow: '낮고',
    kanaKeypad: '가나 자판',
    kanaScript: '가나 종류',
    kanaHiragana: '히라가나',
    kanaKatakana: '가타카나',
    kanaDakuten: '탁음 ゛',
    kanaHandakuten: '반탁음 ゜',
    kanaSmall: '작은 글자',
    kanaLong: '장음 ー',
    kanaBackspace: '한 글자 지우기',
    matchPairs: '짝 맞추기',
    matchWords: '낱말',
    matchMeanings: '뜻',
    matchHit: '짝을 맞혔어요: {word} — {meaning}',
    matchMiss: '짝이 아니에요. 다시 골라 보세요',
    matchDone: '모든 짝을 맞혔어요',
    // ── 새 부품 C4 (이 줄 바로 아래에 이 묶음의 키만 더한다) ──
    sheetExpand: '시트 펼치기',
    sheetCollapse: '시트 접기',
    // ── 새 부품 C5 (이 줄 바로 아래에 이 묶음의 키만 더한다) ──
    pullRefresh: '새로고침',
    pullRefreshing: '새로고침 중',
    loadMoreError: '목록을 더 불러오지 못했어요. 다시 시도해 주세요.',
    loadMoreRetry: '다시 시도',
    loadMoreEnd: '모두 봤어요',
    loadMoreLoaded: '{n}개를 더 불러왔어요',
    resultSuccess: '완료했어요',
    resultError: '화면을 불러오지 못했어요',
    resultErrorDescription: '잠시 뒤 다시 시도해 주세요.',
    resultNotFound: '페이지를 찾을 수 없어요',
    resultNotFoundDescription: '주소가 바뀌었거나 삭제된 페이지예요.',
    resultForbidden: '이 페이지를 볼 수 없어요',
    resultForbiddenDescription: '로그인한 계정을 확인해 주세요.',
    resultEmptyDone: '모두 끝냈어요',
    // ── 새 부품 C6 (이 줄 바로 아래에 이 묶음의 키만 더한다) ──
    indexBarLabel: '색인',
    // ── 새 부품 C7 (이 줄 바로 아래에 이 묶음의 키만 더한다) ──
    saveSaving: '저장 중…',
    saveSaved: '저장했어요',
    saveSavedAt: '{time} 저장했어요',
    saveDirty: '저장하지 않은 변경이 있어요',
    saveBlocked: '아직 저장할 수 없어요. 오류가 있는 칸을 수정해 주세요.',
    saveError: '저장하지 못했어요. 다시 시도해 주세요.',
    saveRetry: '다시 시도',
    saveConflict: '다른 곳에서 바뀌었어요',
    saveReload: '새로고침',
    saveBarLabel: '저장하지 않은 변경',
    editLockTitle: '{name} 님이 편집 중이에요',
    editLockBody: '읽기 전용으로 열었어요. 편집이 끝나면 새로고침해 주세요.',
    reviewThread: '의견',
    reviewThreadOf: '{location} 의견',
    reviewSuggestion: '수정 제안',
    reviewCurrent: '지금 문장',
    reviewAccept: '받아들이기',
    reviewReject: '거절',
    reviewAccepted: '받아들임',
    reviewRejected: '거절함',
    reviewResolve: '해결',
    reviewResolved: '해결됨',
    reviewReopen: '다시 열기',
    reviewReply: '답글 추가',
    reviewReplyLabel: '답글',
    reviewReplyPlaceholder: '답글을 입력해 주세요',
    reviewSend: '보내기',
    reviewAgent: '에이전트 · {name}',
    reviewExpand: '펼치기',
    reviewReplies: '답글 {n}개',
    problemsTitle: '검사 결과',
    problemsError: '오류',
    problemsWarning: '경고',
    problemsInfo: '안내',
    problemsCount: '{label} {n}',
    problemsAll: '전체',
    problemsFilter: '문제 종류',
    problemsNone: '문제 없어요',
    problemsGo: '이동',
    problemsGoOf: '{label} 위치로 이동',
    versionsLabel: '버전 목록',
    versionNo: 'v{n}',
    versionCurrent: '현재 버전',
    versionPreview: '미리보기',
    versionCompare: '비교하기',
    versionCompareClose: '비교 닫기',
    versionRestore: '이 버전으로 되돌리기',
    versionRestoreTitle: 'v{n} 버전으로 되돌릴까요?',
    versionRestoreConfirm: '되돌리기',
    checklistLabel: '할 일',
    checklistProgress: '{done}/{total}',
    checklistProgressOf: '{total}개 중 {done}개 끝냄',
    checklistDone: ' (끝냄)',
    checklistTodo: ' (아직 안 함)',
    checklistLink: '바로 가기',
    // ── 새 부품 C8 (이 줄 바로 아래에 이 묶음의 키만 더한다) ──
    tableColumns: '표시할 열 선택',
    tableColumnsTitle: '표시할 열',
    tableCompact: '좁게 보기',
    tableLabel: '표',
    timelineLabel: '타임라인',
    fileListLabel: '올린 파일',
    fileUploading: '업로드 중 {percent}',
    fileDone: '업로드됨',
    fileFailed: '업로드하지 못했어요. 다시 시도해 주세요.',
    fileRemoved: '제거됨',
    fileRetry: '다시 시도',
    fileRestore: '되돌리기',
    fileRemove: '{name} 제거',
    fileCancel: '{name} 업로드 취소',
    fileProgress: '{name} 업로드 진행',
    tagGroupLabel: '태그',
    tagGroupMore: '+{n}',
    tagGroupMoreLabel: '태그 {n}개 더 보기',
    tagGroupRest: '나머지 태그 {n}개',
    transferAvailable: '추가할 수 있는 항목',
    transferChosen: '추가한 항목',
    transferSearch: '{label} 검색',
    transferCount: '{n}개 중 {picked}개 선택됨',
    transferAdd: '선택한 항목 추가',
    transferRemove: '선택한 항목 제거',
    transferAddAll: '모두 추가',
    transferRemoveAll: '모두 제거',
    transferEmpty: '항목이 없어요',
    // ── 새 부품 C9 (이 줄 바로 아래에 이 묶음의 키만 더한다) ──
    cascaderPanel: '{label} 선택',
    cascaderColumn: '{n}번째 목록',
    cascaderResults: '검색 결과',
    cascaderSeparator: ' / ',
    jsonCount: '{n}개',
    jsonMore: '{n}개 더 보기',
    jsonCopyPath: '경로 복사',
    jsonCopyValue: '값 복사',
    funnelHint: '{label} — ↑↓ 키로 단계별 값을 봅니다',
    funnelStep: '단계',
    funnelValue: '수',
    funnelFromPrev: '이전 단계 대비',
    funnelFromFirst: '첫 단계 대비',
    cropArea: '자를 영역',
    cropHint: '끌거나 화살표 키로 옮기고, + 키와 − 키로 크기를 바꿔요',
    cropZoom: '확대',
    cropRotateLeft: '왼쪽으로 회전',
    cropRotateRight: '오른쪽으로 회전',
    cropReset: '초기화',
    cropApply: '적용',
    cropFailed: '이미지를 자르지 못했어요. 다시 시도해 주세요',
    scheduleZoom: '보기 단위',
    scheduleMonth: '월',
    scheduleWeek: '주',
    schedulePeriod: '{label}, {start} ~ {end}',
    scheduleDays: '{n}일',
    devicePhone: '휴대폰 미리보기',
    deviceBrowser: '브라우저 미리보기',
    // ── 새 부품 C10 (이 줄 바로 아래에 이 묶음의 키만 더한다) ──
    aiLabel: 'AI 생성',
    aiLabelHelp: 'AI가 만든 내용이에요. 틀린 곳이 있을 수 있어요.',
    errorSummaryTitle: '{n}개 항목을 확인해 주세요',
    tocLabel: '목차',
    backToTop: '맨 위로',
    languageLabel: '화면 언어',
    languageOf: '화면 언어: {name}',
    wizardBack: '이전',
    wizardNext: '다음',
    wizardFinish: '완료',
    wizardProgress: '{total}단계 중 {n}단계, {label}',
    // ── 새 부품 C11 (이 줄 바로 아래에 이 묶음의 키만 더한다) ──
    codeCopy: '코드 복사',
    codeWrap: '줄 바꿈',
    qrCode: 'QR 코드',
    qrTooLong: 'QR 코드를 만들지 못했어요. 담을 내용을 줄여 주세요.',
    appBadges: '앱 다운로드',
    appStoreAlt: 'App Store에서 다운로드',
    googlePlayAlt: 'Google Play에서 다운로드',
    videoPlay: '{title} 영상 재생',
    notificationsButton: '알림, 읽지 않은 알림 {n}개',
    notificationsUnreadCount: '읽지 않은 알림 {n}개',
    notificationUnread: '읽지 않음',
    notificationMarkRead: '{title} 읽음으로 표시',
    notificationMarkAllRead: '모두 읽음으로 표시',
    notificationsEmpty: '새 알림이 없어요',
    notificationsEmptyDescription: '알림이 오면 여기에 보여요',
    // ── 보강 G2 (이 줄 바로 아래에 이 묶음의 키만 더한다) ──
    dateYmdWeek: '{y}년 {m}월 {d}일 ({w})',
    moneySuffix: { KRW: '원', JPY: '엔', USD: '달러' },
    // ── 보강 G3 (이 줄 바로 아래에 이 묶음의 키만 더한다) ──
    agreeHide: '접기',
    agreeHideOf: '{label} 접기',
    // ── 기본 단위(체크 상자 묶음 · 건너뛰기 · 날짜 글자) ──
    dateYmd: '{y}년 {m}월 {d}일',
    dateYmdTime: '{y}년 {m}월 {d}일 {time}',
    skipToContent: '본문으로 건너뛰기',
    pricingRecommended: '추천',
    pricingPerMonth: '월',
    pricingWon: '원',
    pricingSaveYearly: '연간으로 바꾸면 {n}% 절약',
    pricingBilledYearly: '연 {amount}원을 한 번에 · {n}% 절약',
    pricingFreeNote: '카드 등록 없이 바로 시작',
    pricingPlan: '{name} 요금제',
    faqTitle: '자주 묻는 질문',
    invalidState: '오류',
    radioTaisoTitle: 'なつやすみ ラジオ体操',
    photoFailed: '사진 {n}장을 불러오지 못했어요',
    treeExpand: '펼치기',
    treeCollapse: '접기',
    accordionExpanded: '펼쳐짐',
    accordionCollapsed: '접힘',
    checkboxMixed: '일부 선택됨',
    checkboxGroupMin: '{n}개 이상 선택해 주세요',
    checkboxGroupMax: '최대 {n}개까지 선택할 수 있어요',
    // ── 입력(여러 개 고르기 · 태그 · 범위 · 제자리 편집) ──
    multiSelectCount: '{n}개 선택됨',
    multiSelectMax: '최대 {n}개까지 선택할 수 있어요',
    tagInputMax: '최대 {n}개까지 추가할 수 있어요',
    tagInputPlaceholder: '쉼표나 Enter 로 추가',
    rangeSliderMin: '{label} 최소',
    rangeSliderMax: '{label} 최대',
    rangeSliderValue: '{from} ~ {to}',
    inlineEditEdit: '{label} 수정',
    inlineEditEmpty: '입력해 주세요',
    inlineEditSaving: '저장 중',
    inlineEditFailed: '저장하지 못했어요. 다시 시도해 주세요.',
    // ── 시각 · 별점 · 달력 ──
    am: '오전',
    pm: '오후',
    meridiemColumn: '오전 · 오후',
    hourColumn: '시',
    minuteColumn: '분',
    time12: '{ampm} {h}:{mm}',
    timePlaceholder: '시간을 선택해 주세요',
    timePickerOf: '{label} — 시간 선택',
    ratingOf: '{label} — {max}점 만점에 {n}점',
    ratingStar: '{n}점',
    calendarMarked: '{date}, 일정 있음',
    // ── 누르기 · 겹침(복사 · 안내 · 크게 보기 · 로딩) ──
    copyLabel: '복사',
    copyDone: '복사됨',
    copyFailed: '복사하지 못했어요. 다시 시도해 주세요',
    tourPrev: '이전',
    tourNext: '다음',
    tourSkip: '건너뛰기',
    tourStep: '{n}/{total}',
    tourStepOf: '{total}단계 중 {n}단계',
    lightboxLabel: '이미지 크게 보기',
    lightboxPrev: '이전 이미지',
    lightboxNext: '다음 이미지',
    lightboxCount: '{n} / {total}',
    lightboxPosition: '{total}개 중 {n}번째 이미지',
    imageOpen: '{alt} 크게 보기',
    imageFailed: '{alt} (이미지를 불러오지 못했어요)',
    // ── 보여 주기(항목 목록 · 접기 · 캐러셀 · 남은 시간) ──
    descEmpty: '—',
    descEmptyLabel: '없음',
    truncateLess: '접기',
    carouselRole: '캐러셀',
    carouselSlideRole: '슬라이드',
    carouselSlide: '{n}/{total}',
    carouselPrev: '이전 슬라이드',
    carouselNext: '다음 슬라이드',
    carouselPause: '자동 재생 정지',
    carouselPlay: '자동 재생 시작',
    countdownPlaceholder: '--:--',
    countdownClock: '{m}:{s}',
    countdownClockHours: '{h}:{m}:{s}',
    countdownDays: '{d}일 {h}시간',
    countdownHours: '{h}시간 {m}분',
    countdownMinutes: '{m}분 {s}초',
    countdownSeconds: '{s}초',
    // ── 백오피스 · 학습 · 사이트(순서 · 패널 · 서식 · 대화 · 약관 · 위 막대) ──
    sortHandle: '{label} 순서 변경',
    sortHint: 'Space 로 들고 위아래 화살표로 옮겨요. 다시 Space 로 놓고, Esc 로 취소해요.',
    sortPicked: '{label}, {from}번째. 위아래 화살표로 옮겨 주세요.',
    sortMoving: '{to}번째',
    sortDropped: '{from}번째에서 {to}번째로 옮겼어요',
    sortCancelled: '옮기기를 취소했어요. {from}번째 그대로예요.',
    resizeHandle: '패널 크기 조절',
    mdToolbar: '서식',
    mdBold: '굵게',
    mdItalic: '기울임',
    mdHeading: '제목',
    mdBullet: '글머리 기호 목록',
    mdNumbered: '번호 목록',
    mdLink: '링크',
    mdCode: '코드',
    mdQuote: '인용',
    mdView: '편집과 미리보기',
    mdWrite: '편집',
    mdPreview: '미리보기',
    mdEmpty: '미리 볼 내용이 없어요',
    chatLog: '대화',
    chatJump: '새 메시지 보기',
    chatTyping: '{name} 입력 중',
    chatMe: '나',
    agreeAll: '전체 동의',
    agreeRequired: '(필수)',
    agreeOptional: '(선택)',
    agreeView: '보기',
    agreeViewOf: '{label} 보기',
    agreeGroup: '약관 동의',
    siteNav: '주 메뉴',
    siteHome: '{brand} 홈',
    swipeMoreOf: '{label} 더 보기',
    // ── 정리 W1 보여 주기 · 알림 · 이동 (이 줄 바로 아래에 이 묶음의 키만 더한다) ──
    heatLevel0: '기록 없음',
    heatLevel1: '조금',
    heatLevel2: '보통',
    heatLevel3: '많이',
    // ── Wave 3 v-inputs 입력 변형 (이 줄 바로 아래에 이 묶음의 키만 더한다) ──
    capsLockOn: 'Caps Lock 이 켜져 있어요',
    removeItemOf: '{label} 삭제',
    itemRemovedOf: '삭제했어요: {label}',
    monthPlaceholder: '월을 선택해 주세요',
    weekPlaceholder: '주를 선택해 주세요',
    yearPlaceholder: '연도를 선택해 주세요',
    yearName: '{y}년',
    monthName: '{m}월',
    yearSpan: '{a}~{b}년',
    weekRange: '{start} ~ {end}',
    prevYear: '이전 연도',
    nextYear: '다음 연도',
    prevYears: '이전 {n}년',
    nextYears: '다음 {n}년',
    // ── Wave 4 v-inputs 새 입력 부품 (이 줄 바로 아래에 이 묶음의 키만 더한다) ──
    treeSelectSummary: '{first} 외 {n}개',
    treeSelectSearch: '{label} 검색',
    treeSelectClear: '선택 해제',
    mentionCount: '사람 {n}명',
    signatureCanvas: '{label} — 손가락이나 펜으로 서명해 주세요',
    signaturePlaceholder: '여기에 서명해 주세요',
    signatureClear: '초기화',
    signatureUndo: '한 획 되돌리기',
    signatureModeDraw: '직접 서명',
    signatureModeType: '이름 입력',
    signatureModeLabel: '서명 방식',
    signatureTypedLabel: '서명할 이름',
    signatureDone: '서명했어요',
    signatureCleared: '서명을 지웠어요',
    photoAdd: '사진 추가',
    photoName: '사진 {n}',
    photoCover: '대표',
    photoMax: '사진은 {max}장까지 올릴 수 있어요',
    // ── Wave 3 v-data 그래프 범례 · 재생 속도 · 일정 기간 바꾸기 (이 줄 바로 아래에 이 묶음의 키만 더한다) ──
    chartTotal: '합계',
    clipRate: '재생 속도',
    clipRateValue: '{n}배',
    scheduleChangeHint: 'Space 로 들고 좌우 화살표로 옮겨요. Shift 와 좌우 화살표로 끝일을 바꾸고, 다시 Space 로 놓아요. Esc 로 취소해요.',
    schedulePicked: '{label}, 좌우 화살표로 옮겨 주세요.',
    scheduleChanged: '{label} 기간을 바꿨어요: {start} ~ {end}',
    scheduleCancelled: '기간 바꾸기를 취소했어요.',
    scheduleProgressOf: '{label}, 진행 {n}%',
    // ── Wave 4 v-data 두 축 열지도 · 점 그래프 · 가동 막대 (이 줄 바로 아래에 이 묶음의 키만 더한다) ──
    heatGridHint: '{label} — 화살표 키로 칸마다 값을 봅니다',
    scatterHint: '{label} — ←→ 키로 점마다 값을 봅니다',
    chartSeries: '계열',
    uptimeHint: '{label} — ←→ 키로 날마다 상태를 봅니다',
    uptimeOk: '정상',
    uptimeDegraded: '성능 저하',
    uptimeDown: '장애',
    uptimeNone: '기록 없음',
    uptimeSummary: '{label}, 최근 {n}일 — 정상 {ok}일, 성능 저하 {degraded}일, 장애 {down}일',
    uptimeRate: '가동률 {rate}',
    uptimeDate: '날짜',
    uptimeStatus: '상태',
    // ── Wave 3 v-content 채팅 보냄 상태 · 답장 · 사업자 정보 (이 줄 바로 아래에 이 묶음의 키만 더한다) ──
    chatSending: '보내는 중',
    chatListening: '듣는 중',
    chatSent: '보냄',
    chatRead: '읽음',
    chatFailed: '보내지 못했어요',
    chatRetry: '다시 시도',
    chatReplyTo: '{name}에게 답장',
    chatOlderError: '이전 메시지를 불러오지 못했어요. 다시 시도해 주세요.',
    bizName: '상호',
    bizCeo: '대표',
    bizNumber: '사업자등록번호',
    bizMailOrder: '통신판매업 신고',
    bizAddress: '주소',
    bizPhone: '고객센터',
    bizEmail: '이메일',
    bizHosting: '호스팅 서비스',
    bizVerify: '사업자 정보 확인',
    bizLabel: '사업자 정보',
    // ── Wave 4 v-content 가격 · 댓글 (이 줄 바로 아래에 이 묶음의 키만 더한다) ──
    priceSale: '판매가',
    priceOriginal: '정가',
    priceDiscount: '{n}% 할인',
    priceFrom: '{price}부터',
    priceUnit: '{per}당 {price}',
    commentList: '댓글',
    commentLike: '좋아요',
    commentReply: '답글',
    commentMenu: '댓글 메뉴',
    commentReport: '신고',
    commentDelete: '삭제',
    commentDeleted: '삭제된 댓글이에요.',
    commentRepliesOf: '{name} 댓글의 답글',
    commentMoreReplies: '답글 {n}개 더 보기',
    // ── Wave 4 v-board 칸반 · 일정 달력 (이 줄 바로 아래에 이 묶음의 키만 더한다) ──
    kanbanHandle: '{label} 이동',
    kanbanHint: 'Space 로 들고 좌우 화살표로 다른 열에, 위아래 화살표로 순서를 옮겨요. 다시 Space 로 놓고, Esc 로 취소해요.',
    kanbanPicked: '{label}, {column} {n}번째. 화살표로 옮겨 주세요.',
    kanbanMoving: '{column} {n}번째',
    kanbanDropped: '{column} {n}번째로 옮겼어요',
    kanbanCancelled: '옮기기를 취소했어요. {column} {n}번째 그대로예요.',
    kanbanCount: '카드 {n}개',
    kanbanCountLimit: '카드 {n}개, 최대 {max}개',
    kanbanOverLimit: '카드 {n}개, 최대 {max}개를 넘었어요',
    kanbanColumnOf: '{title}, 카드 {n}개',
    kanbanEmpty: '카드가 없어요',
    kanbanAdd: '카드 추가',
    calendarView: '보기 단위',
    calendarMonth: '월',
    calendarWeek: '주',
    calendarDay: '일',
    calendarPrevWeek: '이전 주',
    calendarNextWeek: '다음 주',
    calendarPrevDay: '이전 날',
    calendarNextDay: '다음 날',
    calendarAllDay: '하루 종일',
    calendarMore: '{n}개 더',
    calendarMoreShort: '+{n}',
    calendarMoreOf: '{date} 일정 {n}개 더 보기',
    calendarDayOf: '{date}, 일정 {n}개',
    calendarEventTime: '{title}, {when}',
    calendarEventAllDay: '{title}, {date}, 하루 종일',
    calendarEventDays: '{title}, {start} ~ {end}, 하루 종일',
    calendarTimeRange: '{date} {start}~{end}',
    calendarSwipeHint: '위아래로 쓸어 {n}분씩 옮겨요',
    calendarChangeHint: 'Space 로 들고 위아래 화살표로 시각을, 좌우 화살표로 날짜를 옮겨요. Shift 와 위아래 화살표로 끝 시각을 바꾸고, 다시 Space 로 놓아요. Esc 로 취소해요.',
    calendarPicked: '{label}. 화살표로 옮겨 주세요.',
    calendarChanged: '{title} 일정을 바꿨어요: {when}',
    calendarCancelled: '일정 바꾸기를 취소했어요.',
    calendarMoveDayEarlier: '하루 앞으로 옮기기',
    calendarMoveDayLater: '하루 뒤로 옮기기',
    calendarEndLater: '끝 시각 {n}분 늦추기',
    calendarEndEarlier: '끝 시각 {n}분 당기기',
    // ── Wave 4 v-grid 고치는 표 · 조건 만들기 (이 줄 바로 아래에 이 묶음의 키만 더한다) ──
    gridHint: 'Enter 또는 F2 로 칸을 수정하고, 엑셀에서 복사한 칸을 붙여 넣을 수 있어요.',
    gridRowHeader: '행 번호',
    gridCellLabel: '{row} · {column}',
    gridCellError: '{message} 입력한 값: {text}',
    gridNotNumber: '숫자를 입력해 주세요.',
    gridNotDate: '날짜를 2026-11-27 형식으로 입력해 주세요.',
    gridNotOption: '목록에 있는 값을 입력해 주세요.',
    gridReadOnly: '수정할 수 없는 칸이에요.',
    gridPasted: '{n}칸을 붙여 넣었어요.',
    gridPasteErrors: '{n}칸은 값이 맞지 않아요. 표시된 칸을 수정해 주세요.',
    gridPasteSkipped: '{n}칸은 수정할 수 없거나 표 밖이라 건너뛰었어요.',
    gridCopied: '{n}칸을 복사했어요.',
    gridCleared: '{n}칸을 비웠어요.',
    qbCombinator: '조건 결합 방식',
    qbAll: '모두 만족',
    qbAny: '하나라도 만족',
    qbField: '항목',
    qbOperator: '비교 방법',
    qbValue: '값',
    qbAddRule: '조건 추가',
    qbAddGroup: '조건 그룹 추가',
    qbRuleOf: '{n}번째 조건',
    qbGroupOf: '{n}번째 조건 그룹',
    qbRemoveRule: '{n}번째 조건 제거',
    qbRemoveGroup: '{n}번째 조건 그룹 제거',
    qbPreview: '미리보기',
    qbEmpty: '조건이 없어요. 모든 항목이 보여요.',
    qbTrue: '예',
    qbFalse: '아니요',
    qbOps: {
      equals: '같음',
      notEquals: '같지 않음',
      contains: '포함',
      notContains: '포함하지 않음',
      startsWith: '다음으로 시작',
      gt: '초과',
      gte: '이상',
      lt: '미만',
      lte: '이하',
      onOrAfter: '이후',
      onOrBefore: '이전',
      isEmpty: '비어 있음',
      isNotEmpty: '비어 있지 않음',
    },
    qbSay: {
      equals: '{f:이/가} {v}{end}',
      notEquals: '{f:이/가} {v:이/가} {end}',
      contains: '{f}에 {v:이/가} 들어 {end}',
      notContains: '{f}에 {v:이/가} {end}',
      startsWith: '{f:이/가} {v:으로/로} 시작{end}',
      gt: '{f:이/가} {v} 초과{end}',
      gte: '{f:이/가} {v} 이상{end}',
      lt: '{f:이/가} {v} 미만{end}',
      lte: '{f:이/가} {v} 이하{end}',
      onOrAfter: '{f:이/가} {v} 이후{end}',
      onOrBefore: '{f:이/가} {v} 이전{end}',
      isEmpty: '{f:이/가} 비어 {end}',
      isNotEmpty: '{f:이/가} 비어 있지 {end}',
    },
    qbEnds: {
      noun: ['이고 ', '이거나 ', ''],
      not: ['아니고 ', '아니거나 ', '아님'],
      exist: ['있고 ', '있거나 ', '있음'],
      none: ['없고 ', '없거나 ', '없음'],
      do: ['하고 ', '하거나 ', '함'],
      neg: ['않고 ', '않거나 ', '않음'],
    },
    qbGroupWrap: '({inner})',
    qbQuote: '「{v}」',
  },
  ja: {
    cancel: 'キャンセル',
    ok: 'OK',
    delete: '削除',
    save: '保存',
    continue: '続ける',
    close: '閉じる',
    closeSheet: 'シートを閉じる',
    dismiss: '通知を閉じる',
    notifications: '通知',
    prevPage: '前のページ',
    nextPage: '次のページ',
    pageNav: 'ページ移動',
    noMatch: '該当する項目がありません',
    noRows: '該当する項目がありません',
    loading: '読み込み中',
    loadingDone: '完了しました',
    select: '選択してください',
    darkMode: 'ダークモード',
    showPassword: 'パスワードを表示',
    hidePassword: 'パスワードを非表示',
    keyboardDone: '完了',
    keyboardNext: '次へ',
    menu: 'メニュー',
    openMenu: 'メニューを開く',
    palette: 'クイック実行',
    palettePlaceholder: 'コマンドや画面名を入力',
    paletteEmpty: '「{q}」に該当する項目がありません',
    paletteResults: '結果',
    paletteMove: '移動',
    paletteRun: '実行',
    paletteCount: '{n}件',
    weekdays: ['日', '月', '火', '水', '木', '金', '土'],
    dateFull: '{y}年{m}月{d}日({w})',
    yearMonth: '{y}年{m}月',
    monthDay: '{m}月{d}日',
    monthDayWeek: '{m}月{d}日({w})',
    monthDayTime: '{m}月{d}日 {time}',
    weekdayName: '{w}曜日',
    today: '今日',
    todayMark: '(今日)',
    yesterday: '昨日',
    justNow: 'たった今',
    minutesAgo: '{n}分前',
    hoursAgo: '{n}時間前',
    daysAgo: '{n}日前',
    prevMonth: '前の月',
    nextMonth: '次の月',
    datePlaceholder: '日付を選択してください',
    calendarOf: '{label} — カレンダー',
    rangeLabel: '期間',
    rangePlaceholder: '期間を選択',
    rangeNone: '未選択',
    rangeOpen: '{label}を選択',
    rangePresets: 'クイック選択',
    rangeLast7: '直近7日間',
    rangeLast30: '直近30日間',
    rangeThisMonth: '今月',
    rangeFrom: '{date}から — 終了日を選択してください',
    helpOf: '{label}のヘルプ',
    clearField: '{label}をクリア',
    micInput: '音声で入力',
    micStop: '聞いています · 押すと停止',
    otpDigit: '{n}桁目',
    decrease: '{label}を減らす',
    increase: '{label}を増やす',
    listOpen: 'リストを開く',
    listClose: 'リストを閉じる',
    newWindow: '(新しいウィンドウ)',
    back: '戻る',
    pageN: '{n}ページ',
    breadcrumb: '現在地',
    breadcrumbExpand: '非表示の{n}件を表示',
    tabBar: 'メインメニュー',
    tabNew: '、新着あり',
    tabNewCount: '、新着{n}件',
    steps: '進行ステップ',
    stepBack: 'ステップ{n} {label}に戻る',
    stepHelp: '{label}ステップのヘルプ',
    stepDone: '(完了)',
    stepCurrent: '(現在のステップ)',
    removeTag: '{label}を削除',
    people: 'メンバー',
    peopleOf: '{label} {n}人: {names}',
    heatLabel: '学習記録',
    heatUnit: '分',
    heatLess: '少',
    heatMore: '多',
    heatStudied: '{n}{unit}学習',
    heatSummary: '{label}: 直近{weeks}週間で{days}日学習、合計{total}{unit}',
    notYet: 'まだ',
    noRecord: '記録なし',
    count: '{n}件',
    rangeOf: '{from}–{to} / {n}件',
    selectPage: 'このページをすべて選択',
    selectRow: '{id}を選択',
    pageNavOf: '{label}のページ移動',
    bulkLabel: '選択した項目の一括操作',
    bulkCount: '{n}件選択中',
    bulkClear: '選択を解除',
    filterLabel: 'ステータスで絞り込み',
    search: '検索',
    auditLabel: '変更履歴',
    auditCreate: '作成',
    auditEdit: '編集',
    auditReview: 'レビュー',
    auditPublish: '配信',
    auditAudio: '音声',
    auditFail: '失敗',
    auto: '自動',
    more: 'もっと見る',
    clipSeek: '{label} 再生位置',
    clipPlay: '{label} 再生',
    clipPause: '{label} 一時停止',
    clipFailed: '音声を生成できませんでした',
    clipMissing: '音声はまだありません',
    clipScoreTitle: '音声認識の一致度 — 基準 {n}%',
    clipPass: '認識OK',
    clipBelow: '認識が基準未満',
    clipMatch: '一致 {n}%',
    clipGenerating: '生成中…',
    clipNoScore: 'スコアなし',
    clipGenerate: '音声を生成',
    clipRegenerate: '再生成',
    clipHeard: '聞き取り結果',
    barHint: '{label} — ←→キーで各棒の値を確認できます',
    lineHint: '{label} — ←→キーで各地点の値を確認できます',
    chartItem: '項目',
    legendOf: '{label}の凡例',
    statUp: '増加',
    statDown: '減少',
    statFlat: '変化なし',
    diffChanged: '変更行',
    diffAdded: '追加行',
    diffRemoved: '削除行',
    diffAddedRow: '追加された行',
    diffRemovedRow: '削除された行',
    diffEmpty: 'なかった行',
    diffCompare: '{before}と{after}の比較',
    lineName: 'セリフ{n}',
    lineSpeaker: '{name} 話者',
    lineJa: '{name} 日本語',
    lineKo: '{name} 韓国語訳',
    lineKoPlaceholder: '韓国語訳',
    lineUp: '{name}を上へ',
    lineDown: '{name}を下へ',
    lineRemove: '{name}を削除',
    linePreview: '{name} ふりがな・発音プレビュー',
    lineReading: '読み方(ひらがな)',
    dropTitle: 'ここにファイルをドラッグ&ドロップ',
    dropButton: 'ファイルを選択',
    dropRelease: 'ドロップするとアップロードします',
    dropMaxSize: '{size}以下',
    dropMultiple: '複数可',
    dropBadType: '{name} — 対応していない形式です',
    dropTooBig: '{name} — {size}を超えています',
    dropOne: '一度にアップロードできるのは1つだけです',
    // ── 새 부품 C1 (이 줄 바로 아래에 이 묶음의 키만 더한다) ──
    composerLabel: '送るメッセージ',
    composerSend: '送信',
    composerSuggestions: '返答の例',
    composerVoiceMode: '音声モードを開始',
    composerStop: '返答を停止',
    speechResult: '話した文',
    speechScore: '発音スコア',
    speechMine: '自分の録音を聞く',
    speechEmpty: '認識された言葉なし',
    wordFirstScene: '初めて出会った場面: {scene}',
    wordListen: '{word}を聞く',
    wordShow: '{word}の意味を見る',
    stopwatchStart: 'スタート',
    stopwatchPause: '一時停止',
    stopwatchReset: 'リセット',
    // ── 새 부품 C2 (이 줄 바로 아래에 이 묶음의 키만 더한다) ──
    stickerBook: 'シール帳',
    stickerLocked: 'まだもらっていないシール',
    stickerNew: '新しいシール',
    stickerYear: '{year}年',
    stickerCount: '{total}枚中{n}枚',
    scheduleTitle: '今日の時間割',
    scheduleMorning: '朝の会',
    scheduleMorningHint: '復習',
    scheduleClass: '授業',
    scheduleClassHint: '新しい場面',
    scheduleAfter: '放課後',
    scheduleAfterHint: '単語帳',
    scheduleDone: '済み',
    scheduleTodo: 'まだ',
    scheduleAllDone: 'よくできました',
    scheduleProgress: '{total}つ中{n}つ',
    shareCertificate: '表彰状',
    shareDiploma: '卒業証書',
    shareStreak: '連続登校{n}日',
    shareSave: '画像を保存',
    shareShare: '画像を共有',
    shareBusy: '画像を作っています',
    shareSaved: '画像を保存しました',
    shareShared: '画像を共有しました',
    shareFailed: '画像を作れませんでした。もう一度お試しください。',
    radarLabel: '項目別の点数',
    radarAxis: '項目',
    restDay: '保健室でお休み',
    restDaySummary: '保健室でお休み{n}日',
    myAnswer: 'あなたの答え',
    // ── 새 부품 C3 (이 줄 바로 아래에 이 묶음의 키만 더한다) ──
    strokeTraceOf: '{char} のなぞり書き',
    strokeShowOrder: '書き順を見る',
    strokeRetry: '書き直す',
    strokeProgress: '{n}/{total}画',
    strokeHint: '丸の位置から、うすい線をなぞりましょう',
    strokeOk: 'よく書けました',
    strokeDirection: '向きが逆です。丸の位置から書いてみましょう',
    strokePosition: '位置がずれています。うすい線をなぞってみましょう',
    strokeShort: 'もう少し長く書いてみましょう',
    strokeDone: '書けました',
    pitchOf: 'アクセント: {pattern}',
    pitchHigh: '高',
    pitchLow: '低',
    kanaKeypad: 'かなキーボード',
    kanaScript: '文字の種類',
    kanaHiragana: 'ひらがな',
    kanaKatakana: 'カタカナ',
    kanaDakuten: '濁点 ゛',
    kanaHandakuten: '半濁点 ゜',
    kanaSmall: '小さい文字',
    kanaLong: '長音 ー',
    kanaBackspace: '1文字消す',
    matchPairs: '組み合わせ',
    matchWords: 'ことば',
    matchMeanings: '意味',
    matchHit: '正解: {word} — {meaning}',
    matchMiss: 'ちがいます。もう一度選んでみましょう',
    matchDone: 'ぜんぶそろいました',
    // ── 새 부품 C4 (이 줄 바로 아래에 이 묶음의 키만 더한다) ──
    sheetExpand: 'シートを広げる',
    sheetCollapse: 'シートを縮める',
    // ── 새 부품 C5 (이 줄 바로 아래에 이 묶음의 키만 더한다) ──
    pullRefresh: '更新',
    pullRefreshing: '更新中',
    loadMoreError: '続きを読み込めませんでした。もう一度お試しください。',
    loadMoreRetry: '再試行',
    loadMoreEnd: 'すべて表示しました',
    loadMoreLoaded: '{n}件を追加で読み込みました',
    resultSuccess: '完了しました',
    resultError: '画面を読み込めませんでした',
    resultErrorDescription: 'しばらくしてからもう一度お試しください。',
    resultNotFound: 'ページが見つかりません',
    resultNotFoundDescription: 'アドレスが変わったか、削除されたページです。',
    resultForbidden: 'このページは表示できません',
    resultForbiddenDescription: 'ログイン中のアカウントを確認してください。',
    resultEmptyDone: 'すべて完了しました',
    // ── 새 부품 C6 (이 줄 바로 아래에 이 묶음의 키만 더한다) ──
    indexBarLabel: '索引',
    // ── 새 부품 C7 (이 줄 바로 아래에 이 묶음의 키만 더한다) ──
    saveSaving: '保存中…',
    saveSaved: '保存しました',
    saveSavedAt: '保存しました（{time}）',
    saveDirty: '保存していない変更があります',
    saveBlocked: 'まだ保存できません。エラーのある項目を修正してください。',
    saveError: '保存できませんでした。もう一度お試しください。',
    saveRetry: '再試行',
    saveConflict: '別の場所で変更されました',
    saveReload: '再読み込み',
    saveBarLabel: '保存していない変更',
    editLockTitle: '{name}さんが編集中です',
    editLockBody: '読み取り専用で開きました。編集が終わったら再読み込みしてください。',
    reviewThread: 'コメント',
    reviewThreadOf: '{location}へのコメント',
    reviewSuggestion: '修正提案',
    reviewCurrent: '現在の文',
    reviewAccept: '採用する',
    reviewReject: '却下',
    reviewAccepted: '採用済み',
    reviewRejected: '却下済み',
    reviewResolve: '解決',
    reviewResolved: '解決済み',
    reviewReopen: '再開',
    reviewReply: '返信する',
    reviewReplyLabel: '返信',
    reviewReplyPlaceholder: '返信を入力してください',
    reviewSend: '送信',
    reviewAgent: 'エージェント · {name}',
    reviewExpand: '開く',
    reviewReplies: '返信{n}件',
    problemsTitle: 'チェック結果',
    problemsError: 'エラー',
    problemsWarning: '警告',
    problemsInfo: 'お知らせ',
    problemsCount: '{label} {n}',
    problemsAll: 'すべて',
    problemsFilter: '問題の種類',
    problemsNone: '問題はありません',
    problemsGo: '移動',
    problemsGoOf: '{label}へ移動',
    versionsLabel: 'バージョン一覧',
    versionNo: 'v{n}',
    versionCurrent: '現在のバージョン',
    versionPreview: 'プレビュー',
    versionCompare: '比較する',
    versionCompareClose: '比較を閉じる',
    versionRestore: 'このバージョンに戻す',
    versionRestoreTitle: 'v{n}に戻しますか？',
    versionRestoreConfirm: '戻す',
    checklistLabel: 'やること',
    checklistProgress: '{done}/{total}',
    checklistProgressOf: '{total}件中{done}件完了',
    checklistDone: '(完了)',
    checklistTodo: '(未完了)',
    checklistLink: '開く',
    // ── 새 부품 C8 (이 줄 바로 아래에 이 묶음의 키만 더한다) ──
    tableColumns: '表示する列を選択',
    tableColumnsTitle: '表示する列',
    tableCompact: '詰めて表示',
    tableLabel: '表',
    timelineLabel: 'タイムライン',
    fileListLabel: 'アップロードしたファイル',
    fileUploading: 'アップロード中 {percent}',
    fileDone: 'アップロード済み',
    fileFailed: 'アップロードできませんでした。もう一度お試しください。',
    fileRemoved: '削除済み',
    fileRetry: '再試行',
    fileRestore: '元に戻す',
    fileRemove: '{name}を削除',
    fileCancel: '{name}のアップロードを取り消す',
    fileProgress: '{name}のアップロード状況',
    tagGroupLabel: 'タグ',
    tagGroupMore: '+{n}',
    tagGroupMoreLabel: 'タグをあと{n}件表示',
    tagGroupRest: '残りのタグ {n}件',
    transferAvailable: '追加できる項目',
    transferChosen: '追加した項目',
    transferSearch: '{label}を検索',
    transferCount: '{n}件中{picked}件を選択中',
    transferAdd: '選択した項目を追加',
    transferRemove: '選択した項目を外す',
    transferAddAll: 'すべて追加',
    transferRemoveAll: 'すべて外す',
    transferEmpty: '項目がありません',
    // ── 새 부품 C9 (이 줄 바로 아래에 이 묶음의 키만 더한다) ──
    cascaderPanel: '{label}を選択',
    cascaderColumn: '{n}列目',
    cascaderResults: '検索結果',
    cascaderSeparator: ' / ',
    jsonCount: '{n}件',
    jsonMore: 'さらに{n}件を表示',
    jsonCopyPath: 'パスをコピー',
    jsonCopyValue: '値をコピー',
    funnelHint: '{label} — ↑↓キーで各ステップの値を確認できます',
    funnelStep: 'ステップ',
    funnelValue: '数',
    funnelFromPrev: '前のステップ比',
    funnelFromFirst: '最初のステップ比',
    cropArea: '切り抜き範囲',
    cropHint: 'ドラッグまたは矢印キーで移動し、+ キーと − キーで拡大・縮小します',
    cropZoom: '拡大',
    cropRotateLeft: '左に回転',
    cropRotateRight: '右に回転',
    cropReset: 'リセット',
    cropApply: '適用',
    cropFailed: '画像を切り抜けませんでした。もう一度お試しください',
    scheduleZoom: '表示単位',
    scheduleMonth: '月',
    scheduleWeek: '週',
    schedulePeriod: '{label}、{start}〜{end}',
    scheduleDays: '{n}日間',
    devicePhone: 'スマートフォンのプレビュー',
    deviceBrowser: 'ブラウザのプレビュー',
    // ── 새 부품 C10 (이 줄 바로 아래에 이 묶음의 키만 더한다) ──
    aiLabel: 'AI生成',
    aiLabelHelp: 'AIが作成した内容です。誤りが含まれる場合があります。',
    errorSummaryTitle: '{n}件の項目を確認してください',
    tocLabel: '目次',
    backToTop: 'ページの先頭へ',
    languageLabel: '表示言語',
    languageOf: '表示言語：{name}',
    wizardBack: '前へ',
    wizardNext: '次へ',
    wizardFinish: '完了',
    wizardProgress: '全{total}ステップ中{n}ステップ目、{label}',
    // ── 새 부품 C11 (이 줄 바로 아래에 이 묶음의 키만 더한다) ──
    codeCopy: 'コードをコピー',
    codeWrap: '折り返し',
    qrCode: 'QRコード',
    qrTooLong: 'QRコードを作成できませんでした。内容を短くしてください。',
    appBadges: 'アプリをダウンロード',
    appStoreAlt: 'App Storeからダウンロード',
    googlePlayAlt: 'Google Playで手に入れよう',
    videoPlay: '{title}の動画を再生',
    notificationsButton: '通知、未読{n}件',
    notificationsUnreadCount: '未読の通知{n}件',
    notificationUnread: '未読',
    notificationMarkRead: '{title}を既読にする',
    notificationMarkAllRead: 'すべて既読にする',
    notificationsEmpty: '新しい通知はありません',
    notificationsEmptyDescription: '通知が届くとここに表示されます',
    // ── 보강 G2 (이 줄 바로 아래에 이 묶음의 키만 더한다) ──
    dateYmdWeek: '{y}年{m}月{d}日({w})',
    moneySuffix: { KRW: 'ウォン', JPY: '円', USD: 'ドル' },
    // ── 보강 G3 (이 줄 바로 아래에 이 묶음의 키만 더한다) ──
    agreeHide: '閉じる',
    agreeHideOf: '{label}を閉じる',
    // ── 기본 단위(체크 상자 묶음 · 건너뛰기 · 날짜 글자) ──
    dateYmd: '{y}年{m}月{d}日',
    dateYmdTime: '{y}年{m}月{d}日 {time}',
    skipToContent: '本文へスキップ',
    pricingRecommended: 'おすすめ',
    pricingPerMonth: '月額',
    pricingWon: 'ウォン',
    pricingSaveYearly: '年払いにすると{n}%お得',
    pricingBilledYearly: '年{amount}ウォンを一括払い · {n}%お得',
    pricingFreeNote: 'カード登録なしですぐ始められます',
    pricingPlan: '{name}プラン',
    faqTitle: 'よくある質問',
    invalidState: 'エラー',
    radioTaisoTitle: 'なつやすみ ラジオ体操',
    photoFailed: '写真{n}枚を読み込めませんでした',
    treeExpand: '展開する',
    treeCollapse: '折りたたむ',
    accordionExpanded: '展開',
    accordionCollapsed: '折りたたみ',
    checkboxMixed: '一部選択',
    checkboxGroupMin: '{n}件以上選択してください',
    checkboxGroupMax: '最大{n}件まで選択できます',
    // ── 입력(여러 개 고르기 · 태그 · 범위 · 제자리 편집) ──
    multiSelectCount: '{n}件選択中',
    multiSelectMax: '最大{n}件まで選択できます',
    tagInputMax: '最大{n}件まで追加できます',
    tagInputPlaceholder: 'カンマかEnterで追加',
    rangeSliderMin: '{label}の最小値',
    rangeSliderMax: '{label}の最大値',
    rangeSliderValue: '{from}〜{to}',
    inlineEditEdit: '{label}を編集',
    inlineEditEmpty: '入力してください',
    inlineEditSaving: '保存中',
    inlineEditFailed: '保存できませんでした。もう一度お試しください。',
    // ── 시각 · 별점 · 달력 ──
    am: '午前',
    pm: '午後',
    meridiemColumn: '午前・午後',
    hourColumn: '時',
    minuteColumn: '分',
    time12: '{ampm}{h}:{mm}',
    timePlaceholder: '時刻を選択してください',
    timePickerOf: '{label} — 時刻の選択',
    ratingOf: '{label} — {max}点中{n}点',
    ratingStar: '{n}点',
    calendarMarked: '{date}、予定あり',
    // ── 누르기 · 겹침(복사 · 안내 · 크게 보기 · 로딩) ──
    copyLabel: 'コピー',
    copyDone: 'コピーしました',
    copyFailed: 'コピーできませんでした。もう一度お試しください',
    tourPrev: '前へ',
    tourNext: '次へ',
    tourSkip: 'スキップ',
    tourStep: '{n}/{total}',
    tourStepOf: '全{total}ステップ中{n}ステップ目',
    lightboxLabel: '画像の拡大表示',
    lightboxPrev: '前の画像',
    lightboxNext: '次の画像',
    lightboxCount: '{n} / {total}',
    lightboxPosition: '全{total}枚中{n}枚目',
    imageOpen: '{alt}を拡大表示',
    imageFailed: '{alt}(画像を読み込めませんでした)',
    // ── 보여 주기(항목 목록 · 접기 · 캐러셀 · 남은 시간) ──
    descEmpty: '—',
    descEmptyLabel: 'なし',
    truncateLess: '閉じる',
    carouselRole: 'カルーセル',
    carouselSlideRole: 'スライド',
    carouselSlide: '{n}/{total}',
    carouselPrev: '前のスライド',
    carouselNext: '次のスライド',
    carouselPause: '自動再生を停止',
    carouselPlay: '自動再生を開始',
    countdownPlaceholder: '--:--',
    countdownClock: '{m}:{s}',
    countdownClockHours: '{h}:{m}:{s}',
    countdownDays: '{d}日{h}時間',
    countdownHours: '{h}時間{m}分',
    countdownMinutes: '{m}分{s}秒',
    countdownSeconds: '{s}秒',
    // ── 백오피스 · 학습 · 사이트(순서 · 패널 · 서식 · 대화 · 약관 · 위 막대) ──
    sortHandle: '{label}の並べ替え',
    sortHint: 'Space で持ち上げ、上下の矢印キーで動かします。もう一度 Space で置き、Esc で取り消します。',
    sortPicked: '{label}、{from}番目。上下の矢印キーで動かしてください。',
    sortMoving: '{to}番目',
    sortDropped: '{from}番目から{to}番目に移動しました',
    sortCancelled: '移動を取り消しました。{from}番目のままです。',
    resizeHandle: 'パネルのサイズ調整',
    mdToolbar: '書式',
    mdBold: '太字',
    mdItalic: '斜体',
    mdHeading: '見出し',
    mdBullet: '箇条書き',
    mdNumbered: '番号付きリスト',
    mdLink: 'リンク',
    mdCode: 'コード',
    mdQuote: '引用',
    mdView: '編集とプレビュー',
    mdWrite: '編集',
    mdPreview: 'プレビュー',
    mdEmpty: 'プレビューする内容がありません',
    chatLog: '会話',
    chatJump: '新しいメッセージを見る',
    chatTyping: '{name}が入力中',
    chatMe: 'わたし',
    agreeAll: 'すべてに同意',
    agreeRequired: '(必須)',
    agreeOptional: '(任意)',
    agreeView: '表示',
    agreeViewOf: '{label}を表示',
    agreeGroup: '規約への同意',
    siteNav: 'メインメニュー',
    siteHome: '{brand} ホーム',
    swipeMoreOf: '{label}のその他の操作',
    // ── 정리 W1 보여 주기 · 알림 · 이동 (이 줄 바로 아래에 이 묶음의 키만 더한다) ──
    heatLevel0: '記録なし',
    heatLevel1: '少し',
    heatLevel2: 'ふつう',
    heatLevel3: 'たくさん',
    // ── Wave 3 v-inputs 입력 변형 (이 줄 바로 아래에 이 묶음의 키만 더한다) ──
    capsLockOn: 'Caps Lockがオンになっています',
    removeItemOf: '{label}を削除',
    itemRemovedOf: '削除しました: {label}',
    monthPlaceholder: '月を選択してください',
    weekPlaceholder: '週を選択してください',
    yearPlaceholder: '年を選択してください',
    yearName: '{y}年',
    monthName: '{m}月',
    yearSpan: '{a}〜{b}年',
    weekRange: '{start}〜{end}',
    prevYear: '前の年',
    nextYear: '次の年',
    prevYears: '前の{n}年',
    nextYears: '次の{n}年',
    // ── Wave 4 v-inputs 새 입력 부품 (이 줄 바로 아래에 이 묶음의 키만 더한다) ──
    treeSelectSummary: '{first} ほか{n}件',
    treeSelectSearch: '{label}を検索',
    treeSelectClear: '選択を解除',
    mentionCount: '{n}人',
    signatureCanvas: '{label} — 指またはペンで署名してください',
    signaturePlaceholder: 'ここに署名してください',
    signatureClear: 'リセット',
    signatureUndo: '1画戻す',
    signatureModeDraw: '手書き',
    signatureModeType: '名前を入力',
    signatureModeLabel: '署名の方法',
    signatureTypedLabel: '署名する名前',
    signatureDone: '署名しました',
    signatureCleared: '署名を消しました',
    photoAdd: '写真を追加',
    photoName: '写真 {n}',
    photoCover: '代表',
    photoMax: '写真は{max}枚までです',
    // ── Wave 3 v-data 그래프 범례 · 재생 속도 · 일정 기간 바꾸기 (이 줄 바로 아래에 이 묶음의 키만 더한다) ──
    chartTotal: '合計',
    clipRate: '再生速度',
    clipRateValue: '{n}倍',
    scheduleChangeHint: 'Spaceで持ち上げ、左右の矢印キーで移動します。Shiftと左右の矢印キーで終了日を変え、もう一度Spaceで置きます。Escで取り消します。',
    schedulePicked: '{label}。左右の矢印キーで移動してください。',
    scheduleChanged: '{label}の期間を変更しました: {start}〜{end}',
    scheduleCancelled: '期間の変更を取り消しました。',
    scheduleProgressOf: '{label}、進捗 {n}%',
    // ── Wave 4 v-data 두 축 열지도 · 점 그래프 · 가동 막대 (이 줄 바로 아래에 이 묶음의 키만 더한다) ──
    heatGridHint: '{label} — 矢印キーで各マスの値を確認できます',
    scatterHint: '{label} — ←→キーで各点の値を確認できます',
    chartSeries: '系列',
    uptimeHint: '{label} — ←→キーで日ごとの状態を確認できます',
    uptimeOk: '正常',
    uptimeDegraded: '性能低下',
    uptimeDown: '障害',
    uptimeNone: '記録なし',
    uptimeSummary: '{label}、直近{n}日 — 正常{ok}日、性能低下{degraded}日、障害{down}日',
    uptimeRate: '稼働率 {rate}',
    uptimeDate: '日付',
    uptimeStatus: '状態',
    // ── Wave 3 v-content 채팅 보냄 상태 · 답장 · 사업자 정보 (이 줄 바로 아래에 이 묶음의 키만 더한다) ──
    chatSending: '送信中',
    chatListening: '聞き取り中',
    chatSent: '送信済み',
    chatRead: '既読',
    chatFailed: '送信できませんでした',
    chatRetry: '再試行',
    chatReplyTo: '{name}への返信',
    chatOlderError: '以前のメッセージを読み込めませんでした。もう一度お試しください。',
    bizName: '商号',
    bizCeo: '代表者',
    bizNumber: '事業者登録番号',
    bizMailOrder: '通信販売業申告番号',
    bizAddress: '所在地',
    bizPhone: 'お問い合わせ',
    bizEmail: 'メール',
    bizHosting: 'ホスティング',
    bizVerify: '事業者情報の確認',
    bizLabel: '事業者情報',
    // ── Wave 4 v-content 가격 · 댓글 (이 줄 바로 아래에 이 묶음의 키만 더한다) ──
    priceSale: '販売価格',
    priceOriginal: '定価',
    priceDiscount: '{n}%オフ',
    priceFrom: '{price}〜',
    priceUnit: '{per}あたり{price}',
    commentList: 'コメント',
    commentLike: 'いいね',
    commentReply: '返信',
    commentMenu: 'コメントメニュー',
    commentReport: '通報',
    commentDelete: '削除',
    commentDeleted: '削除されたコメントです。',
    commentRepliesOf: '{name}さんのコメントへの返信',
    commentMoreReplies: '返信をあと{n}件表示',
    // ── Wave 4 v-board 칸반 · 일정 달력 (이 줄 바로 아래에 이 묶음의 키만 더한다) ──
    kanbanHandle: '{label}を移動',
    kanbanHint: 'Spaceで持ち上げ、左右の矢印キーで別の列へ、上下の矢印キーで順番を動かします。もう一度Spaceで置き、Escで取り消します。',
    kanbanPicked: '{label}、{column}の{n}番目。矢印キーで動かしてください。',
    kanbanMoving: '{column}の{n}番目',
    kanbanDropped: '{column}の{n}番目に移動しました',
    kanbanCancelled: '移動を取り消しました。{column}の{n}番目のままです。',
    kanbanCount: 'カード{n}件',
    kanbanCountLimit: 'カード{n}件、上限{max}件',
    kanbanOverLimit: 'カード{n}件、上限{max}件を超えています',
    kanbanColumnOf: '{title}、カード{n}件',
    kanbanEmpty: 'カードはありません',
    kanbanAdd: 'カードを追加',
    calendarView: '表示単位',
    calendarMonth: '月',
    calendarWeek: '週',
    calendarDay: '日',
    calendarPrevWeek: '前の週',
    calendarNextWeek: '次の週',
    calendarPrevDay: '前の日',
    calendarNextDay: '次の日',
    calendarAllDay: '終日',
    calendarMore: 'あと{n}件',
    calendarMoreShort: '+{n}',
    calendarMoreOf: '{date}の予定をあと{n}件表示',
    calendarDayOf: '{date}、予定{n}件',
    calendarEventTime: '{title}、{when}',
    calendarEventAllDay: '{title}、{date}、終日',
    calendarEventDays: '{title}、{start}〜{end}、終日',
    calendarTimeRange: '{date} {start}〜{end}',
    calendarSwipeHint: '上下にスワイプして{n}分ずつ移動します',
    calendarChangeHint: 'Spaceで持ち上げ、上下の矢印キーで時刻を、左右の矢印キーで日付を移動します。Shiftと上下の矢印キーで終了時刻を変え、もう一度Spaceで置きます。Escで取り消します。',
    calendarPicked: '{label}。矢印キーで移動してください。',
    calendarChanged: '{title}の予定を変更しました: {when}',
    calendarCancelled: '予定の変更を取り消しました。',
    calendarMoveDayEarlier: '1日前に移動',
    calendarMoveDayLater: '1日後に移動',
    calendarEndLater: '終了時刻を{n}分遅らせる',
    calendarEndEarlier: '終了時刻を{n}分早める',
    // ── Wave 4 v-grid 고치는 표 · 조건 만들기 (이 줄 바로 아래에 이 묶음의 키만 더한다) ──
    gridHint: 'Enter または F2 でセルを編集できます。Excel からコピーしたセルも貼り付けられます。',
    gridRowHeader: '行番号',
    gridCellLabel: '{row} · {column}',
    gridCellError: '{message} 入力した値: {text}',
    gridNotNumber: '数値を入力してください。',
    gridNotDate: '日付は 2026-11-27 の形式で入力してください。',
    gridNotOption: 'リストにある値を入力してください。',
    gridReadOnly: '編集できないセルです。',
    gridPasted: '{n}セルを貼り付けました。',
    gridPasteErrors: '{n}セルは値が正しくありません。印の付いたセルを修正してください。',
    gridPasteSkipped: '{n}セルは編集できないか表の外のため、スキップしました。',
    gridCopied: '{n}セルをコピーしました。',
    gridCleared: '{n}セルを空にしました。',
    qbCombinator: '条件の組み合わせ',
    qbAll: 'すべて満たす',
    qbAny: 'いずれかを満たす',
    qbField: '項目',
    qbOperator: '比較方法',
    qbValue: '値',
    qbAddRule: '条件を追加',
    qbAddGroup: '条件グループを追加',
    qbRuleOf: '{n}番目の条件',
    qbGroupOf: '{n}番目の条件グループ',
    qbRemoveRule: '{n}番目の条件を削除',
    qbRemoveGroup: '{n}番目の条件グループを削除',
    qbPreview: 'プレビュー',
    qbEmpty: '条件がありません。すべての項目が表示されます。',
    qbTrue: 'はい',
    qbFalse: 'いいえ',
    qbOps: {
      equals: '等しい',
      notEquals: '等しくない',
      contains: '含む',
      notContains: '含まない',
      startsWith: '次で始まる',
      gt: 'より大きい',
      gte: '以上',
      lt: '未満',
      lte: '以下',
      onOrAfter: '以降',
      onOrBefore: '以前',
      isEmpty: '空',
      isNotEmpty: '空ではない',
    },
    qbSay: {
      equals: '{f}が{v}{end}',
      notEquals: '{f}が{v}ではない{end}',
      contains: '{f}に{v}を含む{end}',
      notContains: '{f}に{v}を含まない{end}',
      startsWith: '{f}が{v}で始まる{end}',
      gt: '{f}が{v}より大きい{end}',
      gte: '{f}が{v}以上{end}',
      lt: '{f}が{v}未満{end}',
      lte: '{f}が{v}以下{end}',
      onOrAfter: '{f}が{v}以降{end}',
      onOrBefore: '{f}が{v}以前{end}',
      isEmpty: '{f}が空{end}',
      isNotEmpty: '{f}が空ではない{end}',
    },
    qbEnds: {
      noun: ['、かつ', '、または', ''],
      not: ['、かつ', '、または', ''],
      exist: ['、かつ', '、または', ''],
      none: ['、かつ', '、または', ''],
      do: ['、かつ', '、または', ''],
      neg: ['、かつ', '、または', ''],
    },
    qbGroupWrap: '（{inner}）',
    qbQuote: '「{v}」',
  },
};

/** 콘텐츠 상태 이름 (StatusBadge) — 상태마다 하나 */
export type StatusText = Record<ContentStatus, string>;

export const STATUS_TEXT: Record<UiLocale, StatusText> = {
  ko: {
    draft: '초안',
    review: '검수 중',
    published: '배포됨',
    failed: '실패',
    polishing: '편집 중',
    native_review: '원어민 검수',
    audio: '음성 제작',
    ready: '배포 대기',
    superseded: '이전 버전',
    discarded: '폐기',
    off: '비활성',
    inquiry_open: '답변 대기',
    inquiry_answered: '답변 완료',
    inquiry_closed: '종료',
    report_open: '접수',
    report_fixed: '수정 완료',
    report_wontfix: '반려',
    sub_active: '이용 중',
    sub_canceling: '해지 예약',
    sub_paused: '일시 정지',
    sub_failed: '결제 실패',
    sub_ended: '종료',
    refund_approved: '승인 완료',
    refund_processed: '환불 완료',
  },
  ja: {
    draft: '下書き',
    review: 'レビュー中',
    published: '配信済み',
    failed: '失敗',
    polishing: '編集中',
    native_review: 'ネイティブレビュー',
    audio: '音声制作',
    ready: '配信待ち',
    superseded: '旧バージョン',
    discarded: '破棄',
    off: '無効',
    inquiry_open: '回答待ち',
    inquiry_answered: '回答済み',
    inquiry_closed: '終了',
    report_open: '受付',
    report_fixed: '修正済み',
    report_wontfix: '却下',
    sub_active: '利用中',
    sub_canceling: '解約予約',
    sub_paused: '一時停止',
    sub_failed: '決済失敗',
    sub_ended: '終了',
    refund_approved: '承認済み',
    refund_processed: '返金済み',
  },
};

/**
 * 학습 부품(learning/*)의 기본 문구 — 읽어 주는 이름·버튼 글자. `{name}` 자리는 fill() 로 채운다.
 * 화면 다국어: 앱이 UiTextProvider 로 감싸면 그 언어로, 넘긴 문구가 이긴다
 */
export interface LearnText {
  progress: string;
  progressOf: string;
  progressOk: string;
  progressPartial: string;
  progressWrong: string;
  progressNeutral: string;
  correct: string;
  partial: string;
  wrong: string;
  /** SpeechResult — 본보기에 있는데 말하지 않은 낱말의 판정(읽어 주는 글) */
  missing: string;
  feedbackCorrect: string;
  feedbackPartial: string;
  feedbackWrong: string;
  retry: string;
  replay: string;
  gradeResult: string;
  answerLine: string;
  tileBank: string;
  tilePlaceholder: string;
  tileRemove: string;
  lineNow: string;
  slotDate: string;
  slotDone: string;
  slotOpen: string;
  slotLocked: string;
  choiceIndex: string;
  cardIndex: string;
  listenLine: string;
  listenSlow: string;
  /** AudioButton 천천히 버튼에 보이는 글자 */
  audioSlow: string;
  audioFailed: string;
  audioLoading: string;
  audioStop: string;
  micLabel: string;
  micHint: string;
  micListening: string;
  streakLabel: string;
  streakToday: string;
  streakUnit: string;
  streakDays: string;
  thisWeek: string;
  dayDone: string;
  dayMissed: string;
  dayPending: string;
  bubbleOf: string;
  reveal: string;
  hide: string;
  hanamaru: string;
  bond: string;
  ofMax: string;
  newPerson: string;
  lockedPerson: string;
  gradeOf: string;
  gradeSlider: string;
  levelUp: string;
  levelOf: string;
  levelReached: string;
  /** Flashcard */
  cardKnown: string;
  cardAgain: string;
  cardAgainHint: string;
  cardTapHint: string;
  cardFlip: string;
  /** CharacterCard 그림 위 표시 */
  newBadge: string;
  /** 도장 판 (StampRally · RadioTaisoCard · NameSeal) */
  rallyOf: string;
  rallyCollected: string;
  stampGot: string;
  stampNotYet: string;
  radioOf: string;
  radioAttend: string;
  radioTotal: string;
  sealOf: string;
  sealDefault: string;
}

export const LEARN_TEXT: Record<UiLocale, LearnText> = {
  ko: {
    progress: '문제 진행',
    progressOf: '{total}문제 중 {now}번째',
    progressOk: '맞힘 {n}',
    progressPartial: '부분 정답 {n}',
    progressWrong: '틀림 {n}',
    progressNeutral: '채점 안 함 {n}',
    correct: '정답',
    partial: '부분 정답',
    wrong: '오답',
    missing: '누락',
    feedbackCorrect: '정답이에요',
    feedbackPartial: '거의 맞았어요',
    feedbackWrong: '아쉬워요, 거의 다 왔어요',
    retry: '다시 풀기',
    replay: '다시 듣기',
    gradeResult: '채점 결과: {title}',
    answerLine: '답 줄',
    tileBank: '조각 보관함',
    tilePlaceholder: '타일을 눌러 문장을 만들어 보세요',
    tileRemove: '{label} — 답 줄에서 빼기',
    lineNow: '답 줄: {sentence}',
    slotDate: '{month} {day}일',
    slotDone: '끝냄',
    slotOpen: '오늘 열림',
    slotLocked: '잠김',
    choiceIndex: '선택지 {n}',
    cardIndex: '카드 {n}',
    listenLine: '대사 듣기',
    listenSlow: '천천히 듣기',
    audioSlow: '천천히',
    audioFailed: '{label} — 소리를 불러오지 못했어요, 다시 듣기',
    audioLoading: '{label} — 불러오는 중, 누르면 취소',
    audioStop: '{label} 멈춤',
    micLabel: '말하기',
    micHint: '누르고 말하기',
    micListening: '듣는 중 · 떼거나 다시 누르면 끝',
    streakLabel: '{n}일 연속 학습',
    streakToday: ', 오늘 목표 달성',
    streakUnit: '일',
    streakDays: '일 연속',
    thisWeek: '이번 주',
    dayDone: '학습함',
    dayMissed: '빠짐',
    dayPending: '아직',
    bubbleOf: '{name}의 대사',
    reveal: '글자로 보기',
    hide: '글자 숨기기',
    hanamaru: '하나마루',
    bond: '인연',
    ofMax: '{label} {n}/{max}',
    newPerson: '새 인물',
    lockedPerson: '잠긴 인물',
    gradeOf: '{label} 5단계 중 {grade}',
    gradeSlider: '{label} 성적',
    levelUp: '레벨 업!',
    levelOf: '{title} 레벨 {n}',
    levelReached: '레벨 {n} 달성. {subtitle}',
    cardKnown: '알아요',
    cardAgain: '다시 볼래요',
    cardAgainHint: '다시',
    cardTapHint: '눌러서 뜻 보기',
    cardFlip: '뒤집기',
    newBadge: 'NEW',
    rallyOf: '{title} 스탬프 랠리',
    rallyCollected: '모은 도장',
    stampGot: '모음',
    stampNotYet: '아직',
    radioOf: '{title} 출석 카드',
    radioAttend: '출석',
    radioTotal: '/ {total}일',
    sealOf: '{name} 도장',
    sealDefault: '이름 도장',
  },
  ja: {
    progress: '問題の進み具合',
    progressOf: '{total}問中{now}問目',
    progressOk: '正解 {n}',
    progressPartial: '部分正解 {n}',
    progressWrong: '不正解 {n}',
    progressNeutral: '採点なし {n}',
    correct: '正解',
    partial: '部分正解',
    wrong: '不正解',
    missing: '言い漏れ',
    feedbackCorrect: '正解です',
    feedbackPartial: 'あと少しです',
    feedbackWrong: '惜しい、もう少しです',
    retry: 'もう一度解く',
    replay: 'もう一度聞く',
    gradeResult: '採点結果: {title}',
    answerLine: '答えの列',
    tileBank: 'タイル置き場',
    tilePlaceholder: 'タイルを押して文を作りましょう',
    tileRemove: '{label} — 答えの列から外す',
    lineNow: '答えの列: {sentence}',
    slotDate: '{month}{day}日',
    slotDone: '終了',
    slotOpen: '今日',
    slotLocked: 'ロック中',
    choiceIndex: '選択肢 {n}',
    cardIndex: 'カード {n}',
    listenLine: 'セリフを聞く',
    listenSlow: 'ゆっくり聞く',
    audioSlow: 'ゆっくり',
    audioFailed: '{label} — 音声を読み込めませんでした。もう一度聞く',
    audioLoading: '{label} — 読み込み中。押すとキャンセル',
    audioStop: '{label} 停止',
    micLabel: '話す',
    micHint: '押して話す',
    micListening: '聞いています · 離すかもう一度押すと終了',
    streakLabel: '{n}日連続',
    streakToday: '、今日の目標達成',
    streakUnit: '日',
    streakDays: '日連続',
    thisWeek: '今週',
    dayDone: '学習済み',
    dayMissed: '休み',
    dayPending: 'まだ',
    bubbleOf: '{name}のセリフ',
    reveal: '文字で見る',
    hide: '文字を隠す',
    hanamaru: 'はなまる',
    bond: '絆',
    ofMax: '{label} {n}/{max}',
    newPerson: '新しい人物',
    lockedPerson: 'ロック中の人物',
    gradeOf: '{label} 5段階中 {grade}',
    gradeSlider: '{label} の成績',
    levelUp: 'レベルアップ！',
    levelOf: '{title} レベル {n}',
    levelReached: 'レベル {n} 達成。{subtitle}',
    cardKnown: '覚えた',
    cardAgain: 'もう一度',
    cardAgainHint: 'もう一度',
    cardTapHint: 'タップして意味を見る',
    cardFlip: '裏返す',
    newBadge: 'NEW',
    rallyOf: '{title} スタンプラリー',
    rallyCollected: '集めたスタンプ',
    stampGot: '獲得',
    stampNotYet: 'まだ',
    radioOf: '{title} 出席カード',
    radioAttend: '出席',
    radioTotal: '/ {total}日',
    sealOf: '{name}の印',
    sealDefault: '名前の印',
  },
};

/** 기본 도장(learning/Stamp · stamps/sets)의 읽어 주는 이름 — 도장 id 마다. 여기 없는 id 는 도장 정의의 label 을 읽는다 */
// type 이라 Record<string, string> 로 읽을 수 있다 (도장 정의는 id 를 문자열로 갖는다)
export type StampText = {
  maru: string;
  check: string;
  hanamaru: string;
  sankaku: string;
  levelUp: string;
  yokudekimashita: string;
  'taihen-yokudekimashita': string;
  ganbarimashita: string;
  mousukoshi: string;
  sumi: string;
  ken: string;
  hatsu: string;
  iwai: string;
  shu: string;
  kaikin: string;
  goukaku: string;
  taiso: string;
  shusseki: string;
  'season-sakura': string;
  'season-hanabi': string;
  'season-momiji': string;
  'season-yuki': string;
  'place-fuji': string;
  'place-torii': string;
  nijuumaru: string;
  hoshi: string;
  oohanamaru: string;
  kurukuru: string;
  namisen: string;
  yajirushi: string;
  kagikakko: string;
};

export const STAMP_TEXT: Record<UiLocale, StampText> = {
  ko: {
    maru: '정답',
    check: '오답',
    hanamaru: '하나마루',
    sankaku: '부분 정답',
    levelUp: '레벨 업!',
    yokudekimashita: 'よくできました · 잘했어요',
    'taihen-yokudekimashita': 'たいへんよくできました · 아주 잘했어요',
    ganbarimashita: 'がんばりました · 애썼어요',
    mousukoshi: 'もうすこし · 조금만 더',
    sumi: '済 · 완료',
    ken: '検 · 검사필',
    hatsu: '初 · 처음',
    iwai: '祝 · 축하',
    shu: '秀 · 아주 잘함',
    kaikin: '皆勤 · 개근',
    goukaku: '合格 · 합격',
    taiso: 'ラジオ体操 · 출석 해님',
    shusseki: '出 · 출석',
    'season-sakura': '봄 · 벚꽃',
    'season-hanabi': '여름 · 불꽃놀이',
    'season-momiji': '가을 · 단풍',
    'season-yuki': '겨울 · 눈 결정',
    'place-fuji': '富士山 · 후지산',
    'place-torii': '鳥居 · 신사 도리이',
    nijuumaru: '◎ 아주 잘함',
    hoshi: '☆ 별',
    oohanamaru: '💮 만점',
    kurukuru: '잘한 줄 표시',
    namisen: '물결 밑줄',
    yajirushi: '화살표 · 다시 보기',
    kagikakko: '「」 강조',
  },
  ja: {
    maru: '正解',
    check: '不正解',
    hanamaru: 'はなまる',
    sankaku: '部分正解',
    levelUp: 'レベルアップ！',
    yokudekimashita: 'よくできました',
    'taihen-yokudekimashita': 'たいへんよくできました',
    ganbarimashita: 'がんばりました',
    mousukoshi: 'もうすこし',
    sumi: '済',
    ken: '検',
    hatsu: '初',
    iwai: '祝',
    shu: '秀',
    kaikin: '皆勤',
    goukaku: '合格',
    taiso: 'ラジオ体操 · 出席',
    shusseki: '出 · 出席',
    'season-sakura': '春 · 桜',
    'season-hanabi': '夏 · 花火',
    'season-momiji': '秋 · 紅葉',
    'season-yuki': '冬 · 雪の結晶',
    'place-fuji': '富士山',
    'place-torii': '鳥居',
    nijuumaru: '◎ たいへんよい',
    hoshi: '☆ 星',
    oohanamaru: '💮 満点',
    kurukuru: 'よくできた行の印',
    namisen: '波線',
    yajirushi: '矢印 · 見直し',
    kagikakko: '「」 強調',
  },
};

/** 한 언어의 기본 문구 전부. 새 언어는 defineUiMessages 로 만들면 빠진 키를 TypeScript 가 알려 준다 */
export interface UiMessages {
  ui: UiText;
  learn: LearnText;
  status: StatusText;
  stamps: StampText;
}

/** 일부만 바꿀 때 — 넘긴 키만 내장 사전 위에 덮는다 */
export interface UiMessageOverrides {
  ui?: Partial<UiText>;
  learn?: Partial<LearnText>;
  status?: Partial<StatusText>;
  stamps?: Partial<StampText>;
}

export const UI_MESSAGES: Record<UiLocale, UiMessages> = {
  ko: { ui: UI_TEXT.ko, learn: LEARN_TEXT.ko, status: STATUS_TEXT.ko, stamps: STAMP_TEXT.ko },
  ja: { ui: UI_TEXT.ja, learn: LEARN_TEXT.ja, status: STATUS_TEXT.ja, stamps: STAMP_TEXT.ja },
};

/** 새 언어 사전을 만들 때 감싼다 — 하는 일은 없고, 키가 하나라도 빠지면 타입 오류가 난다 */
export const defineUiMessages = (m: UiMessages): UiMessages => m;

/** 언어 태그(BCP-47)의 기본 언어로 내장 사전을 고른다: 'ja-JP' → ja. 내장에 없으면 fallback */
export function builtinLocale(locale: string, fallback: UiLocale = 'ko'): UiLocale {
  const base = locale.trim().toLowerCase().split(/[-_]/)[0];
  return base === 'ko' || base === 'ja' ? base : fallback;
}

// undefined 로 넘긴 키는 덮지 않는다 — { ok: undefined } 가 기본 글자를 지우지 않게
function merge<T extends object>(base: T, over: Partial<T> | undefined): T {
  if (!over) return base;
  const out = { ...base };
  for (const k of Object.keys(over) as (keyof T)[]) if (over[k] !== undefined) out[k] = over[k] as T[keyof T];
  return out;
}

/** 화면 언어의 기본 문구 — 내장 사전(없으면 fallback) 위에 messages 를 덮는다. 문맥 없이 부르므로 서버 부품에서도 쓴다 */
export function resolveUiText(locale: string, messages?: UiMessageOverrides, fallback: UiLocale = 'ko'): UiMessages {
  const base = UI_MESSAGES[builtinLocale(locale, fallback)];
  if (!messages) return base;
  return { ui: merge(base.ui, messages.ui), learn: merge(base.learn, messages.learn), status: merge(base.status, messages.status), stamps: merge(base.stamps, messages.stamps) };
}

/** `{name}` 자리 채우기 — 문장을 이어 붙이지 않고 한 문장째 사전에 둔다 */
// 넘긴 값의 자기 키만 본다(Object.hasOwn) — {constructor} 같은 자리가 물려받은 함수로 채워지지 않게
export const fill = (s: string, vars: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (m, k: string) => (Object.hasOwn(vars, k) ? String(vars[k]) : m));
