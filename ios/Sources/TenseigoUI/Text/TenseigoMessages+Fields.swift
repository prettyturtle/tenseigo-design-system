// web/ui/scripts/ios-ui-text.ts 가 web/ui/src/lib/uiText.ts 에서 만든 파일입니다. 손으로 고치지 말고 문구는 uiText.ts 에서 고친 뒤 스크립트를 다시 돌리세요.

extension TenseigoMessages {
  /// ui 묶음(uiText.ts 의 UiText)
  public final class UI: Sendable, Equatable, Decodable {
    public let cancel: String
    public let ok: String
    public let delete: String
    public let save: String
    public let `continue`: String
    public let close: String
    public let closeSheet: String
    public let dismiss: String
    public let notifications: String
    public let prevPage: String
    public let nextPage: String
    public let pageNav: String
    public let noMatch: String
    public let noRows: String
    public let loading: String
    public let loadingDone: String
    public let select: String
    public let darkMode: String
    public let showPassword: String
    public let hidePassword: String
    public let keyboardDone: String
    public let keyboardNext: String
    public let menu: String
    public let openMenu: String
    public let palette: String
    public let palettePlaceholder: String
    public let paletteEmpty: String
    public let paletteResults: String
    public let paletteMove: String
    public let paletteRun: String
    public let paletteCount: String
    public let weekdays: [String]
    public let dateFull: String
    public let yearMonth: String
    public let monthDay: String
    public let monthDayWeek: String
    public let monthDayTime: String
    public let weekdayName: String
    public let today: String
    public let todayMark: String
    public let yesterday: String
    public let justNow: String
    public let minutesAgo: String
    public let hoursAgo: String
    public let daysAgo: String
    public let prevMonth: String
    public let nextMonth: String
    public let datePlaceholder: String
    public let calendarOf: String
    public let rangeLabel: String
    public let rangePlaceholder: String
    public let rangeNone: String
    public let rangeOpen: String
    public let rangePresets: String
    public let rangeLast7: String
    public let rangeLast30: String
    public let rangeThisMonth: String
    public let rangeFrom: String
    public let helpOf: String
    public let clearField: String
    public let micInput: String
    public let micStop: String
    public let otpDigit: String
    public let decrease: String
    public let increase: String
    public let listOpen: String
    public let listClose: String
    public let newWindow: String
    public let back: String
    public let pageN: String
    public let breadcrumb: String
    public let breadcrumbExpand: String
    public let tabBar: String
    public let tabNew: String
    public let tabNewCount: String
    public let steps: String
    public let stepBack: String
    public let stepHelp: String
    public let stepDone: String
    public let stepCurrent: String
    public let removeTag: String
    public let people: String
    public let peopleOf: String
    public let heatLabel: String
    public let heatUnit: String
    public let heatLess: String
    public let heatMore: String
    public let heatStudied: String
    public let heatSummary: String
    public let notYet: String
    public let noRecord: String
    public let count: String
    public let rangeOf: String
    public let selectPage: String
    public let selectRow: String
    public let pageNavOf: String
    public let bulkLabel: String
    public let bulkCount: String
    public let bulkClear: String
    public let filterLabel: String
    public let search: String
    public let auditLabel: String
    public let auditCreate: String
    public let auditEdit: String
    public let auditReview: String
    public let auditPublish: String
    public let auditAudio: String
    public let auditFail: String
    public let auto: String
    public let more: String
    public let clipSeek: String
    public let clipPlay: String
    public let clipPause: String
    public let clipFailed: String
    public let clipMissing: String
    public let clipScoreTitle: String
    public let clipPass: String
    public let clipBelow: String
    public let clipMatch: String
    public let clipGenerating: String
    public let clipNoScore: String
    public let clipGenerate: String
    public let clipRegenerate: String
    public let clipHeard: String
    public let barHint: String
    public let lineHint: String
    public let chartItem: String
    public let legendOf: String
    public let statUp: String
    public let statDown: String
    public let statFlat: String
    public let diffChanged: String
    public let diffAdded: String
    public let diffRemoved: String
    public let diffAddedRow: String
    public let diffRemovedRow: String
    public let diffEmpty: String
    public let diffCompare: String
    public let lineName: String
    public let lineSpeaker: String
    public let lineJa: String
    public let lineKo: String
    public let lineKoPlaceholder: String
    public let lineUp: String
    public let lineDown: String
    public let lineRemove: String
    public let linePreview: String
    public let lineReading: String
    public let dropTitle: String
    public let dropButton: String
    public let dropRelease: String
    public let dropMaxSize: String
    public let dropMultiple: String
    public let dropBadType: String
    public let dropTooBig: String
    public let dropOne: String
    public let composerLabel: String
    public let composerSend: String
    public let composerSuggestions: String
    public let composerVoiceMode: String
    public let composerStop: String
    public let speechResult: String
    public let speechScore: String
    public let speechMine: String
    public let speechEmpty: String
    public let wordFirstScene: String
    public let wordListen: String
    public let wordShow: String
    public let stopwatchStart: String
    public let stopwatchPause: String
    public let stopwatchReset: String
    public let stickerBook: String
    public let stickerLocked: String
    public let stickerNew: String
    public let stickerYear: String
    public let stickerCount: String
    public let scheduleTitle: String
    public let scheduleMorning: String
    public let scheduleMorningHint: String
    public let scheduleClass: String
    public let scheduleClassHint: String
    public let scheduleAfter: String
    public let scheduleAfterHint: String
    public let scheduleDone: String
    public let scheduleTodo: String
    public let scheduleAllDone: String
    public let scheduleProgress: String
    public let shareCertificate: String
    public let shareDiploma: String
    public let shareStreak: String
    public let shareSave: String
    public let shareShare: String
    public let shareBusy: String
    public let shareSaved: String
    public let shareShared: String
    public let shareFailed: String
    public let radarLabel: String
    public let radarAxis: String
    public let restDay: String
    public let restDaySummary: String
    public let myAnswer: String
    public let strokeTraceOf: String
    public let strokeShowOrder: String
    public let strokeRetry: String
    public let strokeProgress: String
    public let strokeHint: String
    public let strokeOk: String
    public let strokeDirection: String
    public let strokePosition: String
    public let strokeShort: String
    public let strokeDone: String
    public let pitchOf: String
    public let pitchHigh: String
    public let pitchLow: String
    public let kanaKeypad: String
    public let kanaScript: String
    public let kanaHiragana: String
    public let kanaKatakana: String
    public let kanaDakuten: String
    public let kanaHandakuten: String
    public let kanaSmall: String
    public let kanaLong: String
    public let kanaBackspace: String
    public let matchPairs: String
    public let matchWords: String
    public let matchMeanings: String
    public let matchHit: String
    public let matchMiss: String
    public let matchDone: String
    public let sheetExpand: String
    public let sheetCollapse: String
    public let pullRefresh: String
    public let pullRefreshing: String
    public let loadMoreError: String
    public let loadMoreRetry: String
    public let loadMoreEnd: String
    public let loadMoreLoaded: String
    public let resultSuccess: String
    public let resultError: String
    public let resultErrorDescription: String
    public let resultNotFound: String
    public let resultNotFoundDescription: String
    public let resultForbidden: String
    public let resultForbiddenDescription: String
    public let resultEmptyDone: String
    public let indexBarLabel: String
    public let saveSaving: String
    public let saveSaved: String
    public let saveSavedAt: String
    public let saveDirty: String
    public let saveBlocked: String
    public let saveError: String
    public let saveRetry: String
    public let saveConflict: String
    public let saveReload: String
    public let saveBarLabel: String
    public let editLockTitle: String
    public let editLockBody: String
    public let reviewThread: String
    public let reviewThreadOf: String
    public let reviewSuggestion: String
    public let reviewCurrent: String
    public let reviewAccept: String
    public let reviewReject: String
    public let reviewAccepted: String
    public let reviewRejected: String
    public let reviewResolve: String
    public let reviewResolved: String
    public let reviewReopen: String
    public let reviewReply: String
    public let reviewReplyLabel: String
    public let reviewReplyPlaceholder: String
    public let reviewSend: String
    public let reviewAgent: String
    public let reviewExpand: String
    public let reviewReplies: String
    public let problemsTitle: String
    public let problemsError: String
    public let problemsWarning: String
    public let problemsInfo: String
    public let problemsCount: String
    public let problemsAll: String
    public let problemsFilter: String
    public let problemsNone: String
    public let problemsGo: String
    public let problemsGoOf: String
    public let versionsLabel: String
    public let versionNo: String
    public let versionCurrent: String
    public let versionPreview: String
    public let versionCompare: String
    public let versionCompareClose: String
    public let versionRestore: String
    public let versionRestoreTitle: String
    public let versionRestoreConfirm: String
    public let checklistLabel: String
    public let checklistProgress: String
    public let checklistProgressOf: String
    public let checklistDone: String
    public let checklistTodo: String
    public let checklistLink: String
    public let tableColumns: String
    public let tableColumnsTitle: String
    public let tableCompact: String
    public let tableLabel: String
    public let timelineLabel: String
    public let fileListLabel: String
    public let fileUploading: String
    public let fileDone: String
    public let fileFailed: String
    public let fileRemoved: String
    public let fileRetry: String
    public let fileRestore: String
    public let fileRemove: String
    public let fileCancel: String
    public let fileProgress: String
    public let tagGroupLabel: String
    public let tagGroupMore: String
    public let tagGroupMoreLabel: String
    public let tagGroupRest: String
    public let transferAvailable: String
    public let transferChosen: String
    public let transferSearch: String
    public let transferCount: String
    public let transferAdd: String
    public let transferRemove: String
    public let transferAddAll: String
    public let transferRemoveAll: String
    public let transferEmpty: String
    public let cascaderPanel: String
    public let cascaderColumn: String
    public let cascaderResults: String
    public let cascaderSeparator: String
    public let jsonCount: String
    public let jsonMore: String
    public let jsonCopyPath: String
    public let jsonCopyValue: String
    public let funnelHint: String
    public let funnelStep: String
    public let funnelValue: String
    public let funnelFromPrev: String
    public let funnelFromFirst: String
    public let cropArea: String
    public let cropHint: String
    public let cropZoom: String
    public let cropRotateLeft: String
    public let cropRotateRight: String
    public let cropReset: String
    public let cropApply: String
    public let cropFailed: String
    public let scheduleZoom: String
    public let scheduleMonth: String
    public let scheduleWeek: String
    public let schedulePeriod: String
    public let scheduleDays: String
    public let devicePhone: String
    public let deviceBrowser: String
    public let aiLabel: String
    public let aiLabelHelp: String
    public let errorSummaryTitle: String
    public let tocLabel: String
    public let backToTop: String
    public let languageLabel: String
    public let languageOf: String
    public let wizardBack: String
    public let wizardNext: String
    public let wizardFinish: String
    public let wizardProgress: String
    public let codeCopy: String
    public let codeWrap: String
    public let qrCode: String
    public let qrTooLong: String
    public let appBadges: String
    public let appStoreAlt: String
    public let googlePlayAlt: String
    public let videoPlay: String
    public let notificationsButton: String
    public let notificationsUnreadCount: String
    public let notificationUnread: String
    public let notificationMarkRead: String
    public let notificationMarkAllRead: String
    public let notificationsEmpty: String
    public let notificationsEmptyDescription: String
    public let dateYmdWeek: String
    public let moneySuffix: [String: String]
    public let agreeHide: String
    public let agreeHideOf: String
    public let dateYmd: String
    public let dateYmdTime: String
    public let skipToContent: String
    public let pricingRecommended: String
    public let pricingPerMonth: String
    public let pricingWon: String
    public let pricingSaveYearly: String
    public let pricingBilledYearly: String
    public let pricingFreeNote: String
    public let pricingPlan: String
    public let faqTitle: String
    public let invalidState: String
    public let radioTaisoTitle: String
    public let photoFailed: String
    public let treeExpand: String
    public let treeCollapse: String
    public let accordionExpanded: String
    public let accordionCollapsed: String
    public let checkboxMixed: String
    public let checkboxGroupMin: String
    public let checkboxGroupMax: String
    public let multiSelectCount: String
    public let multiSelectMax: String
    public let tagInputMax: String
    public let tagInputPlaceholder: String
    public let rangeSliderMin: String
    public let rangeSliderMax: String
    public let rangeSliderValue: String
    public let inlineEditEdit: String
    public let inlineEditEmpty: String
    public let inlineEditSaving: String
    public let inlineEditFailed: String
    public let am: String
    public let pm: String
    public let meridiemColumn: String
    public let hourColumn: String
    public let minuteColumn: String
    public let time12: String
    public let timePlaceholder: String
    public let timePickerOf: String
    public let ratingOf: String
    public let ratingStar: String
    public let calendarMarked: String
    public let copyLabel: String
    public let copyDone: String
    public let copyFailed: String
    public let tourPrev: String
    public let tourNext: String
    public let tourSkip: String
    public let tourStep: String
    public let tourStepOf: String
    public let lightboxLabel: String
    public let lightboxPrev: String
    public let lightboxNext: String
    public let lightboxCount: String
    public let lightboxPosition: String
    public let imageOpen: String
    public let imageFailed: String
    public let descEmpty: String
    public let descEmptyLabel: String
    public let truncateLess: String
    public let carouselRole: String
    public let carouselSlideRole: String
    public let carouselSlide: String
    public let carouselPrev: String
    public let carouselNext: String
    public let carouselPause: String
    public let carouselPlay: String
    public let countdownPlaceholder: String
    public let countdownClock: String
    public let countdownClockHours: String
    public let countdownDays: String
    public let countdownHours: String
    public let countdownMinutes: String
    public let countdownSeconds: String
    public let sortHandle: String
    public let sortHint: String
    public let sortPicked: String
    public let sortMoving: String
    public let sortDropped: String
    public let sortCancelled: String
    public let resizeHandle: String
    public let mdToolbar: String
    public let mdBold: String
    public let mdItalic: String
    public let mdHeading: String
    public let mdBullet: String
    public let mdNumbered: String
    public let mdLink: String
    public let mdCode: String
    public let mdQuote: String
    public let mdView: String
    public let mdWrite: String
    public let mdPreview: String
    public let mdEmpty: String
    public let chatLog: String
    public let chatJump: String
    public let chatTyping: String
    public let chatMe: String
    public let agreeAll: String
    public let agreeRequired: String
    public let agreeOptional: String
    public let agreeView: String
    public let agreeViewOf: String
    public let agreeGroup: String
    public let siteNav: String
    public let siteHome: String
    public let swipeMoreOf: String
    public let heatLevel0: String
    public let heatLevel1: String
    public let heatLevel2: String
    public let heatLevel3: String
    public let capsLockOn: String
    public let removeItemOf: String
    public let itemRemovedOf: String
    public let monthPlaceholder: String
    public let weekPlaceholder: String
    public let yearPlaceholder: String
    public let yearName: String
    public let monthName: String
    public let yearSpan: String
    public let weekRange: String
    public let prevYear: String
    public let nextYear: String
    public let prevYears: String
    public let nextYears: String
    public let treeSelectSummary: String
    public let treeSelectSearch: String
    public let treeSelectClear: String
    public let mentionCount: String
    public let signatureCanvas: String
    public let signaturePlaceholder: String
    public let signatureClear: String
    public let signatureUndo: String
    public let signatureModeDraw: String
    public let signatureModeType: String
    public let signatureModeLabel: String
    public let signatureTypedLabel: String
    public let signatureDone: String
    public let signatureCleared: String
    public let photoAdd: String
    public let photoName: String
    public let photoCover: String
    public let photoMax: String
    public let chartTotal: String
    public let clipRate: String
    public let clipRateValue: String
    public let scheduleChangeHint: String
    public let schedulePicked: String
    public let scheduleChanged: String
    public let scheduleCancelled: String
    public let scheduleProgressOf: String
    public let heatGridHint: String
    public let scatterHint: String
    public let chartSeries: String
    public let uptimeHint: String
    public let uptimeOk: String
    public let uptimeDegraded: String
    public let uptimeDown: String
    public let uptimeNone: String
    public let uptimeSummary: String
    public let uptimeRate: String
    public let uptimeDate: String
    public let uptimeStatus: String
    public let chatSending: String
    public let chatListening: String
    public let chatSent: String
    public let chatRead: String
    public let chatFailed: String
    public let chatRetry: String
    public let chatReplyTo: String
    public let chatOlderError: String
    public let bizName: String
    public let bizCeo: String
    public let bizNumber: String
    public let bizMailOrder: String
    public let bizAddress: String
    public let bizPhone: String
    public let bizEmail: String
    public let bizHosting: String
    public let bizVerify: String
    public let bizLabel: String
    public let priceSale: String
    public let priceOriginal: String
    public let priceDiscount: String
    public let priceFrom: String
    public let priceUnit: String
    public let commentList: String
    public let commentLike: String
    public let commentReply: String
    public let commentMenu: String
    public let commentReport: String
    public let commentDelete: String
    public let commentDeleted: String
    public let commentRepliesOf: String
    public let commentMoreReplies: String
    public let kanbanHandle: String
    public let kanbanHint: String
    public let kanbanPicked: String
    public let kanbanMoving: String
    public let kanbanDropped: String
    public let kanbanCancelled: String
    public let kanbanCount: String
    public let kanbanCountLimit: String
    public let kanbanOverLimit: String
    public let kanbanColumnOf: String
    public let kanbanEmpty: String
    public let kanbanAdd: String
    public let calendarView: String
    public let calendarMonth: String
    public let calendarWeek: String
    public let calendarDay: String
    public let calendarPrevWeek: String
    public let calendarNextWeek: String
    public let calendarPrevDay: String
    public let calendarNextDay: String
    public let calendarAllDay: String
    public let calendarMore: String
    public let calendarMoreShort: String
    public let calendarMoreOf: String
    public let calendarDayOf: String
    public let calendarEventTime: String
    public let calendarEventAllDay: String
    public let calendarEventDays: String
    public let calendarTimeRange: String
    public let calendarSwipeHint: String
    public let calendarChangeHint: String
    public let calendarPicked: String
    public let calendarChanged: String
    public let calendarCancelled: String
    public let calendarMoveDayEarlier: String
    public let calendarMoveDayLater: String
    public let calendarEndLater: String
    public let calendarEndEarlier: String
    public let gridHint: String
    public let gridRowHeader: String
    public let gridCellLabel: String
    public let gridCellError: String
    public let gridNotNumber: String
    public let gridNotDate: String
    public let gridNotOption: String
    public let gridReadOnly: String
    public let gridPasted: String
    public let gridPasteErrors: String
    public let gridPasteSkipped: String
    public let gridCopied: String
    public let gridCleared: String
    public let qbCombinator: String
    public let qbAll: String
    public let qbAny: String
    public let qbField: String
    public let qbOperator: String
    public let qbValue: String
    public let qbAddRule: String
    public let qbAddGroup: String
    public let qbRuleOf: String
    public let qbGroupOf: String
    public let qbRemoveRule: String
    public let qbRemoveGroup: String
    public let qbPreview: String
    public let qbEmpty: String
    public let qbTrue: String
    public let qbFalse: String
    public let qbOps: [String: String]
    public let qbSay: [String: String]
    public let qbEnds: [String: [String]]
    public let qbGroupWrap: String
    public let qbQuote: String

    public required init(from decoder: any Decoder) throws {
      let c = try decoder.container(keyedBy: TextKey.self)
      cancel = c.read(String.self, "cancel", or: "")
      ok = c.read(String.self, "ok", or: "")
      delete = c.read(String.self, "delete", or: "")
      save = c.read(String.self, "save", or: "")
      `continue` = c.read(String.self, "continue", or: "")
      close = c.read(String.self, "close", or: "")
      closeSheet = c.read(String.self, "closeSheet", or: "")
      dismiss = c.read(String.self, "dismiss", or: "")
      notifications = c.read(String.self, "notifications", or: "")
      prevPage = c.read(String.self, "prevPage", or: "")
      nextPage = c.read(String.self, "nextPage", or: "")
      pageNav = c.read(String.self, "pageNav", or: "")
      noMatch = c.read(String.self, "noMatch", or: "")
      noRows = c.read(String.self, "noRows", or: "")
      loading = c.read(String.self, "loading", or: "")
      loadingDone = c.read(String.self, "loadingDone", or: "")
      select = c.read(String.self, "select", or: "")
      darkMode = c.read(String.self, "darkMode", or: "")
      showPassword = c.read(String.self, "showPassword", or: "")
      hidePassword = c.read(String.self, "hidePassword", or: "")
      keyboardDone = c.read(String.self, "keyboardDone", or: "")
      keyboardNext = c.read(String.self, "keyboardNext", or: "")
      menu = c.read(String.self, "menu", or: "")
      openMenu = c.read(String.self, "openMenu", or: "")
      palette = c.read(String.self, "palette", or: "")
      palettePlaceholder = c.read(String.self, "palettePlaceholder", or: "")
      paletteEmpty = c.read(String.self, "paletteEmpty", or: "")
      paletteResults = c.read(String.self, "paletteResults", or: "")
      paletteMove = c.read(String.self, "paletteMove", or: "")
      paletteRun = c.read(String.self, "paletteRun", or: "")
      paletteCount = c.read(String.self, "paletteCount", or: "")
      weekdays = c.read([String].self, "weekdays", or: [])
      dateFull = c.read(String.self, "dateFull", or: "")
      yearMonth = c.read(String.self, "yearMonth", or: "")
      monthDay = c.read(String.self, "monthDay", or: "")
      monthDayWeek = c.read(String.self, "monthDayWeek", or: "")
      monthDayTime = c.read(String.self, "monthDayTime", or: "")
      weekdayName = c.read(String.self, "weekdayName", or: "")
      today = c.read(String.self, "today", or: "")
      todayMark = c.read(String.self, "todayMark", or: "")
      yesterday = c.read(String.self, "yesterday", or: "")
      justNow = c.read(String.self, "justNow", or: "")
      minutesAgo = c.read(String.self, "minutesAgo", or: "")
      hoursAgo = c.read(String.self, "hoursAgo", or: "")
      daysAgo = c.read(String.self, "daysAgo", or: "")
      prevMonth = c.read(String.self, "prevMonth", or: "")
      nextMonth = c.read(String.self, "nextMonth", or: "")
      datePlaceholder = c.read(String.self, "datePlaceholder", or: "")
      calendarOf = c.read(String.self, "calendarOf", or: "")
      rangeLabel = c.read(String.self, "rangeLabel", or: "")
      rangePlaceholder = c.read(String.self, "rangePlaceholder", or: "")
      rangeNone = c.read(String.self, "rangeNone", or: "")
      rangeOpen = c.read(String.self, "rangeOpen", or: "")
      rangePresets = c.read(String.self, "rangePresets", or: "")
      rangeLast7 = c.read(String.self, "rangeLast7", or: "")
      rangeLast30 = c.read(String.self, "rangeLast30", or: "")
      rangeThisMonth = c.read(String.self, "rangeThisMonth", or: "")
      rangeFrom = c.read(String.self, "rangeFrom", or: "")
      helpOf = c.read(String.self, "helpOf", or: "")
      clearField = c.read(String.self, "clearField", or: "")
      micInput = c.read(String.self, "micInput", or: "")
      micStop = c.read(String.self, "micStop", or: "")
      otpDigit = c.read(String.self, "otpDigit", or: "")
      decrease = c.read(String.self, "decrease", or: "")
      increase = c.read(String.self, "increase", or: "")
      listOpen = c.read(String.self, "listOpen", or: "")
      listClose = c.read(String.self, "listClose", or: "")
      newWindow = c.read(String.self, "newWindow", or: "")
      back = c.read(String.self, "back", or: "")
      pageN = c.read(String.self, "pageN", or: "")
      breadcrumb = c.read(String.self, "breadcrumb", or: "")
      breadcrumbExpand = c.read(String.self, "breadcrumbExpand", or: "")
      tabBar = c.read(String.self, "tabBar", or: "")
      tabNew = c.read(String.self, "tabNew", or: "")
      tabNewCount = c.read(String.self, "tabNewCount", or: "")
      steps = c.read(String.self, "steps", or: "")
      stepBack = c.read(String.self, "stepBack", or: "")
      stepHelp = c.read(String.self, "stepHelp", or: "")
      stepDone = c.read(String.self, "stepDone", or: "")
      stepCurrent = c.read(String.self, "stepCurrent", or: "")
      removeTag = c.read(String.self, "removeTag", or: "")
      people = c.read(String.self, "people", or: "")
      peopleOf = c.read(String.self, "peopleOf", or: "")
      heatLabel = c.read(String.self, "heatLabel", or: "")
      heatUnit = c.read(String.self, "heatUnit", or: "")
      heatLess = c.read(String.self, "heatLess", or: "")
      heatMore = c.read(String.self, "heatMore", or: "")
      heatStudied = c.read(String.self, "heatStudied", or: "")
      heatSummary = c.read(String.self, "heatSummary", or: "")
      notYet = c.read(String.self, "notYet", or: "")
      noRecord = c.read(String.self, "noRecord", or: "")
      count = c.read(String.self, "count", or: "")
      rangeOf = c.read(String.self, "rangeOf", or: "")
      selectPage = c.read(String.self, "selectPage", or: "")
      selectRow = c.read(String.self, "selectRow", or: "")
      pageNavOf = c.read(String.self, "pageNavOf", or: "")
      bulkLabel = c.read(String.self, "bulkLabel", or: "")
      bulkCount = c.read(String.self, "bulkCount", or: "")
      bulkClear = c.read(String.self, "bulkClear", or: "")
      filterLabel = c.read(String.self, "filterLabel", or: "")
      search = c.read(String.self, "search", or: "")
      auditLabel = c.read(String.self, "auditLabel", or: "")
      auditCreate = c.read(String.self, "auditCreate", or: "")
      auditEdit = c.read(String.self, "auditEdit", or: "")
      auditReview = c.read(String.self, "auditReview", or: "")
      auditPublish = c.read(String.self, "auditPublish", or: "")
      auditAudio = c.read(String.self, "auditAudio", or: "")
      auditFail = c.read(String.self, "auditFail", or: "")
      auto = c.read(String.self, "auto", or: "")
      more = c.read(String.self, "more", or: "")
      clipSeek = c.read(String.self, "clipSeek", or: "")
      clipPlay = c.read(String.self, "clipPlay", or: "")
      clipPause = c.read(String.self, "clipPause", or: "")
      clipFailed = c.read(String.self, "clipFailed", or: "")
      clipMissing = c.read(String.self, "clipMissing", or: "")
      clipScoreTitle = c.read(String.self, "clipScoreTitle", or: "")
      clipPass = c.read(String.self, "clipPass", or: "")
      clipBelow = c.read(String.self, "clipBelow", or: "")
      clipMatch = c.read(String.self, "clipMatch", or: "")
      clipGenerating = c.read(String.self, "clipGenerating", or: "")
      clipNoScore = c.read(String.self, "clipNoScore", or: "")
      clipGenerate = c.read(String.self, "clipGenerate", or: "")
      clipRegenerate = c.read(String.self, "clipRegenerate", or: "")
      clipHeard = c.read(String.self, "clipHeard", or: "")
      barHint = c.read(String.self, "barHint", or: "")
      lineHint = c.read(String.self, "lineHint", or: "")
      chartItem = c.read(String.self, "chartItem", or: "")
      legendOf = c.read(String.self, "legendOf", or: "")
      statUp = c.read(String.self, "statUp", or: "")
      statDown = c.read(String.self, "statDown", or: "")
      statFlat = c.read(String.self, "statFlat", or: "")
      diffChanged = c.read(String.self, "diffChanged", or: "")
      diffAdded = c.read(String.self, "diffAdded", or: "")
      diffRemoved = c.read(String.self, "diffRemoved", or: "")
      diffAddedRow = c.read(String.self, "diffAddedRow", or: "")
      diffRemovedRow = c.read(String.self, "diffRemovedRow", or: "")
      diffEmpty = c.read(String.self, "diffEmpty", or: "")
      diffCompare = c.read(String.self, "diffCompare", or: "")
      lineName = c.read(String.self, "lineName", or: "")
      lineSpeaker = c.read(String.self, "lineSpeaker", or: "")
      lineJa = c.read(String.self, "lineJa", or: "")
      lineKo = c.read(String.self, "lineKo", or: "")
      lineKoPlaceholder = c.read(String.self, "lineKoPlaceholder", or: "")
      lineUp = c.read(String.self, "lineUp", or: "")
      lineDown = c.read(String.self, "lineDown", or: "")
      lineRemove = c.read(String.self, "lineRemove", or: "")
      linePreview = c.read(String.self, "linePreview", or: "")
      lineReading = c.read(String.self, "lineReading", or: "")
      dropTitle = c.read(String.self, "dropTitle", or: "")
      dropButton = c.read(String.self, "dropButton", or: "")
      dropRelease = c.read(String.self, "dropRelease", or: "")
      dropMaxSize = c.read(String.self, "dropMaxSize", or: "")
      dropMultiple = c.read(String.self, "dropMultiple", or: "")
      dropBadType = c.read(String.self, "dropBadType", or: "")
      dropTooBig = c.read(String.self, "dropTooBig", or: "")
      dropOne = c.read(String.self, "dropOne", or: "")
      composerLabel = c.read(String.self, "composerLabel", or: "")
      composerSend = c.read(String.self, "composerSend", or: "")
      composerSuggestions = c.read(String.self, "composerSuggestions", or: "")
      composerVoiceMode = c.read(String.self, "composerVoiceMode", or: "")
      composerStop = c.read(String.self, "composerStop", or: "")
      speechResult = c.read(String.self, "speechResult", or: "")
      speechScore = c.read(String.self, "speechScore", or: "")
      speechMine = c.read(String.self, "speechMine", or: "")
      speechEmpty = c.read(String.self, "speechEmpty", or: "")
      wordFirstScene = c.read(String.self, "wordFirstScene", or: "")
      wordListen = c.read(String.self, "wordListen", or: "")
      wordShow = c.read(String.self, "wordShow", or: "")
      stopwatchStart = c.read(String.self, "stopwatchStart", or: "")
      stopwatchPause = c.read(String.self, "stopwatchPause", or: "")
      stopwatchReset = c.read(String.self, "stopwatchReset", or: "")
      stickerBook = c.read(String.self, "stickerBook", or: "")
      stickerLocked = c.read(String.self, "stickerLocked", or: "")
      stickerNew = c.read(String.self, "stickerNew", or: "")
      stickerYear = c.read(String.self, "stickerYear", or: "")
      stickerCount = c.read(String.self, "stickerCount", or: "")
      scheduleTitle = c.read(String.self, "scheduleTitle", or: "")
      scheduleMorning = c.read(String.self, "scheduleMorning", or: "")
      scheduleMorningHint = c.read(String.self, "scheduleMorningHint", or: "")
      scheduleClass = c.read(String.self, "scheduleClass", or: "")
      scheduleClassHint = c.read(String.self, "scheduleClassHint", or: "")
      scheduleAfter = c.read(String.self, "scheduleAfter", or: "")
      scheduleAfterHint = c.read(String.self, "scheduleAfterHint", or: "")
      scheduleDone = c.read(String.self, "scheduleDone", or: "")
      scheduleTodo = c.read(String.self, "scheduleTodo", or: "")
      scheduleAllDone = c.read(String.self, "scheduleAllDone", or: "")
      scheduleProgress = c.read(String.self, "scheduleProgress", or: "")
      shareCertificate = c.read(String.self, "shareCertificate", or: "")
      shareDiploma = c.read(String.self, "shareDiploma", or: "")
      shareStreak = c.read(String.self, "shareStreak", or: "")
      shareSave = c.read(String.self, "shareSave", or: "")
      shareShare = c.read(String.self, "shareShare", or: "")
      shareBusy = c.read(String.self, "shareBusy", or: "")
      shareSaved = c.read(String.self, "shareSaved", or: "")
      shareShared = c.read(String.self, "shareShared", or: "")
      shareFailed = c.read(String.self, "shareFailed", or: "")
      radarLabel = c.read(String.self, "radarLabel", or: "")
      radarAxis = c.read(String.self, "radarAxis", or: "")
      restDay = c.read(String.self, "restDay", or: "")
      restDaySummary = c.read(String.self, "restDaySummary", or: "")
      myAnswer = c.read(String.self, "myAnswer", or: "")
      strokeTraceOf = c.read(String.self, "strokeTraceOf", or: "")
      strokeShowOrder = c.read(String.self, "strokeShowOrder", or: "")
      strokeRetry = c.read(String.self, "strokeRetry", or: "")
      strokeProgress = c.read(String.self, "strokeProgress", or: "")
      strokeHint = c.read(String.self, "strokeHint", or: "")
      strokeOk = c.read(String.self, "strokeOk", or: "")
      strokeDirection = c.read(String.self, "strokeDirection", or: "")
      strokePosition = c.read(String.self, "strokePosition", or: "")
      strokeShort = c.read(String.self, "strokeShort", or: "")
      strokeDone = c.read(String.self, "strokeDone", or: "")
      pitchOf = c.read(String.self, "pitchOf", or: "")
      pitchHigh = c.read(String.self, "pitchHigh", or: "")
      pitchLow = c.read(String.self, "pitchLow", or: "")
      kanaKeypad = c.read(String.self, "kanaKeypad", or: "")
      kanaScript = c.read(String.self, "kanaScript", or: "")
      kanaHiragana = c.read(String.self, "kanaHiragana", or: "")
      kanaKatakana = c.read(String.self, "kanaKatakana", or: "")
      kanaDakuten = c.read(String.self, "kanaDakuten", or: "")
      kanaHandakuten = c.read(String.self, "kanaHandakuten", or: "")
      kanaSmall = c.read(String.self, "kanaSmall", or: "")
      kanaLong = c.read(String.self, "kanaLong", or: "")
      kanaBackspace = c.read(String.self, "kanaBackspace", or: "")
      matchPairs = c.read(String.self, "matchPairs", or: "")
      matchWords = c.read(String.self, "matchWords", or: "")
      matchMeanings = c.read(String.self, "matchMeanings", or: "")
      matchHit = c.read(String.self, "matchHit", or: "")
      matchMiss = c.read(String.self, "matchMiss", or: "")
      matchDone = c.read(String.self, "matchDone", or: "")
      sheetExpand = c.read(String.self, "sheetExpand", or: "")
      sheetCollapse = c.read(String.self, "sheetCollapse", or: "")
      pullRefresh = c.read(String.self, "pullRefresh", or: "")
      pullRefreshing = c.read(String.self, "pullRefreshing", or: "")
      loadMoreError = c.read(String.self, "loadMoreError", or: "")
      loadMoreRetry = c.read(String.self, "loadMoreRetry", or: "")
      loadMoreEnd = c.read(String.self, "loadMoreEnd", or: "")
      loadMoreLoaded = c.read(String.self, "loadMoreLoaded", or: "")
      resultSuccess = c.read(String.self, "resultSuccess", or: "")
      resultError = c.read(String.self, "resultError", or: "")
      resultErrorDescription = c.read(String.self, "resultErrorDescription", or: "")
      resultNotFound = c.read(String.self, "resultNotFound", or: "")
      resultNotFoundDescription = c.read(String.self, "resultNotFoundDescription", or: "")
      resultForbidden = c.read(String.self, "resultForbidden", or: "")
      resultForbiddenDescription = c.read(String.self, "resultForbiddenDescription", or: "")
      resultEmptyDone = c.read(String.self, "resultEmptyDone", or: "")
      indexBarLabel = c.read(String.self, "indexBarLabel", or: "")
      saveSaving = c.read(String.self, "saveSaving", or: "")
      saveSaved = c.read(String.self, "saveSaved", or: "")
      saveSavedAt = c.read(String.self, "saveSavedAt", or: "")
      saveDirty = c.read(String.self, "saveDirty", or: "")
      saveBlocked = c.read(String.self, "saveBlocked", or: "")
      saveError = c.read(String.self, "saveError", or: "")
      saveRetry = c.read(String.self, "saveRetry", or: "")
      saveConflict = c.read(String.self, "saveConflict", or: "")
      saveReload = c.read(String.self, "saveReload", or: "")
      saveBarLabel = c.read(String.self, "saveBarLabel", or: "")
      editLockTitle = c.read(String.self, "editLockTitle", or: "")
      editLockBody = c.read(String.self, "editLockBody", or: "")
      reviewThread = c.read(String.self, "reviewThread", or: "")
      reviewThreadOf = c.read(String.self, "reviewThreadOf", or: "")
      reviewSuggestion = c.read(String.self, "reviewSuggestion", or: "")
      reviewCurrent = c.read(String.self, "reviewCurrent", or: "")
      reviewAccept = c.read(String.self, "reviewAccept", or: "")
      reviewReject = c.read(String.self, "reviewReject", or: "")
      reviewAccepted = c.read(String.self, "reviewAccepted", or: "")
      reviewRejected = c.read(String.self, "reviewRejected", or: "")
      reviewResolve = c.read(String.self, "reviewResolve", or: "")
      reviewResolved = c.read(String.self, "reviewResolved", or: "")
      reviewReopen = c.read(String.self, "reviewReopen", or: "")
      reviewReply = c.read(String.self, "reviewReply", or: "")
      reviewReplyLabel = c.read(String.self, "reviewReplyLabel", or: "")
      reviewReplyPlaceholder = c.read(String.self, "reviewReplyPlaceholder", or: "")
      reviewSend = c.read(String.self, "reviewSend", or: "")
      reviewAgent = c.read(String.self, "reviewAgent", or: "")
      reviewExpand = c.read(String.self, "reviewExpand", or: "")
      reviewReplies = c.read(String.self, "reviewReplies", or: "")
      problemsTitle = c.read(String.self, "problemsTitle", or: "")
      problemsError = c.read(String.self, "problemsError", or: "")
      problemsWarning = c.read(String.self, "problemsWarning", or: "")
      problemsInfo = c.read(String.self, "problemsInfo", or: "")
      problemsCount = c.read(String.self, "problemsCount", or: "")
      problemsAll = c.read(String.self, "problemsAll", or: "")
      problemsFilter = c.read(String.self, "problemsFilter", or: "")
      problemsNone = c.read(String.self, "problemsNone", or: "")
      problemsGo = c.read(String.self, "problemsGo", or: "")
      problemsGoOf = c.read(String.self, "problemsGoOf", or: "")
      versionsLabel = c.read(String.self, "versionsLabel", or: "")
      versionNo = c.read(String.self, "versionNo", or: "")
      versionCurrent = c.read(String.self, "versionCurrent", or: "")
      versionPreview = c.read(String.self, "versionPreview", or: "")
      versionCompare = c.read(String.self, "versionCompare", or: "")
      versionCompareClose = c.read(String.self, "versionCompareClose", or: "")
      versionRestore = c.read(String.self, "versionRestore", or: "")
      versionRestoreTitle = c.read(String.self, "versionRestoreTitle", or: "")
      versionRestoreConfirm = c.read(String.self, "versionRestoreConfirm", or: "")
      checklistLabel = c.read(String.self, "checklistLabel", or: "")
      checklistProgress = c.read(String.self, "checklistProgress", or: "")
      checklistProgressOf = c.read(String.self, "checklistProgressOf", or: "")
      checklistDone = c.read(String.self, "checklistDone", or: "")
      checklistTodo = c.read(String.self, "checklistTodo", or: "")
      checklistLink = c.read(String.self, "checklistLink", or: "")
      tableColumns = c.read(String.self, "tableColumns", or: "")
      tableColumnsTitle = c.read(String.self, "tableColumnsTitle", or: "")
      tableCompact = c.read(String.self, "tableCompact", or: "")
      tableLabel = c.read(String.self, "tableLabel", or: "")
      timelineLabel = c.read(String.self, "timelineLabel", or: "")
      fileListLabel = c.read(String.self, "fileListLabel", or: "")
      fileUploading = c.read(String.self, "fileUploading", or: "")
      fileDone = c.read(String.self, "fileDone", or: "")
      fileFailed = c.read(String.self, "fileFailed", or: "")
      fileRemoved = c.read(String.self, "fileRemoved", or: "")
      fileRetry = c.read(String.self, "fileRetry", or: "")
      fileRestore = c.read(String.self, "fileRestore", or: "")
      fileRemove = c.read(String.self, "fileRemove", or: "")
      fileCancel = c.read(String.self, "fileCancel", or: "")
      fileProgress = c.read(String.self, "fileProgress", or: "")
      tagGroupLabel = c.read(String.self, "tagGroupLabel", or: "")
      tagGroupMore = c.read(String.self, "tagGroupMore", or: "")
      tagGroupMoreLabel = c.read(String.self, "tagGroupMoreLabel", or: "")
      tagGroupRest = c.read(String.self, "tagGroupRest", or: "")
      transferAvailable = c.read(String.self, "transferAvailable", or: "")
      transferChosen = c.read(String.self, "transferChosen", or: "")
      transferSearch = c.read(String.self, "transferSearch", or: "")
      transferCount = c.read(String.self, "transferCount", or: "")
      transferAdd = c.read(String.self, "transferAdd", or: "")
      transferRemove = c.read(String.self, "transferRemove", or: "")
      transferAddAll = c.read(String.self, "transferAddAll", or: "")
      transferRemoveAll = c.read(String.self, "transferRemoveAll", or: "")
      transferEmpty = c.read(String.self, "transferEmpty", or: "")
      cascaderPanel = c.read(String.self, "cascaderPanel", or: "")
      cascaderColumn = c.read(String.self, "cascaderColumn", or: "")
      cascaderResults = c.read(String.self, "cascaderResults", or: "")
      cascaderSeparator = c.read(String.self, "cascaderSeparator", or: "")
      jsonCount = c.read(String.self, "jsonCount", or: "")
      jsonMore = c.read(String.self, "jsonMore", or: "")
      jsonCopyPath = c.read(String.self, "jsonCopyPath", or: "")
      jsonCopyValue = c.read(String.self, "jsonCopyValue", or: "")
      funnelHint = c.read(String.self, "funnelHint", or: "")
      funnelStep = c.read(String.self, "funnelStep", or: "")
      funnelValue = c.read(String.self, "funnelValue", or: "")
      funnelFromPrev = c.read(String.self, "funnelFromPrev", or: "")
      funnelFromFirst = c.read(String.self, "funnelFromFirst", or: "")
      cropArea = c.read(String.self, "cropArea", or: "")
      cropHint = c.read(String.self, "cropHint", or: "")
      cropZoom = c.read(String.self, "cropZoom", or: "")
      cropRotateLeft = c.read(String.self, "cropRotateLeft", or: "")
      cropRotateRight = c.read(String.self, "cropRotateRight", or: "")
      cropReset = c.read(String.self, "cropReset", or: "")
      cropApply = c.read(String.self, "cropApply", or: "")
      cropFailed = c.read(String.self, "cropFailed", or: "")
      scheduleZoom = c.read(String.self, "scheduleZoom", or: "")
      scheduleMonth = c.read(String.self, "scheduleMonth", or: "")
      scheduleWeek = c.read(String.self, "scheduleWeek", or: "")
      schedulePeriod = c.read(String.self, "schedulePeriod", or: "")
      scheduleDays = c.read(String.self, "scheduleDays", or: "")
      devicePhone = c.read(String.self, "devicePhone", or: "")
      deviceBrowser = c.read(String.self, "deviceBrowser", or: "")
      aiLabel = c.read(String.self, "aiLabel", or: "")
      aiLabelHelp = c.read(String.self, "aiLabelHelp", or: "")
      errorSummaryTitle = c.read(String.self, "errorSummaryTitle", or: "")
      tocLabel = c.read(String.self, "tocLabel", or: "")
      backToTop = c.read(String.self, "backToTop", or: "")
      languageLabel = c.read(String.self, "languageLabel", or: "")
      languageOf = c.read(String.self, "languageOf", or: "")
      wizardBack = c.read(String.self, "wizardBack", or: "")
      wizardNext = c.read(String.self, "wizardNext", or: "")
      wizardFinish = c.read(String.self, "wizardFinish", or: "")
      wizardProgress = c.read(String.self, "wizardProgress", or: "")
      codeCopy = c.read(String.self, "codeCopy", or: "")
      codeWrap = c.read(String.self, "codeWrap", or: "")
      qrCode = c.read(String.self, "qrCode", or: "")
      qrTooLong = c.read(String.self, "qrTooLong", or: "")
      appBadges = c.read(String.self, "appBadges", or: "")
      appStoreAlt = c.read(String.self, "appStoreAlt", or: "")
      googlePlayAlt = c.read(String.self, "googlePlayAlt", or: "")
      videoPlay = c.read(String.self, "videoPlay", or: "")
      notificationsButton = c.read(String.self, "notificationsButton", or: "")
      notificationsUnreadCount = c.read(String.self, "notificationsUnreadCount", or: "")
      notificationUnread = c.read(String.self, "notificationUnread", or: "")
      notificationMarkRead = c.read(String.self, "notificationMarkRead", or: "")
      notificationMarkAllRead = c.read(String.self, "notificationMarkAllRead", or: "")
      notificationsEmpty = c.read(String.self, "notificationsEmpty", or: "")
      notificationsEmptyDescription = c.read(String.self, "notificationsEmptyDescription", or: "")
      dateYmdWeek = c.read(String.self, "dateYmdWeek", or: "")
      moneySuffix = c.read([String: String].self, "moneySuffix", or: [:])
      agreeHide = c.read(String.self, "agreeHide", or: "")
      agreeHideOf = c.read(String.self, "agreeHideOf", or: "")
      dateYmd = c.read(String.self, "dateYmd", or: "")
      dateYmdTime = c.read(String.self, "dateYmdTime", or: "")
      skipToContent = c.read(String.self, "skipToContent", or: "")
      pricingRecommended = c.read(String.self, "pricingRecommended", or: "")
      pricingPerMonth = c.read(String.self, "pricingPerMonth", or: "")
      pricingWon = c.read(String.self, "pricingWon", or: "")
      pricingSaveYearly = c.read(String.self, "pricingSaveYearly", or: "")
      pricingBilledYearly = c.read(String.self, "pricingBilledYearly", or: "")
      pricingFreeNote = c.read(String.self, "pricingFreeNote", or: "")
      pricingPlan = c.read(String.self, "pricingPlan", or: "")
      faqTitle = c.read(String.self, "faqTitle", or: "")
      invalidState = c.read(String.self, "invalidState", or: "")
      radioTaisoTitle = c.read(String.self, "radioTaisoTitle", or: "")
      photoFailed = c.read(String.self, "photoFailed", or: "")
      treeExpand = c.read(String.self, "treeExpand", or: "")
      treeCollapse = c.read(String.self, "treeCollapse", or: "")
      accordionExpanded = c.read(String.self, "accordionExpanded", or: "")
      accordionCollapsed = c.read(String.self, "accordionCollapsed", or: "")
      checkboxMixed = c.read(String.self, "checkboxMixed", or: "")
      checkboxGroupMin = c.read(String.self, "checkboxGroupMin", or: "")
      checkboxGroupMax = c.read(String.self, "checkboxGroupMax", or: "")
      multiSelectCount = c.read(String.self, "multiSelectCount", or: "")
      multiSelectMax = c.read(String.self, "multiSelectMax", or: "")
      tagInputMax = c.read(String.self, "tagInputMax", or: "")
      tagInputPlaceholder = c.read(String.self, "tagInputPlaceholder", or: "")
      rangeSliderMin = c.read(String.self, "rangeSliderMin", or: "")
      rangeSliderMax = c.read(String.self, "rangeSliderMax", or: "")
      rangeSliderValue = c.read(String.self, "rangeSliderValue", or: "")
      inlineEditEdit = c.read(String.self, "inlineEditEdit", or: "")
      inlineEditEmpty = c.read(String.self, "inlineEditEmpty", or: "")
      inlineEditSaving = c.read(String.self, "inlineEditSaving", or: "")
      inlineEditFailed = c.read(String.self, "inlineEditFailed", or: "")
      am = c.read(String.self, "am", or: "")
      pm = c.read(String.self, "pm", or: "")
      meridiemColumn = c.read(String.self, "meridiemColumn", or: "")
      hourColumn = c.read(String.self, "hourColumn", or: "")
      minuteColumn = c.read(String.self, "minuteColumn", or: "")
      time12 = c.read(String.self, "time12", or: "")
      timePlaceholder = c.read(String.self, "timePlaceholder", or: "")
      timePickerOf = c.read(String.self, "timePickerOf", or: "")
      ratingOf = c.read(String.self, "ratingOf", or: "")
      ratingStar = c.read(String.self, "ratingStar", or: "")
      calendarMarked = c.read(String.self, "calendarMarked", or: "")
      copyLabel = c.read(String.self, "copyLabel", or: "")
      copyDone = c.read(String.self, "copyDone", or: "")
      copyFailed = c.read(String.self, "copyFailed", or: "")
      tourPrev = c.read(String.self, "tourPrev", or: "")
      tourNext = c.read(String.self, "tourNext", or: "")
      tourSkip = c.read(String.self, "tourSkip", or: "")
      tourStep = c.read(String.self, "tourStep", or: "")
      tourStepOf = c.read(String.self, "tourStepOf", or: "")
      lightboxLabel = c.read(String.self, "lightboxLabel", or: "")
      lightboxPrev = c.read(String.self, "lightboxPrev", or: "")
      lightboxNext = c.read(String.self, "lightboxNext", or: "")
      lightboxCount = c.read(String.self, "lightboxCount", or: "")
      lightboxPosition = c.read(String.self, "lightboxPosition", or: "")
      imageOpen = c.read(String.self, "imageOpen", or: "")
      imageFailed = c.read(String.self, "imageFailed", or: "")
      descEmpty = c.read(String.self, "descEmpty", or: "")
      descEmptyLabel = c.read(String.self, "descEmptyLabel", or: "")
      truncateLess = c.read(String.self, "truncateLess", or: "")
      carouselRole = c.read(String.self, "carouselRole", or: "")
      carouselSlideRole = c.read(String.self, "carouselSlideRole", or: "")
      carouselSlide = c.read(String.self, "carouselSlide", or: "")
      carouselPrev = c.read(String.self, "carouselPrev", or: "")
      carouselNext = c.read(String.self, "carouselNext", or: "")
      carouselPause = c.read(String.self, "carouselPause", or: "")
      carouselPlay = c.read(String.self, "carouselPlay", or: "")
      countdownPlaceholder = c.read(String.self, "countdownPlaceholder", or: "")
      countdownClock = c.read(String.self, "countdownClock", or: "")
      countdownClockHours = c.read(String.self, "countdownClockHours", or: "")
      countdownDays = c.read(String.self, "countdownDays", or: "")
      countdownHours = c.read(String.self, "countdownHours", or: "")
      countdownMinutes = c.read(String.self, "countdownMinutes", or: "")
      countdownSeconds = c.read(String.self, "countdownSeconds", or: "")
      sortHandle = c.read(String.self, "sortHandle", or: "")
      sortHint = c.read(String.self, "sortHint", or: "")
      sortPicked = c.read(String.self, "sortPicked", or: "")
      sortMoving = c.read(String.self, "sortMoving", or: "")
      sortDropped = c.read(String.self, "sortDropped", or: "")
      sortCancelled = c.read(String.self, "sortCancelled", or: "")
      resizeHandle = c.read(String.self, "resizeHandle", or: "")
      mdToolbar = c.read(String.self, "mdToolbar", or: "")
      mdBold = c.read(String.self, "mdBold", or: "")
      mdItalic = c.read(String.self, "mdItalic", or: "")
      mdHeading = c.read(String.self, "mdHeading", or: "")
      mdBullet = c.read(String.self, "mdBullet", or: "")
      mdNumbered = c.read(String.self, "mdNumbered", or: "")
      mdLink = c.read(String.self, "mdLink", or: "")
      mdCode = c.read(String.self, "mdCode", or: "")
      mdQuote = c.read(String.self, "mdQuote", or: "")
      mdView = c.read(String.self, "mdView", or: "")
      mdWrite = c.read(String.self, "mdWrite", or: "")
      mdPreview = c.read(String.self, "mdPreview", or: "")
      mdEmpty = c.read(String.self, "mdEmpty", or: "")
      chatLog = c.read(String.self, "chatLog", or: "")
      chatJump = c.read(String.self, "chatJump", or: "")
      chatTyping = c.read(String.self, "chatTyping", or: "")
      chatMe = c.read(String.self, "chatMe", or: "")
      agreeAll = c.read(String.self, "agreeAll", or: "")
      agreeRequired = c.read(String.self, "agreeRequired", or: "")
      agreeOptional = c.read(String.self, "agreeOptional", or: "")
      agreeView = c.read(String.self, "agreeView", or: "")
      agreeViewOf = c.read(String.self, "agreeViewOf", or: "")
      agreeGroup = c.read(String.self, "agreeGroup", or: "")
      siteNav = c.read(String.self, "siteNav", or: "")
      siteHome = c.read(String.self, "siteHome", or: "")
      swipeMoreOf = c.read(String.self, "swipeMoreOf", or: "")
      heatLevel0 = c.read(String.self, "heatLevel0", or: "")
      heatLevel1 = c.read(String.self, "heatLevel1", or: "")
      heatLevel2 = c.read(String.self, "heatLevel2", or: "")
      heatLevel3 = c.read(String.self, "heatLevel3", or: "")
      capsLockOn = c.read(String.self, "capsLockOn", or: "")
      removeItemOf = c.read(String.self, "removeItemOf", or: "")
      itemRemovedOf = c.read(String.self, "itemRemovedOf", or: "")
      monthPlaceholder = c.read(String.self, "monthPlaceholder", or: "")
      weekPlaceholder = c.read(String.self, "weekPlaceholder", or: "")
      yearPlaceholder = c.read(String.self, "yearPlaceholder", or: "")
      yearName = c.read(String.self, "yearName", or: "")
      monthName = c.read(String.self, "monthName", or: "")
      yearSpan = c.read(String.self, "yearSpan", or: "")
      weekRange = c.read(String.self, "weekRange", or: "")
      prevYear = c.read(String.self, "prevYear", or: "")
      nextYear = c.read(String.self, "nextYear", or: "")
      prevYears = c.read(String.self, "prevYears", or: "")
      nextYears = c.read(String.self, "nextYears", or: "")
      treeSelectSummary = c.read(String.self, "treeSelectSummary", or: "")
      treeSelectSearch = c.read(String.self, "treeSelectSearch", or: "")
      treeSelectClear = c.read(String.self, "treeSelectClear", or: "")
      mentionCount = c.read(String.self, "mentionCount", or: "")
      signatureCanvas = c.read(String.self, "signatureCanvas", or: "")
      signaturePlaceholder = c.read(String.self, "signaturePlaceholder", or: "")
      signatureClear = c.read(String.self, "signatureClear", or: "")
      signatureUndo = c.read(String.self, "signatureUndo", or: "")
      signatureModeDraw = c.read(String.self, "signatureModeDraw", or: "")
      signatureModeType = c.read(String.self, "signatureModeType", or: "")
      signatureModeLabel = c.read(String.self, "signatureModeLabel", or: "")
      signatureTypedLabel = c.read(String.self, "signatureTypedLabel", or: "")
      signatureDone = c.read(String.self, "signatureDone", or: "")
      signatureCleared = c.read(String.self, "signatureCleared", or: "")
      photoAdd = c.read(String.self, "photoAdd", or: "")
      photoName = c.read(String.self, "photoName", or: "")
      photoCover = c.read(String.self, "photoCover", or: "")
      photoMax = c.read(String.self, "photoMax", or: "")
      chartTotal = c.read(String.self, "chartTotal", or: "")
      clipRate = c.read(String.self, "clipRate", or: "")
      clipRateValue = c.read(String.self, "clipRateValue", or: "")
      scheduleChangeHint = c.read(String.self, "scheduleChangeHint", or: "")
      schedulePicked = c.read(String.self, "schedulePicked", or: "")
      scheduleChanged = c.read(String.self, "scheduleChanged", or: "")
      scheduleCancelled = c.read(String.self, "scheduleCancelled", or: "")
      scheduleProgressOf = c.read(String.self, "scheduleProgressOf", or: "")
      heatGridHint = c.read(String.self, "heatGridHint", or: "")
      scatterHint = c.read(String.self, "scatterHint", or: "")
      chartSeries = c.read(String.self, "chartSeries", or: "")
      uptimeHint = c.read(String.self, "uptimeHint", or: "")
      uptimeOk = c.read(String.self, "uptimeOk", or: "")
      uptimeDegraded = c.read(String.self, "uptimeDegraded", or: "")
      uptimeDown = c.read(String.self, "uptimeDown", or: "")
      uptimeNone = c.read(String.self, "uptimeNone", or: "")
      uptimeSummary = c.read(String.self, "uptimeSummary", or: "")
      uptimeRate = c.read(String.self, "uptimeRate", or: "")
      uptimeDate = c.read(String.self, "uptimeDate", or: "")
      uptimeStatus = c.read(String.self, "uptimeStatus", or: "")
      chatSending = c.read(String.self, "chatSending", or: "")
      chatListening = c.read(String.self, "chatListening", or: "")
      chatSent = c.read(String.self, "chatSent", or: "")
      chatRead = c.read(String.self, "chatRead", or: "")
      chatFailed = c.read(String.self, "chatFailed", or: "")
      chatRetry = c.read(String.self, "chatRetry", or: "")
      chatReplyTo = c.read(String.self, "chatReplyTo", or: "")
      chatOlderError = c.read(String.self, "chatOlderError", or: "")
      bizName = c.read(String.self, "bizName", or: "")
      bizCeo = c.read(String.self, "bizCeo", or: "")
      bizNumber = c.read(String.self, "bizNumber", or: "")
      bizMailOrder = c.read(String.self, "bizMailOrder", or: "")
      bizAddress = c.read(String.self, "bizAddress", or: "")
      bizPhone = c.read(String.self, "bizPhone", or: "")
      bizEmail = c.read(String.self, "bizEmail", or: "")
      bizHosting = c.read(String.self, "bizHosting", or: "")
      bizVerify = c.read(String.self, "bizVerify", or: "")
      bizLabel = c.read(String.self, "bizLabel", or: "")
      priceSale = c.read(String.self, "priceSale", or: "")
      priceOriginal = c.read(String.self, "priceOriginal", or: "")
      priceDiscount = c.read(String.self, "priceDiscount", or: "")
      priceFrom = c.read(String.self, "priceFrom", or: "")
      priceUnit = c.read(String.self, "priceUnit", or: "")
      commentList = c.read(String.self, "commentList", or: "")
      commentLike = c.read(String.self, "commentLike", or: "")
      commentReply = c.read(String.self, "commentReply", or: "")
      commentMenu = c.read(String.self, "commentMenu", or: "")
      commentReport = c.read(String.self, "commentReport", or: "")
      commentDelete = c.read(String.self, "commentDelete", or: "")
      commentDeleted = c.read(String.self, "commentDeleted", or: "")
      commentRepliesOf = c.read(String.self, "commentRepliesOf", or: "")
      commentMoreReplies = c.read(String.self, "commentMoreReplies", or: "")
      kanbanHandle = c.read(String.self, "kanbanHandle", or: "")
      kanbanHint = c.read(String.self, "kanbanHint", or: "")
      kanbanPicked = c.read(String.self, "kanbanPicked", or: "")
      kanbanMoving = c.read(String.self, "kanbanMoving", or: "")
      kanbanDropped = c.read(String.self, "kanbanDropped", or: "")
      kanbanCancelled = c.read(String.self, "kanbanCancelled", or: "")
      kanbanCount = c.read(String.self, "kanbanCount", or: "")
      kanbanCountLimit = c.read(String.self, "kanbanCountLimit", or: "")
      kanbanOverLimit = c.read(String.self, "kanbanOverLimit", or: "")
      kanbanColumnOf = c.read(String.self, "kanbanColumnOf", or: "")
      kanbanEmpty = c.read(String.self, "kanbanEmpty", or: "")
      kanbanAdd = c.read(String.self, "kanbanAdd", or: "")
      calendarView = c.read(String.self, "calendarView", or: "")
      calendarMonth = c.read(String.self, "calendarMonth", or: "")
      calendarWeek = c.read(String.self, "calendarWeek", or: "")
      calendarDay = c.read(String.self, "calendarDay", or: "")
      calendarPrevWeek = c.read(String.self, "calendarPrevWeek", or: "")
      calendarNextWeek = c.read(String.self, "calendarNextWeek", or: "")
      calendarPrevDay = c.read(String.self, "calendarPrevDay", or: "")
      calendarNextDay = c.read(String.self, "calendarNextDay", or: "")
      calendarAllDay = c.read(String.self, "calendarAllDay", or: "")
      calendarMore = c.read(String.self, "calendarMore", or: "")
      calendarMoreShort = c.read(String.self, "calendarMoreShort", or: "")
      calendarMoreOf = c.read(String.self, "calendarMoreOf", or: "")
      calendarDayOf = c.read(String.self, "calendarDayOf", or: "")
      calendarEventTime = c.read(String.self, "calendarEventTime", or: "")
      calendarEventAllDay = c.read(String.self, "calendarEventAllDay", or: "")
      calendarEventDays = c.read(String.self, "calendarEventDays", or: "")
      calendarTimeRange = c.read(String.self, "calendarTimeRange", or: "")
      calendarSwipeHint = c.read(String.self, "calendarSwipeHint", or: "")
      calendarChangeHint = c.read(String.self, "calendarChangeHint", or: "")
      calendarPicked = c.read(String.self, "calendarPicked", or: "")
      calendarChanged = c.read(String.self, "calendarChanged", or: "")
      calendarCancelled = c.read(String.self, "calendarCancelled", or: "")
      calendarMoveDayEarlier = c.read(String.self, "calendarMoveDayEarlier", or: "")
      calendarMoveDayLater = c.read(String.self, "calendarMoveDayLater", or: "")
      calendarEndLater = c.read(String.self, "calendarEndLater", or: "")
      calendarEndEarlier = c.read(String.self, "calendarEndEarlier", or: "")
      gridHint = c.read(String.self, "gridHint", or: "")
      gridRowHeader = c.read(String.self, "gridRowHeader", or: "")
      gridCellLabel = c.read(String.self, "gridCellLabel", or: "")
      gridCellError = c.read(String.self, "gridCellError", or: "")
      gridNotNumber = c.read(String.self, "gridNotNumber", or: "")
      gridNotDate = c.read(String.self, "gridNotDate", or: "")
      gridNotOption = c.read(String.self, "gridNotOption", or: "")
      gridReadOnly = c.read(String.self, "gridReadOnly", or: "")
      gridPasted = c.read(String.self, "gridPasted", or: "")
      gridPasteErrors = c.read(String.self, "gridPasteErrors", or: "")
      gridPasteSkipped = c.read(String.self, "gridPasteSkipped", or: "")
      gridCopied = c.read(String.self, "gridCopied", or: "")
      gridCleared = c.read(String.self, "gridCleared", or: "")
      qbCombinator = c.read(String.self, "qbCombinator", or: "")
      qbAll = c.read(String.self, "qbAll", or: "")
      qbAny = c.read(String.self, "qbAny", or: "")
      qbField = c.read(String.self, "qbField", or: "")
      qbOperator = c.read(String.self, "qbOperator", or: "")
      qbValue = c.read(String.self, "qbValue", or: "")
      qbAddRule = c.read(String.self, "qbAddRule", or: "")
      qbAddGroup = c.read(String.self, "qbAddGroup", or: "")
      qbRuleOf = c.read(String.self, "qbRuleOf", or: "")
      qbGroupOf = c.read(String.self, "qbGroupOf", or: "")
      qbRemoveRule = c.read(String.self, "qbRemoveRule", or: "")
      qbRemoveGroup = c.read(String.self, "qbRemoveGroup", or: "")
      qbPreview = c.read(String.self, "qbPreview", or: "")
      qbEmpty = c.read(String.self, "qbEmpty", or: "")
      qbTrue = c.read(String.self, "qbTrue", or: "")
      qbFalse = c.read(String.self, "qbFalse", or: "")
      qbOps = c.read([String: String].self, "qbOps", or: [:])
      qbSay = c.read([String: String].self, "qbSay", or: [:])
      qbEnds = c.read([String: [String]].self, "qbEnds", or: [:])
      qbGroupWrap = c.read(String.self, "qbGroupWrap", or: "")
      qbQuote = c.read(String.self, "qbQuote", or: "")
    }

    /// 같은 사전에서 나온 같은 묶음인지 — 내장 사전은 언어마다 하나라 참조로 견준다
    public static func == (a: UI, b: UI) -> Bool { a === b }
  }

  /// learn 묶음(uiText.ts 의 LearnText)
  public final class Learn: Sendable, Equatable, Decodable {
    public let progress: String
    public let progressOf: String
    public let progressOk: String
    public let progressPartial: String
    public let progressWrong: String
    public let progressNeutral: String
    public let correct: String
    public let partial: String
    public let wrong: String
    public let missing: String
    public let feedbackCorrect: String
    public let feedbackPartial: String
    public let feedbackWrong: String
    public let retry: String
    public let replay: String
    public let gradeResult: String
    public let answerLine: String
    public let tileBank: String
    public let tilePlaceholder: String
    public let tileRemove: String
    public let lineNow: String
    public let slotDate: String
    public let slotDone: String
    public let slotOpen: String
    public let slotLocked: String
    public let choiceIndex: String
    public let cardIndex: String
    public let listenLine: String
    public let listenSlow: String
    public let audioSlow: String
    public let audioFailed: String
    public let audioLoading: String
    public let audioStop: String
    public let micLabel: String
    public let micHint: String
    public let micListening: String
    public let streakLabel: String
    public let streakToday: String
    public let streakUnit: String
    public let streakDays: String
    public let thisWeek: String
    public let dayDone: String
    public let dayMissed: String
    public let dayPending: String
    public let bubbleOf: String
    public let reveal: String
    public let hide: String
    public let hanamaru: String
    public let bond: String
    public let ofMax: String
    public let newPerson: String
    public let lockedPerson: String
    public let gradeOf: String
    public let gradeSlider: String
    public let levelUp: String
    public let levelOf: String
    public let levelReached: String
    public let cardKnown: String
    public let cardAgain: String
    public let cardAgainHint: String
    public let cardTapHint: String
    public let cardFlip: String
    public let newBadge: String
    public let rallyOf: String
    public let rallyCollected: String
    public let stampGot: String
    public let stampNotYet: String
    public let radioOf: String
    public let radioAttend: String
    public let radioTotal: String
    public let sealOf: String
    public let sealDefault: String

    public required init(from decoder: any Decoder) throws {
      let c = try decoder.container(keyedBy: TextKey.self)
      progress = c.read(String.self, "progress", or: "")
      progressOf = c.read(String.self, "progressOf", or: "")
      progressOk = c.read(String.self, "progressOk", or: "")
      progressPartial = c.read(String.self, "progressPartial", or: "")
      progressWrong = c.read(String.self, "progressWrong", or: "")
      progressNeutral = c.read(String.self, "progressNeutral", or: "")
      correct = c.read(String.self, "correct", or: "")
      partial = c.read(String.self, "partial", or: "")
      wrong = c.read(String.self, "wrong", or: "")
      missing = c.read(String.self, "missing", or: "")
      feedbackCorrect = c.read(String.self, "feedbackCorrect", or: "")
      feedbackPartial = c.read(String.self, "feedbackPartial", or: "")
      feedbackWrong = c.read(String.self, "feedbackWrong", or: "")
      retry = c.read(String.self, "retry", or: "")
      replay = c.read(String.self, "replay", or: "")
      gradeResult = c.read(String.self, "gradeResult", or: "")
      answerLine = c.read(String.self, "answerLine", or: "")
      tileBank = c.read(String.self, "tileBank", or: "")
      tilePlaceholder = c.read(String.self, "tilePlaceholder", or: "")
      tileRemove = c.read(String.self, "tileRemove", or: "")
      lineNow = c.read(String.self, "lineNow", or: "")
      slotDate = c.read(String.self, "slotDate", or: "")
      slotDone = c.read(String.self, "slotDone", or: "")
      slotOpen = c.read(String.self, "slotOpen", or: "")
      slotLocked = c.read(String.self, "slotLocked", or: "")
      choiceIndex = c.read(String.self, "choiceIndex", or: "")
      cardIndex = c.read(String.self, "cardIndex", or: "")
      listenLine = c.read(String.self, "listenLine", or: "")
      listenSlow = c.read(String.self, "listenSlow", or: "")
      audioSlow = c.read(String.self, "audioSlow", or: "")
      audioFailed = c.read(String.self, "audioFailed", or: "")
      audioLoading = c.read(String.self, "audioLoading", or: "")
      audioStop = c.read(String.self, "audioStop", or: "")
      micLabel = c.read(String.self, "micLabel", or: "")
      micHint = c.read(String.self, "micHint", or: "")
      micListening = c.read(String.self, "micListening", or: "")
      streakLabel = c.read(String.self, "streakLabel", or: "")
      streakToday = c.read(String.self, "streakToday", or: "")
      streakUnit = c.read(String.self, "streakUnit", or: "")
      streakDays = c.read(String.self, "streakDays", or: "")
      thisWeek = c.read(String.self, "thisWeek", or: "")
      dayDone = c.read(String.self, "dayDone", or: "")
      dayMissed = c.read(String.self, "dayMissed", or: "")
      dayPending = c.read(String.self, "dayPending", or: "")
      bubbleOf = c.read(String.self, "bubbleOf", or: "")
      reveal = c.read(String.self, "reveal", or: "")
      hide = c.read(String.self, "hide", or: "")
      hanamaru = c.read(String.self, "hanamaru", or: "")
      bond = c.read(String.self, "bond", or: "")
      ofMax = c.read(String.self, "ofMax", or: "")
      newPerson = c.read(String.self, "newPerson", or: "")
      lockedPerson = c.read(String.self, "lockedPerson", or: "")
      gradeOf = c.read(String.self, "gradeOf", or: "")
      gradeSlider = c.read(String.self, "gradeSlider", or: "")
      levelUp = c.read(String.self, "levelUp", or: "")
      levelOf = c.read(String.self, "levelOf", or: "")
      levelReached = c.read(String.self, "levelReached", or: "")
      cardKnown = c.read(String.self, "cardKnown", or: "")
      cardAgain = c.read(String.self, "cardAgain", or: "")
      cardAgainHint = c.read(String.self, "cardAgainHint", or: "")
      cardTapHint = c.read(String.self, "cardTapHint", or: "")
      cardFlip = c.read(String.self, "cardFlip", or: "")
      newBadge = c.read(String.self, "newBadge", or: "")
      rallyOf = c.read(String.self, "rallyOf", or: "")
      rallyCollected = c.read(String.self, "rallyCollected", or: "")
      stampGot = c.read(String.self, "stampGot", or: "")
      stampNotYet = c.read(String.self, "stampNotYet", or: "")
      radioOf = c.read(String.self, "radioOf", or: "")
      radioAttend = c.read(String.self, "radioAttend", or: "")
      radioTotal = c.read(String.self, "radioTotal", or: "")
      sealOf = c.read(String.self, "sealOf", or: "")
      sealDefault = c.read(String.self, "sealDefault", or: "")
    }

    /// 같은 사전에서 나온 같은 묶음인지 — 내장 사전은 언어마다 하나라 참조로 견준다
    public static func == (a: Learn, b: Learn) -> Bool { a === b }
  }
}
