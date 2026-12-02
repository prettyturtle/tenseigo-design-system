import SwiftUI
import TenseigoUI

/// 기초 페이지 — 내용은 FoundationPages.swift
enum FoundationTopic: String, CaseIterable, Identifiable, Hashable {
  case color, typography, spacing, radius, elevation, motion, icons, seasons
  var id: String { rawValue }

  var title: String {
    switch self {
    case .color: "색"
    case .typography: "글자"
    case .spacing: "간격"
    case .radius: "모서리"
    case .elevation: "그림자"
    case .motion: "움직임"
    case .icons: "아이콘"
    case .seasons: "계절"
    }
  }

  var icon: TIcon.Name {
    switch self {
    case .color: .palette
    case .typography: .type
    case .spacing: .moveHorizontal
    case .radius: .squareRoundCorner
    case .elevation: .layers
    case .motion: .activity
    case .icons: .shapes
    case .seasons: .leaf
    }
  }
}

/// 부품 페이지 — 만든 부품은 ComponentPages 에 등록하고, 아직이면 단계와 계약의 한 줄 설명을 보인다
struct ComponentPage: View {
  let name: String

  var body: some View {
    if let page = ComponentPages.view(for: name) {
      page.navigationTitle(name)
    } else {
      let c = CatalogIndex.shared.component(name)
      NotReady(title: name, message: message(c))
    }
  }

  private func message(_ c: CatalogIndex.Component?) -> String {
    guard let c else { return "목록에 없는 부품입니다." }
    let state =
      if c.isNotApplicable { "앱에서는 쓰지 않습니다 — \(c.note)" }
      // 진행표는 「있음」인데 페이지를 등록하지 않았다 — ios-catalog 테스트도 잡는다
      else if c.isBuilt { "카탈로그 페이지가 아직 없습니다 — Pages.swift 의 ComponentPages 에 더하세요." }
      else { "아직 SwiftUI 로 만들지 않았습니다(\(c.step) 단계)." }
    return "\(c.summary)\n\n\(state)"
  }
}

/// 부품마다 카탈로그 페이지 — D 단계에서 부품을 만들 때 여기에 `case "<이름>":` 한 줄씩 더한다(진행표 「있음」과 ios-catalog 테스트가 대조)
enum ComponentPages {
  @MainActor static func view(for name: String) -> AnyView? {
    switch name {
    case "Spinner": AnyView(SpinnerPage())
    case "Divider": AnyView(DividerPage())
    case "Badge": AnyView(BadgePage())
    case "Indicator": AnyView(IndicatorPage())
    case "Skeleton": AnyView(SkeletonPage())
    case "Button": AnyView(ButtonPage())
    case "IconButton": AnyView(IconButtonPage())
    case "ButtonGroup": AnyView(ButtonGroupPage())
    case "Link": AnyView(LinkPage())
    case "Card": AnyView(CardPage())
    case "Image": AnyView(ImagePage())
    case "Avatar": AnyView(AvatarPage())
    case "AvatarGroup": AnyView(AvatarGroupPage())
    case "Tag": AnyView(TagPage())
    case "TagGroup": AnyView(TagGroupPage())
    case "Price": AnyView(PricePage())
    case "RollingNumber": AnyView(RollingNumberPage())
    case "Countdown": AnyView(CountdownPage())
    case "Stopwatch": AnyView(StopwatchPage())
    case "RelativeTime": AnyView(RelativeTimePage())
    case "Chip": AnyView(ChipPage())
    case "SegmentedControl": AnyView(SegmentedControlPage())
    case "Slider": AnyView(SliderPage())
    case "RangeSlider": AnyView(RangeSliderPage())
    case "Rating": AnyView(RatingPage())
    case "Checkbox": AnyView(CheckboxPage())
    case "CheckboxGroup": AnyView(CheckboxGroupPage())
    case "Radio": AnyView(RadioPage())
    case "Switch": AnyView(SwitchPage())
    case "Agreement": AnyView(AgreementPage())
    case "Carousel": AnyView(CarouselPage())
    case "ScrollFog": AnyView(ScrollFogPage())
    case "Truncate": AnyView(TruncatePage())
    case "Highlight": AnyView(HighlightPage())
    case "Prose": AnyView(ProsePage())
    case "Progress": AnyView(ProgressPage())
    case "Gauge": AnyView(GaugePage())
    case "LoadingOverlay": AnyView(LoadingOverlayPage())
    case "EmptyState": AnyView(EmptyStatePage())
    case "Result": AnyView(ResultPage())
    case "List": AnyView(ListPage())
    case "SwipeActions": AnyView(SwipeActionsPage())
    case "PullToRefresh": AnyView(PullToRefreshPage())
    case "LoadMore": AnyView(LoadMorePage())
    case "Accordion": AnyView(AccordionPage())
    case "SocialButton": AnyView(SocialButtonPage())
    case "CopyButton": AnyView(CopyButtonPage())
    case "BottomCTA": AnyView(BottomCTAPage())
    case "Popover": AnyView(PopoverPage())
    case "Tooltip": AnyView(TooltipPage())
    case "HelpTip": AnyView(HelpTipPage())
    case "Menu": AnyView(MenuPage())
    case "ContextMenu": AnyView(ContextMenuPage())
    case "Dialog": AnyView(DialogPage())
    case "Sheet": AnyView(SheetPage())
    case "ActionSheet": AnyView(ActionSheetPage())
    case "TextField": AnyView(TextFieldPage())
    case "PhoneField": AnyView(PhoneFieldPage())
    case "NumberStepper": AnyView(NumberStepperPage())
    case "AppScreen": AnyView(AppScreenPage())
    case "ScreenStack": AnyView(ScreenStackPage())
    case "TopBar": AnyView(TopBarPage())
    case "ScreenTop": AnyView(ScreenTopPage())
    case "NotificationCenter": AnyView(NotificationCenterPage())
    case "AiLabel": AnyView(AiLabelPage())
    case "SeasonParticles": AnyView(SeasonParticlesPage())
    case "Toast": AnyView(ToastPage())
    case "InlineAlert": AnyView(InlineAlertPage())
    case "Banner": AnyView(BannerPage())
    case "ErrorSummary": AnyView(ErrorSummaryPage())
    case "Select": AnyView(SelectPage())
    case "MultiSelect": AnyView(MultiSelectPage())
    case "Combobox": AnyView(ComboboxPage())
    case "LanguageSelect": AnyView(LanguageSelectPage())
    case "TabBar": AnyView(TabBarPage())
    case "Tabs": AnyView(TabsPage())
    case "Steps": AnyView(StepsPage())
    case "Wizard": AnyView(WizardPage())
    case "SplitButton": AnyView(SplitButtonPage())
    case "Toolbar": AnyView(ToolbarPage())
    case "FileTrigger": AnyView(FileTriggerPage())
    case "ThemeToggle": AnyView(ThemeTogglePage())
    case "Lightbox": AnyView(LightboxPage())
    case "HoverCard": AnyView(HoverCardPage())
    case "Tour": AnyView(TourPage())
    case "Calendar": AnyView(CalendarPage())
    case "DatePicker": AnyView(DatePickerPage())
    case "TimePicker": AnyView(TimePickerPage())
    case "WheelPicker": AnyView(WheelPickerPage())
    case "TagInput": AnyView(TagInputPage())
    case "InlineEdit": AnyView(InlineEditPage())
    case "MentionInput": AnyView(MentionInputPage())
    case "TreeSelect": AnyView(TreeSelectPage())
    case "Cascader": AnyView(CascaderPage())
    case "PhotoAttach": AnyView(PhotoAttachPage())
    case "ImageCropper": AnyView(ImageCropperPage())
    case "SignaturePad": AnyView(SignaturePadPage())
    case "SwatchPicker": AnyView(SwatchPickerPage())
    case "Sidebar": AnyView(SidebarPage())
    case "IndexBar": AnyView(IndexBarPage())
    case "Pagination": AnyView(PaginationPage())
    case "BackToTop": AnyView(BackToTopPage())
    case "TableOfContents": AnyView(TableOfContentsPage())
    case "Table": AnyView(TablePage())
    case "DescriptionList": AnyView(DescriptionListPage())
    case "Timeline": AnyView(TimelinePage())
    case "Tree": AnyView(TreePage())
    case "Checklist": AnyView(ChecklistPage())
    case "CodeBlock": AnyView(CodeBlockPage())
    case "JsonViewer": AnyView(JsonViewerPage())
    case "QRCode": AnyView(QRCodePage())
    case "Kbd": AnyView(KbdPage())
    case "DeviceFrame": AnyView(DeviceFramePage())
    case "CalendarHeatmap": AnyView(CalendarHeatmapPage())
    case "CommentThread": AnyView(CommentThreadPage())
    case "EventCalendar": AnyView(EventCalendarPage())
    case "RadarChart": AnyView(RadarChartPage())
    case "Brand": AnyView(BrandPage())
    case "CTABand": AnyView(CTABandPage())
    case "FeatureCard": AnyView(FeatureCardPage())
    case "Hero": AnyView(HeroPage())
    case "Testimonial": AnyView(TestimonialPage())
    case "FAQ": AnyView(FAQPage())
    case "Marquee": AnyView(MarqueePage())
    case "PricingCard": AnyView(PricingCardPage())
    case "RotatingWords": AnyView(RotatingWordsPage())
    case "VideoDialog": AnyView(VideoDialogPage())
    case "ChatComposer": AnyView(ChatComposerPage())
    case "ChatThread": AnyView(ChatThreadPage())
    case "RubyText": AnyView(RubyTextPage())
    case "SpeakerBubble": AnyView(SpeakerBubblePage())
    case "TypewriterText": AnyView(TypewriterTextPage())
    case "AudioButton": AnyView(AudioButtonPage())
    case "MicButton": AnyView(MicButtonPage())
    case "PitchAccent": AnyView(PitchAccentPage())
    case "SpeechResult": AnyView(SpeechResultPage())
    case "AnswerLine": AnyView(AnswerLinePage())
    case "ChoiceCard": AnyView(ChoiceCardPage())
    case "FeedbackSheet": AnyView(FeedbackSheetPage())
    case "MatchPairs": AnyView(MatchPairsPage())
    case "WordTile": AnyView(WordTilePage())
    case "Flashcard": AnyView(FlashcardPage())
    case "KanaCard": AnyView(KanaCardPage())
    case "KanaKeypad": AnyView(KanaKeypadPage())
    case "StrokeTrace": AnyView(StrokeTracePage())
    case "WordEntry": AnyView(WordEntryPage())
    case "BondHearts": AnyView(BondHeartsPage())
    case "LevelUp": AnyView(LevelUpPage())
    case "ProgressDots": AnyView(ProgressDotsPage())
    case "ReportCard": AnyView(ReportCardPage())
    case "StreakCounter": AnyView(StreakCounterPage())
    case "CharacterCard": AnyView(CharacterCardPage())
    case "CharacterReaction": AnyView(CharacterReactionPage())
    case "DailySchedule": AnyView(DailySchedulePage())
    case "ShareCard": AnyView(ShareCardPage())
    case "Stamp": AnyView(StampPage())
    case "StickerBook": AnyView(StickerBookPage())
    case "TimelineSlot": AnyView(TimelineSlotPage())
    case "NameSeal": AnyView(NameSealPage())
    case "SchoolStamp": AnyView(SchoolStampPage())
    case "SealStamp": AnyView(SealStampPage())
    case "SeasonStamp": AnyView(SeasonStampPage())
    case "RadioTaisoCard": AnyView(RadioTaisoCardPage())
    case "StampRally": AnyView(StampRallyPage())
    case "TeacherMarks": AnyView(TeacherMarksPage())
    default: nil
    }
  }
}

private struct NotReady: View {
  @Environment(\.tenseigo) private var ts
  let title: String
  let message: String

  var body: some View {
    ScrollView {
      Text(message)
        .tenseigoText(ts.type.body)
        .foregroundStyle(ts.colors.textMuted)
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding(TenseigoSpace.s4)
    }
    .navigationTitle(title)
  }
}
