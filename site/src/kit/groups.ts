import type { CategoryId } from './types.ts';

/**
 * 옆 메뉴에서 한 분류 안을 다시 나누는 작은 묶음 — 페이지가 30개 넘는 분류에서 추가한 순서대로 섞이지 않게 한다.
 * 묶음 안은 이 목록에 적은 순서. 여기 없는 새 페이지는 그 분류의 맨 끝 「그 밖」 묶음에 모이므로, 페이지를 더하면 여기에도 적는다.
 * iOS 카탈로그 앱도 이 묶음을 쓴다 — 고치면 `pnpm --filter @tenseigo/ui ios-catalog` 를 다시 돌린다.
 */
export interface PageGroup {
  label: string;
  titles: readonly string[];
}

export const PAGE_GROUPS: Partial<Record<CategoryId, readonly PageGroup[]>> = {
  actions: [
    { label: '버튼', titles: ['Button', 'IconButton', 'SplitButton', 'ButtonGroup', 'Toolbar', 'BottomCTA'] },
    { label: '특정 일', titles: ['Link', 'CopyButton', 'FileTrigger', 'SocialButton'] },
  ],
  inputs: [
    { label: '글자', titles: ['Field', 'TextField', 'PhoneField', 'TagInput', 'MentionInput', 'InlineEdit'] },
    { label: '고르기', titles: ['Select', 'Combobox', 'MultiSelect', 'Cascader', 'TreeSelect', 'LanguageSelect', 'SegmentedControl', 'Chip', 'SwatchPicker', 'WheelPicker'] },
    { label: '체크 · 켜고 끄기', titles: ['Checkbox', 'CheckboxGroup', 'Radio', 'Switch', 'Agreement'] },
    { label: '숫자 · 범위', titles: ['NumberStepper', 'Slider', 'RangeSlider', 'Rating'] },
    { label: '날짜 · 시각', titles: ['DatePicker', 'Calendar', 'TimePicker'] },
    { label: '그림', titles: ['ImageCropper', 'SignaturePad', 'PhotoAttach'] },
  ],
  feedback: [
    { label: '알림', titles: ['Toast', 'Banner', 'InlineAlert', 'ErrorSummary', 'NotificationCenter', 'announce'] },
    { label: '기다림 · 진행', titles: ['Spinner', 'Skeleton', 'Progress', 'Gauge', 'TopProgress', 'LoadingOverlay'] },
    { label: '표시', titles: ['Badge', 'Indicator', 'AiLabel'] },
    { label: '빈 화면 · 결과', titles: ['EmptyState', 'Result'] },
    { label: '장식', titles: ['SeasonParticles'] },
  ],
  overlays: [
    { label: '창', titles: ['Dialog', 'Sheet', 'ActionSheet', 'Lightbox'] },
    { label: '떠 있는 칸', titles: ['Popover', 'Menu', 'ContextMenu', 'Tooltip', 'HelpTip', 'HoverCard'] },
    { label: '안내', titles: ['Tour'] },
  ],
  navigation: [
    { label: '화면 틀', titles: ['AppScreen', 'ScreenStack', 'TopBar', 'ScreenTop', 'TabBar', 'Sidebar'] },
    { label: '화면 안 이동', titles: ['Tabs', 'Breadcrumb', 'Pagination', 'TableOfContents', 'IndexBar', 'BackToTop', 'SkipLink'] },
    { label: '단계', titles: ['Steps', 'Wizard'] },
  ],
  'data-display': [
    { label: '기본', titles: ['Card', 'List', 'Divider', 'Accordion', 'Tag', 'TagGroup', 'Kbd'] },
    { label: '사람 · 그림', titles: ['Avatar', 'AvatarGroup', 'Image', 'Carousel', 'DeviceFrame', 'QRCode'] },
    { label: '글', titles: ['Prose', 'Highlight', 'Truncate', 'CodeBlock', 'ScrollFog'] },
    { label: '목록 · 표', titles: ['DescriptionList', 'Table', 'Tree', 'JsonViewer', 'Checklist', 'Timeline', 'SwipeActions', 'PullToRefresh', 'LoadMore'] },
    { label: '숫자 · 시간', titles: ['RollingNumber', 'Countdown', 'Stopwatch', 'RelativeTime', 'CalendarHeatmap', 'EventCalendar', 'RadarChart'] },
    { label: '쇼핑 · 소통', titles: ['Price', 'CommentThread'] },
  ],
  learning: [
    { label: '대사 · 글자', titles: ['SpeakerBubble', 'TypewriterText', 'RubyText', 'PitchAccent', 'CharacterReaction'] },
    { label: '문제 풀기', titles: ['ChoiceCard', 'WordTile', 'AnswerLine', 'KanaCard', 'KanaKeypad', 'MatchPairs', 'StrokeTrace', 'Flashcard', 'FeedbackSheet', 'ProgressDots'] },
    { label: '소리 · 말하기', titles: ['AudioButton', 'MicButton', 'SpeechResult'] },
    { label: '대화', titles: ['ChatThread', 'ChatComposer'] },
    { label: '어휘', titles: ['WordEntry'] },
    { label: '성장 · 기록', titles: ['TimelineSlot', 'DailySchedule', 'StreakCounter', 'ReportCard', 'LevelUp', 'Stamp', 'StickerBook', 'ShareCard'] },
    { label: '인물', titles: ['CharacterCard', 'BondHearts'] },
  ],
  marketing: [
    { label: '틀', titles: ['Brand', 'SiteHeader', 'Footer'] },
    { label: '첫 화면 · 소개', titles: ['Hero', 'RotatingWords', 'FeatureCard', 'VideoDialog', 'Marquee', 'Testimonial'] },
    { label: '요금 · 가입', titles: ['PricingCard', 'CTABand', 'AppStoreBadges', 'FAQ'] },
  ],
  backoffice: [
    { label: '화면 틀', titles: ['화면 본보기', 'AdminShell', 'PageHeader', 'Resizable', 'CommandPalette', 'UiTextProvider'] },
    { label: '표 · 목록', titles: ['DataTable', 'TreeTable', 'EditableGrid', 'FilterBar', 'QueryBuilder', 'TransferList', 'SortableList', 'Kanban', 'StatusBadge'] },
    { label: '편집 · 저장', titles: ['FormSection', 'SaveStatus', 'SaveBar', 'RichTextEditor', 'DateRangePicker', 'DialogueLineEditor'] },
    { label: '검수 · 기록', titles: ['ReviewThread', 'ProblemsPanel', 'VersionHistory', 'AuditLog', 'ContentDiff'] },
    { label: '파일 · 소리', titles: ['FileDropzone', 'FileList', 'AudioClipPlayer'] },
    { label: '통계', titles: ['StatCard', 'Charts', 'BarList', 'FunnelChart', 'SegmentBar', 'HeatmapGrid', 'ScatterChart', 'UptimeBars', 'ScheduleTimeline'] },
  ],
};

export interface GroupedPages<P> {
  label: string | null;
  pages: P[];
}

/** 분류 안 페이지를 묶음으로 — 묶음 정의가 없는 분류는 묶음 하나(이름 없음). 비어 있는 묶음은 뺀다 */
export function groupPages<P extends { meta: { title: string } }>(category: CategoryId, pages: readonly P[]): GroupedPages<P>[] {
  const defs = PAGE_GROUPS[category];
  if (!defs) return [{ label: null, pages: [...pages] }];
  const byTitle = new Map(pages.map((p) => [p.meta.title, p]));
  const used = new Set<string>();
  const out: GroupedPages<P>[] = defs.map((g) => ({
    label: g.label,
    pages: g.titles.flatMap((t) => {
      const p = byTitle.get(t);
      if (!p) return [];
      used.add(t);
      return [p];
    }),
  }));
  const rest = pages.filter((p) => !used.has(p.meta.title));
  if (rest.length) out.push({ label: '그 밖', pages: rest });
  return out.filter((g) => g.pages.length > 0);
}
