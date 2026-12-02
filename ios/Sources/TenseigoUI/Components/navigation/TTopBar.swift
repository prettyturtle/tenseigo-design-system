import SwiftUI

/// 앱 화면 위 막대 — 뒤로 · 제목 · 동작. 높이 56 은 최소라 큰 글자에서 함께 높아지고, 제목은 한 줄 줄임표(전체 이름은 읽힌다).
/// 바탕은 위 안전 영역(상태 표시줄)까지 칠하고, 내용이 밑으로 들어가면(`scrolled`) 아래 선이 서서히 나타난다. TAppScreen 의 top 에 두면 scrolled 를 화면이 정한다.
/// 큰 제목(스크롤하면 막대 제목으로 접힘)은 시스템 `.navigationBarTitleDisplayMode(.large)` 를 쓴다.
public struct TTopBar<Leading: View, Center: View, Actions: View>: View {
  private let title: String
  private let subtitle: String?
  private let scrolled: Bool?
  private let onBack: (() -> Void)?
  private let backLabel: String?
  private let align: TTopBarAlign
  private let safeArea: Bool
  private let titleAs: AccessibilityHeadingLevel
  private let leading: Leading
  private let center: Center
  private let actions: Actions
  @Environment(\.tenseigo) private var ts
  @Environment(\.tAppScreenScrolled) private var screenScrolled

  /// `onBack` 을 주면 왼쪽에 뒤로 버튼(이름 기본 「뒤로」), 아니면 `leading`(홈의 아바타 등). `scrolled` 를 비우면 감싼 TAppScreen 의 스크롤을 따른다
  // 뒤 클로저가 있으면 가운데 내용을 받는 init 이 이기게 — 이 init 은 뒤 클로저를 leading 칸으로 읽는다
  @_disfavoredOverload
  public init(
    title: String,
    subtitle: String? = nil,
    scrolled: Bool? = nil,
    onBack: (() -> Void)? = nil,
    backLabel: String? = nil,
    align: TTopBarAlign = .center,
    safeArea: Bool = true,
    titleAs: AccessibilityHeadingLevel = .h1,
    @ViewBuilder leading: () -> Leading = { EmptyView() },
    @ViewBuilder actions: () -> Actions = { EmptyView() }
  ) where Center == EmptyView {
    self.init(title, subtitle, scrolled, onBack, backLabel, align, safeArea, titleAs, leading(), EmptyView(), actions())
  }

  /// 제목 자리에 다른 내용(학습 중 진행 점 등) — 막대 제목 · 부제는 보이지 않고 제목은 읽어 주기만 한다
  // 가운데 내용은 기본값 없이 받는다 — 뒤 클로저가 앞의 기본값 있는 leading 칸으로 가지 않게
  public init(
    title: String,
    scrolled: Bool? = nil,
    onBack: (() -> Void)? = nil,
    backLabel: String? = nil,
    align: TTopBarAlign = .center,
    safeArea: Bool = true,
    titleAs: AccessibilityHeadingLevel = .h1,
    @ViewBuilder leading: () -> Leading = { EmptyView() },
    @ViewBuilder center: () -> Center,
    @ViewBuilder actions: () -> Actions = { EmptyView() }
  ) {
    self.init(title, nil, scrolled, onBack, backLabel, align, safeArea, titleAs, leading(), center(), actions())
  }

  private init(
    _ title: String, _ subtitle: String?, _ scrolled: Bool?, _ onBack: (() -> Void)?, _ backLabel: String?, _ align: TTopBarAlign, _ safeArea: Bool,
    _ titleAs: AccessibilityHeadingLevel, _ leading: Leading, _ center: Center, _ actions: Actions
  ) {
    self.title = title
    self.subtitle = subtitle
    self.scrolled = scrolled
    self.onBack = onBack
    self.backLabel = backLabel
    self.align = align
    self.safeArea = safeArea
    self.titleAs = titleAs
    self.leading = leading
    self.center = center
    self.actions = actions
  }

  public var body: some View {
    let line = scrolled ?? screenScrolled
    TopBarLayout(align: align, gap: TenseigoSpace.s1, startInset: Self.titleStartInset(align: align, hasBack: onBack != nil)) {
      HStack(spacing: TenseigoSpace.s1) {
        if let onBack {
          TIconButton(backLabel ?? ts.messages.ui.back, icon: TIcon(.chevronLeft), action: onBack)
        } else {
          leading
        }
      }
      titleBlock
      HStack(spacing: TenseigoSpace.s1) { actions }
    }
    .padding(.horizontal, TenseigoSpace.s2)
    .frame(minHeight: TenseigoComponent.TopBar.height)
    .foregroundStyle(ts.colors.text)
    .overlay(alignment: .bottom) {
      Rectangle().fill(ts.colors.border).frame(height: 1)
        .opacity(line ? 1 : 0)
        .animation(TenseigoEase.standard(TenseigoDuration.base), value: line)
    }
    .background(ts.colors.surface, ignoresSafeAreaEdges: safeArea ? .top : [])
    .accessibilityElement(children: .contain)
  }

  @ViewBuilder private var titleBlock: some View {
    if Center.self != EmptyView.self {
      HStack(spacing: 0) {
        // 보이는 제목 대신 둔 내용 — 제목은 읽어 주기만 한다
        Color.clear.frame(width: 1, height: 1)
          .accessibilityElement()
          .accessibilityLabel(title)
          .accessibilityAddTraits(.isHeader)
          .accessibilityHeading(titleAs)
        center
      }
    } else {
      VStack(alignment: align == .center ? .center : .leading, spacing: 0) {
        Text(title)
          .tenseigoText(ts.type.body, weight: .semibold)
          .lineLimit(1)
          .accessibilityAddTraits(.isHeader)
          .accessibilityHeading(titleAs)
        if let subtitle {
          Text(subtitle).tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted).lineLimit(1)
        }
      }
      .padding(.vertical, TenseigoSpace.s1)
    }
  }

  /// 왼쪽 정렬 제목의 앞 여백 — 뒤로 버튼은 버튼 자체 여백이 있어 0, 아바타 같은 앞 칸 · 빈 앞 칸은 글과 붙어 보이지 않게 space.2 더(gap 과 합쳐 12)
  nonisolated static func titleStartInset(align: TTopBarAlign, hasBack: Bool) -> CGFloat {
    align == .start && !hasBack ? TenseigoSpace.s2 : 0
  }
}

/// TTopBar 제목 정렬 — 가운데(양옆 칸과 겹치지 않음) · 왼쪽
public enum TTopBarAlign: Sendable, CaseIterable {
  case center, start
}

extension EnvironmentValues {
  /// TAppScreen 의 본문이 밑으로 스크롤됐는가 — 그 top 에 둔 TTopBar 가 아래 선을 그린다
  @Entry var tAppScreenScrolled = false
}

/// 막대 세 칸 — 앞 · 제목 · 동작. 가운데 정렬이면 제목을 화면 진짜 가운데에 두되 양옆 칸 중 넓은 쪽만큼 비켜 겹치지 않게 줄인다(웹 1fr · 제목 · 1fr)
struct TopBarLayout: Layout {
  let align: TTopBarAlign
  let gap: CGFloat
  let startInset: CGFloat

  func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize {
    guard subviews.count == 3 else { return .zero }
    let width = proposal.width ?? subviews.map { $0.sizeThatFits(.unspecified).width }.reduce(0, +)
    let f = frames(width: width, subviews: subviews)
    return CGSize(width: width, height: f.map(\.height).max() ?? 0)
  }

  func placeSubviews(in bounds: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
    guard subviews.count == 3 else { return }
    let f = frames(width: bounds.width, subviews: subviews)
    for (i, r) in f.enumerated() {
      subviews[i].place(
        at: CGPoint(x: bounds.minX + r.minX, y: bounds.minY + (bounds.height - r.height) / 2),
        proposal: ProposedViewSize(width: r.width, height: nil)
      )
    }
  }

  /// 칸마다 가로 자리 · 높이
  private func frames(width: CGFloat, subviews: Subviews) -> [CGRect] {
    let lead = subviews[0].sizeThatFits(.unspecified)
    let act = subviews[2].sizeThatFits(.unspecified)
    let slot = Self.titleSlot(width: width, lead: lead.width, actions: act.width, gap: gap, align: align, startInset: startInset)
    let title = subviews[1].sizeThatFits(ProposedViewSize(width: slot.width, height: nil))
    let titleX = align == .center ? slot.minX + (slot.width - title.width) / 2 : slot.minX
    return [
      CGRect(x: 0, y: 0, width: lead.width, height: lead.height),
      CGRect(x: titleX, y: 0, width: min(title.width, slot.width), height: title.height),
      CGRect(x: width - act.width, y: 0, width: act.width, height: act.height),
    ]
  }

  /// 제목이 쓸 수 있는 가로 칸 — 가운데 정렬은 넓은 쪽 칸만큼 양쪽을 똑같이 비운다
  nonisolated static func titleSlot(width: CGFloat, lead: CGFloat, actions: CGFloat, gap: CGFloat, align: TTopBarAlign, startInset: CGFloat) -> (minX: CGFloat, width: CGFloat) {
    switch align {
    case .center:
      let side = max(lead, actions) + (max(lead, actions) > 0 ? gap : 0)
      return (side, max(0, width - side * 2))
    case .start:
      let start = lead + (lead > 0 ? gap : 0) + startInset
      let end = actions + (actions > 0 ? gap : 0)
      return (start, max(0, width - start - end))
    }
  }
}
