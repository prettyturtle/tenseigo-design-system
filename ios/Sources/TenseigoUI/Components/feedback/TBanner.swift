import SwiftUI

/// 화면 맨 위에 걸리는 띠 알림 — 앱 전체의 지속되는 상태(오프라인 · 점검 예정 · 계절 이벤트)를 말한다. 스스로 사라지지 않고, 닫기는 부모가 정한다.
/// 화면 맨 위 VStack 의 첫 줄(또는 `.safeAreaInset(edge: .top)`)에 둔다. `open` 을 바꾸면 띠가 제 곡선으로 여닫히고 아래 내용도 함께 밀린다 — `withAnimation` 으로 감싸지 않아도 된다.
/// 잠깐 알리고 사라질 일은 Toast, 카드 · 폼 안의 지역 알림은 TInlineAlert.
public struct TBanner: View {
  /// accent 는 계절 이벤트 같은 반가운 소식
  public enum Tone: Sendable, CaseIterable {
    case info, accent, success, warning, danger

    var palette: AlertPalette {
      switch self {
      case .info: .info
      case .accent: .accent
      case .success: .success
      case .warning: .warning
      case .danger: .danger
      }
    }
  }

  private let open: Bool
  private let tone: Tone
  private let icon: TIcon?
  private let showsIcon: Bool
  private let title: String?
  private let text: String?
  private let onDismiss: (() -> Void)?
  private let action: AnyView?
  // 화면에 그리는 열림 — open 을 따라가되 움직임은 이 값에만 건다(open 을 읽는 앱의 다른 뷰까지 움직이지 않게)
  @State private var shown: Bool
  @Environment(\.tenseigo) private var ts
  @Environment(\.dynamicTypeSize) private var dynamicTypeSize
  @Environment(\.legibilityWeight) private var legibility

  /// `title` 은 굵은 앞부분, `text` 는 문장. `onDismiss` 를 주면 닫기(×)가 생긴다. `showsIcon: false` 면 아이콘 없이
  public init(open: Bool = true, tone: Tone = .info, icon: TIcon? = nil, showsIcon: Bool = true, title: String? = nil, text: String? = nil, onDismiss: (() -> Void)? = nil) {
    self.init(open: open, tone: tone, icon: icon, showsIcon: showsIcon, title: title, text: text, onDismiss: onDismiss, action: nil)
  }

  /// 버튼 하나를 붙인 꼴 — 오른쪽(좁으면 아래 줄)
  public init(
    open: Bool = true,
    tone: Tone = .info,
    icon: TIcon? = nil,
    showsIcon: Bool = true,
    title: String? = nil,
    text: String? = nil,
    onDismiss: (() -> Void)? = nil,
    @ViewBuilder action: () -> some View
  ) {
    self.init(open: open, tone: tone, icon: icon, showsIcon: showsIcon, title: title, text: text, onDismiss: onDismiss, action: AnyView(action()))
  }

  private init(open: Bool, tone: Tone, icon: TIcon?, showsIcon: Bool, title: String?, text: String?, onDismiss: (() -> Void)?, action: AnyView?) {
    self.open = open
    self.tone = tone
    self.icon = icon
    self.showsIcon = showsIcon
    self.title = title
    self.text = text
    self.onDismiss = onDismiss
    self.action = action
    _shown = State(initialValue: open)
  }

  public var body: some View {
    let reduce = ts.reduceMotion
    VStack(spacing: 0) {
      if shown {
        band.transition(reduce ? .opacity : .opacity.combined(with: .move(edge: .top)))
      }
    }
    .clipped()
    .onChange(of: open) { was, now in
      // 앱이 withAnimation 으로 감싸도 띠와 아래 내용은 띠의 곡선으로
      withAnimation(reduce ? TenseigoEase.standard(TenseigoDuration.base) : TenseigoEase.emphasized(TenseigoDuration.base)) { shown = now }
      guard now, !was else { return }
      var spoken = AttributedString([title, text].compactMap(\.self).joined(separator: " "))
      spoken.accessibilitySpeechAnnouncementPriority = tone == .danger ? .high : .low
      AccessibilityNotification.Announcement(spoken).post()
    }
    .sensoryFeedback(trigger: open) { was, now in !was && now && tone == .danger ? TenseigoHaptic.error.feedback : nil }
  }

  private var band: some View {
    let look = tone.palette.look(in: ts.colors)
    return BannerRow(spacing: TenseigoSpace.s3, minMessageWidth: TenseigoSpace.s16 * 3) {
      if showsIcon {
        (icon ?? TIcon(look.glyph)).size(.md).foregroundStyle(look.accent)
      }
      message(accent: look.accent).layoutValue(key: BannerFlexible.self, value: true)
      if action != nil || onDismiss != nil {
        HStack(spacing: TenseigoSpace.s1) {
          action
          if let onDismiss { TIconButton(ts.messages.ui.dismiss, icon: .x, size: .sm, action: onDismiss) }
        }
      }
    }
    .foregroundStyle(ts.colors.text)
    .padding(.vertical, TenseigoSpace.s2)
    .padding(.leading, TenseigoSpace.s4)
    .padding(.trailing, TenseigoSpace.s2)
    .frame(maxWidth: TenseigoBreakpoint.xl)
    .frame(maxWidth: .infinity)
    .background(look.box)
    .accessibilityElement(children: .contain)
  }

  /// 굵은 제목 + 문장을 한 글로 이어 줄바꿈이 자연스럽게. 굵은 앞부분도 .tenseigoText 와 같은 계산(큰 글자 · 「굵은 글씨」 설정)을 거친다
  private func message(accent: Color) -> some View {
    let m = TenseigoTextMetrics(ts.type.label, family: .sans, dynamicTypeSize: dynamicTypeSize, weight: .semibold, legibility: legibility)
    let bold = Font(m.font as CTFont)
    var line = Text(verbatim: "")
    if let title { line = line + Text(title + (text == nil ? "" : " ")).font(bold).foregroundStyle(tone == .info ? ts.colors.text : accent) }
    if let text { line = line + Text(text) }
    return line.tenseigoText(ts.type.label, weight: .regular)
  }
}

/// 띠의 한 줄 — 아이콘 · 문장 · 버튼. 문장이 최소 폭을 못 받으면 버튼을 아래 줄로 내린다(웹 flex-wrap · basis-48)
struct BannerRow: Layout {
  let spacing: CGFloat
  let minMessageWidth: CGFloat

  /// 버튼을 같은 줄에 둘 수 있는지 — 문장 몫이 최소 폭 이상이면
  static func fitsOneLine(width: CGFloat, fixed: CGFloat, count: Int, spacing: CGFloat, minMessage: CGFloat) -> Bool {
    width - fixed - spacing * CGFloat(max(0, count - 1)) >= minMessage
  }

  private func split(_ subviews: Subviews) -> (message: Int?, fixed: [Int]) {
    let message = subviews.indices.first { subviews[$0][BannerFlexible.self] }
    return (message, subviews.indices.filter { $0 != message })
  }

  func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize {
    let width = proposal.width ?? .infinity
    return place(subviews, width: width, origin: .zero, commit: false)
  }

  func placeSubviews(in bounds: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
    _ = place(subviews, width: bounds.width, origin: bounds.origin, commit: true)
  }

  /// 놓을 자리를 계산하고(commit 이면 실제로 놓고) 전체 크기를 돌려준다
  private func place(_ subviews: Subviews, width: CGFloat, origin: CGPoint, commit: Bool) -> CGSize {
    let (messageIndex, fixed) = split(subviews)
    let sizes = subviews.map { $0.sizeThatFits(.unspecified) }
    let lead = fixed.filter { messageIndex == nil || $0 < messageIndex! }
    let trail = fixed.filter { messageIndex != nil && $0 > messageIndex! }
    let fixedWidth = fixed.map { sizes[$0].width }.reduce(0, +)
    let one = Self.fitsOneLine(width: width, fixed: fixedWidth, count: subviews.count, spacing: spacing, minMessage: minMessageWidth)
    // 첫 줄: 앞(아이콘) · 문장 · (한 줄이면) 뒤(버튼)
    let firstFixed = (one ? fixed : lead).map { sizes[$0].width }.reduce(0, +)
    let firstCount = (one ? fixed.count : lead.count) + (messageIndex == nil ? 0 : 1)
    let messageWidth = width.isFinite ? max(0, width - firstFixed - spacing * CGFloat(max(0, firstCount - 1))) : (messageIndex.map { sizes[$0].width } ?? 0)
    let messageSize = messageIndex.map { subviews[$0].sizeThatFits(ProposedViewSize(width: messageWidth, height: nil)) } ?? .zero
    let firstRow = (one ? fixed : lead).map { sizes[$0].height } + [messageSize.height]
    let rowHeight = firstRow.max() ?? 0
    var x = origin.x
    func put(_ i: Int, _ size: CGSize, y: CGFloat, height: CGFloat) {
      if commit { subviews[i].place(at: CGPoint(x: x, y: y + height / 2), anchor: .leading, proposal: ProposedViewSize(size)) }
      x += size.width + spacing
    }
    for i in subviews.indices where one || !trail.contains(i) {
      put(i, i == messageIndex ? CGSize(width: messageWidth, height: messageSize.height) : sizes[i], y: origin.y, height: rowHeight)
    }
    var height = rowHeight
    if !one, !trail.isEmpty {
      // 둘째 줄: 버튼을 문장 시작점에 맞춘다
      let secondHeight = trail.map { sizes[$0].height }.max() ?? 0
      x = origin.x + lead.map { sizes[$0].width + spacing }.reduce(0, +)
      for i in trail { put(i, sizes[i], y: origin.y + rowHeight + TenseigoSpace.s2, height: secondHeight) }
      height += TenseigoSpace.s2 + secondHeight
    }
    let usedWidth = width.isFinite ? width : x - origin.x - spacing
    return CGSize(width: usedWidth, height: height)
  }
}

/// BannerRow 에서 남는 폭을 받는 칸(문장)
struct BannerFlexible: LayoutValueKey {
  static let defaultValue = false
}
