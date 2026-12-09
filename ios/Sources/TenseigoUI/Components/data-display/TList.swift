import SwiftUI

/// 한 줄씩 쌓는 목록(설정 · 단어장 · 장면 목록). inset 은 둥근 면 위에 묶고, plain 은 면 없이 가장자리까지.
/// 스크롤하지 않는 묶음이라 화면(ScrollView) · 카드 안 어디에나 둔다. 줄 사이 선은 글자 시작점부터 긋는다.
/// 밀어서 동작(`.swipeActions`) · 당겨서 새로고침(`.refreshable`)이 필요한 화면은 시스템 `List { TListItem(…) }.listStyle(.plain)` 에 같은 줄을 넣는다 — 줄이 시스템 선 · 바탕을 토큰으로 맞춘다.
public struct TList<Content: View>: View {
  /// inset = 둥근 면 위에 묶음 · plain = 면 없이 가장자리까지
  public enum Variant: Sendable, CaseIterable {
    case inset, plain
  }

  private let header: String?
  private let footer: String?
  private let variant: Variant
  private let content: Content
  @Environment(\.tenseigo) private var ts

  public init(header: String? = nil, footer: String? = nil, variant: Variant = .inset, @ViewBuilder content: () -> Content) {
    self.header = header
    self.footer = footer
    self.variant = variant
    self.content = content()
  }

  public var body: some View {
    VStack(alignment: .leading, spacing: 0) {
      if let header {
        Text(header)
          .tenseigoText(ts.type.caption, weight: .semibold)
          .foregroundStyle(ts.colors.textSubtle)
          .padding(.horizontal, TenseigoSpace.s4)
          .padding(.bottom, TenseigoSpace.s2)
          .accessibilityAddTraits(.isHeader)
      }
      rows
      if let footer {
        Text(footer)
          .tenseigoText(ts.type.caption)
          .foregroundStyle(ts.colors.textMuted)
          .padding(.horizontal, TenseigoSpace.s4)
          .padding(.top, TenseigoSpace.s2)
      }
    }
    .frame(maxWidth: .infinity, alignment: .leading)
  }

  @ViewBuilder private var rows: some View {
    let stack = VStack(spacing: 0) { content }
      .environment(\.tListDrawsSeparators, true)
      // 줄마다 아래 선을 긋고, 마지막 줄의 선(묶음 맨 아래 1)만 잘라 낸다 — 컨테이너는 줄 수를 모른다
      .padding(.bottom, -1)
      .clipped()
      .accessibilityElement(children: .contain)
    switch variant {
    case .inset:
      let shape = RoundedRectangle(cornerRadius: TenseigoRadius.lg)
      stack
        .background(ts.colors.surface, in: shape)
        .clipShape(shape)
        .overlay { shape.strokeBorder(ts.colors.border, lineWidth: 1) }
    case .plain:
      stack
    }
  }
}

extension EnvironmentValues {
  /// TList 안이면 줄이 스스로 아래 선을 긋는다. 시스템 List 안이면 시스템 선을 쓴다(줄이 색 · 시작점만 맞춘다)
  @Entry var tListDrawsSeparators = false
}

/// 목록 한 줄 — 앞 칸 · 제목 · 설명 · 뒤 칸 · ›. 액션을 주면 줄 전체가 버튼이 되어 눌리는 동안 바탕이 surface2(크기 그대로).
/// 눌리는 줄 안(trailing)에는 다른 버튼을 두지 않는다 — 따로 눌리는 단추는 `trailingAction` 으로 줄 옆에 나란히 둔다.
/// 줄 높이 48 은 최소라 큰 글자에서 늘어난다. 비활성은 `disabled: true` 또는 `.disabled(true)`.
/// 뒤 칸을 `Text` 하나로 주면 값으로 보고, 줄에 다 들어가지 않으면 한 줄로 끝을 말줄임한다 — 제목은 가장 긴 어절(줄 폭의 절반까지) 아래로 좁아지지 않고 › 는 늘 다 보인다.
/// `Text` 를 돌려주는 글 수식어(bold · font 등)를 단 값도 줄인다. 다른 뷰로 감싸거나(HStack · padding 등) 부품을 주면 줄이지 않는다.
public struct TListItem<Leading: View, Description: View, Trailing: View, TrailingAction: View>: View {
  private let title: String
  /// 글자 하나로 안 되는 제목(쌓인 줄 등) — 패키지 안 부품만 쓴다
  private var titleView: AnyView?
  private let description: Description?
  /// 글자로 받은 설명 — 제목 칸의 최소 폭(가장 긴 어절)에 함께 넣는다. 직접 그린 설명은 잴 수 없어 제목만 본다
  private var descriptionText: String?
  private let leading: Leading
  private let trailing: Trailing
  private let trailingAction: TrailingAction
  private let chevron: Bool
  private let selected: Bool
  private let destructive: Bool
  private let disabled: Bool
  private let action: (() -> Void)?
  @Environment(\.tenseigo) private var ts
  @Environment(\.isEnabled) private var isEnabled
  @Environment(\.tListDrawsSeparators) private var drawsSeparator

  /// 보이기만 하는 줄. 설명은 글자
  public init(
    _ title: String,
    description: String? = nil,
    @ViewBuilder leading: () -> Leading = { EmptyView() },
    @ViewBuilder trailing: () -> Trailing = { EmptyView() },
    chevron: Bool = false,
    @ViewBuilder trailingAction: () -> TrailingAction = { EmptyView() },
    selected: Bool = false,
    destructive: Bool = false,
    disabled: Bool = false
  ) where Description == Text {
    self.init(title, description.map(Text.init), leading(), trailing(), trailingAction(), chevron, selected, destructive, disabled, nil)
    descriptionText = description
  }

  /// 보이기만 하는 줄. 설명은 직접 그린 한 줄(「작성자 · 지난 시간」 · 가격 등)
  public init(
    _ title: String,
    @ViewBuilder description: () -> Description,
    @ViewBuilder leading: () -> Leading = { EmptyView() },
    @ViewBuilder trailing: () -> Trailing = { EmptyView() },
    chevron: Bool = false,
    @ViewBuilder trailingAction: () -> TrailingAction = { EmptyView() },
    selected: Bool = false,
    destructive: Bool = false,
    disabled: Bool = false
  ) {
    self.init(title, description(), leading(), trailing(), trailingAction(), chevron, selected, destructive, disabled, nil)
  }

  /// 줄 전체가 버튼. 설명은 글자
  public init(
    _ title: String,
    description: String? = nil,
    @ViewBuilder leading: () -> Leading = { EmptyView() },
    @ViewBuilder trailing: () -> Trailing = { EmptyView() },
    chevron: Bool = false,
    @ViewBuilder trailingAction: () -> TrailingAction = { EmptyView() },
    selected: Bool = false,
    destructive: Bool = false,
    disabled: Bool = false,
    action: @escaping () -> Void
  ) where Description == Text {
    self.init(title, description.map(Text.init), leading(), trailing(), trailingAction(), chevron, selected, destructive, disabled, action)
    descriptionText = description
  }

  /// 줄 전체가 버튼. 설명은 직접 그린 한 줄
  public init(
    _ title: String,
    @ViewBuilder description: () -> Description,
    @ViewBuilder leading: () -> Leading = { EmptyView() },
    @ViewBuilder trailing: () -> Trailing = { EmptyView() },
    chevron: Bool = false,
    @ViewBuilder trailingAction: () -> TrailingAction = { EmptyView() },
    selected: Bool = false,
    destructive: Bool = false,
    disabled: Bool = false,
    action: @escaping () -> Void
  ) {
    self.init(title, description(), leading(), trailing(), trailingAction(), chevron, selected, destructive, disabled, action)
  }

  private init(
    _ title: String, _ description: Description?, _ leading: Leading, _ trailing: Trailing, _ trailingAction: TrailingAction,
    _ chevron: Bool, _ selected: Bool, _ destructive: Bool, _ disabled: Bool, _ action: (() -> Void)?
  ) {
    self.title = title
    self.description = description
    self.leading = leading
    self.trailing = trailing
    self.trailingAction = trailingAction
    self.chevron = chevron
    self.selected = selected
    self.destructive = destructive
    self.disabled = disabled
    self.action = action
  }

  /// 제목 칸을 직접 그린다 — TWordEntry 의 일본어가 아닌 표현처럼 제목이 여러 줄로 쌓일 때. 이때 첫 인자 글자는 그리지 않는다
  func titleContent(_ view: some View) -> Self {
    var copy = self
    copy.titleView = AnyView(view)
    return copy
  }

  private var hasLeading: Bool { Leading.self != EmptyView.self }
  private var hasTrailing: Bool { Trailing.self != EmptyView.self }
  private var hasAction: Bool { TrailingAction.self != EmptyView.self }

  public var body: some View {
    let m = TListRules.metrics(hasLeading: hasLeading, hasTrailingAction: hasAction)
    let off = disabled || !isEnabled
    HStack(spacing: 0) {
      // 흐림은 꺼진 쪽에만 — disabled 는 줄만 끄므로 옆 단추(trailingAction)는 바깥이 꺼졌을 때만 흐리게(웹과 같다, 흐린데 눌리는 일이 없게)
      Group {
        if let action {
          Button(action: action) { row(m) }
            .buttonStyle(ListRowPressStyle())
            .disabled(disabled)
            .tenseigoFocusRing()
            .accessibilityAddTraits(selected ? .isSelected : [])
        } else {
          row(m)
            .accessibilityElement(children: .combine)
            .accessibilityAddTraits(selected ? .isSelected : [])
        }
      }
      .opacity(off ? TenseigoState.disabled : 1)
      if hasAction {
        trailingAction
          .opacity(isEnabled ? 1 : TenseigoState.disabled)
          .padding(.trailing, TenseigoSpace.s4)
          .frame(maxHeight: .infinity)
          .overlay(alignment: .bottom) { separator }
      }
    }
    .background(selected ? ts.colors.accentSoft : .clear)
    .fixedSize(horizontal: false, vertical: true)
    // 시스템 List 안에 넣었을 때 — 여백은 줄이 직접 두고, 바탕 · 선 색을 토큰으로
    .listRowInsets(EdgeInsets())
    .listRowBackground(selected ? ts.colors.accentSoft : ts.colors.surface)
    .listRowSeparatorTint(ts.colors.border)
  }

  private func row(_ m: TListRules.Metrics) -> some View {
    HStack(spacing: 0) {
      if hasLeading {
        leading
          .foregroundStyle(destructive ? ts.colors.danger : ts.colors.textMuted)
          .padding(.leading, TenseigoSpace.s4)
          .padding(.vertical, TenseigoSpace.s3)
      }
      columns
      .padding(.vertical, TenseigoSpace.s3)
      .frame(minHeight: TenseigoComponent.List.minHeight)
      .padding(.trailing, m.trailing)
      .overlay(alignment: .bottom) { separator }
      .padding(.leading, m.textLeading)
    }
    .frame(maxWidth: .infinity, alignment: .leading)
    .contentShape(Rectangle())
  }

  /// 뒤 칸이 글자(Text) 하나면 값으로 보고 칸이 모자랄 때 말줄임한다 — 부품(태그 · 스위치 · 배지)이나 다른 뷰로 감싼 글은 전처럼 줄이지 않는다
  private var truncatesValue: Bool { Trailing.self == Text.self && titleView == nil }

  /// 제목 · 설명 · 뒤 칸 · ›
  @ViewBuilder private var columns: some View {
    if truncatesValue {
      TListValueRowLayout(spacing: TenseigoSpace.s3) {
        widestWordProbe
        titleColumn
        // 잘린 것은 보이는 모양뿐 — 화면 낭독기는 Text 의 글 전체를 읽는다
        trailing.modifier(InheritedText(style: ts.type.body, color: ts.colors.textMuted))
          .lineLimit(1)
          .truncationMode(.tail)
        if chevron { chevronIcon }
      }
    } else {
      HStack(spacing: TenseigoSpace.s3) {
        titleColumn
        if hasTrailing {
          // 큰 글자에서 자리가 모자라면 제목이 먼저 줄을 바꾼다 — 끝 칸(한 줄 태그 등)이 먼저 눌려 잘리지 않게
          trailing.modifier(InheritedText(style: ts.type.body, color: ts.colors.textMuted))
            .layoutPriority(1)
        }
        if chevron { chevronIcon }
      }
    }
  }

  private var titleColumn: some View {
    VStack(alignment: .leading, spacing: TenseigoSpace.s1) {
      if let titleView {
        titleView
      } else {
        Text(title).tenseigoText(ts.type.body)
          .foregroundStyle(destructive ? ts.colors.danger : ts.colors.text)
      }
      if let description {
        description.modifier(InheritedText(style: ts.type.caption, color: ts.colors.textMuted))
      }
    }
    .frame(maxWidth: .infinity, alignment: .leading)
    // 시스템 List 의 줄 사이 선도 글자 시작점부터
    .alignmentGuide(.listRowSeparatorLeading) { $0[.leading] }
  }

  /// 제목 칸의 가장 긴 어절 폭을 재는 숨은 글 — 어절마다 한 줄로 두면 가장 넓은 줄의 폭이 곧 그 값이다(제목 · 설명과 같은 글꼴 · 큰 글자 배율, 웹 min-width: auto 와 같이 설명 어절도 본다)
  private var widestWordProbe: some View {
    VStack(alignment: .leading, spacing: 0) {
      Text(TListRules.words(title).joined(separator: "\n"))
        .tenseigoText(ts.type.body)
        .lineLimit(nil)
      if let descriptionText {
        Text(TListRules.words(descriptionText).joined(separator: "\n"))
          .tenseigoText(ts.type.caption)
          .lineLimit(nil)
      }
    }
    .fixedSize()
    .hidden()
    .accessibilityHidden(true)
  }

  private var chevronIcon: some View {
    TIcon(.chevronRight, size: .md).foregroundStyle(ts.colors.textSubtle)
  }

  @ViewBuilder private var separator: some View {
    if drawsSeparator {
      Rectangle().fill(ts.colors.border).frame(height: 1)
    }
  }
}

/// 눌린 줄 — 크기는 그대로, 바탕만 surface2 로 바로(instant)
private struct ListRowPressStyle: ButtonStyle {
  @Environment(\.tenseigo) private var ts

  func makeBody(configuration: Configuration) -> some View {
    configuration.label
      .background(configuration.isPressed ? ts.colors.surface2 : .clear)
      .animation(TenseigoEase.standard(TenseigoDuration.instant), value: configuration.isPressed)
  }
}

/// 화면과 테스트가 같이 쓰는 규칙
enum TListRules {
  struct Metrics: Equatable {
    /// 글자 칸 왼쪽 — 앞 칸이 있으면 그 뒤 space.3, 없으면 줄 가장자리에서 space.4
    let textLeading: CGFloat
    /// 글자 칸 오른쪽 — 따로 눌리는 뒤 칸이 있으면 space.3(그 칸이 끝 여백을 가진다)
    let trailing: CGFloat
  }

  static func metrics(hasLeading: Bool, hasTrailingAction: Bool) -> Metrics {
    Metrics(textLeading: hasLeading ? TenseigoSpace.s3 : TenseigoSpace.s4, trailing: hasTrailingAction ? TenseigoSpace.s3 : TenseigoSpace.s4)
  }

  /// 글자 값 줄에서 제목 칸 · 값 칸이 나눠 받는 폭
  struct ValueSplit: Equatable {
    let title: CGFloat
    let value: CGFloat
  }

  /// 남는 폭은 제목이 먼저 받고(값은 제 폭 그대로), 모자라면 값이 줄되 제목은 min(가장 긴 어절, 줄 폭의 절반) 아래로 줄지 않는다.
  /// room = 줄 폭에서 › 와 칸 사이를 뺀 몫, rowWidth = 웹 w-1/2 의 기준인 줄 폭(› 포함)
  nonisolated static func valueSplit(room: CGFloat, rowWidth: CGFloat, valueIdeal: CGFloat, widestWord: CGFloat) -> ValueSplit {
    let room = max(0, room)
    let floor = min(widestWord, rowWidth / 2)
    let title = min(room, max(floor, room - valueIdeal))
    return ValueSplit(title: title, value: room - title)
  }

  /// 제목을 띄어쓰기로 나눈 어절 — 띄어쓰기 없는 일본어 제목은 통째로 한 어절(웹 word-break: keep-all)
  nonisolated static func words(_ title: String) -> [String] {
    title.split(whereSeparator: \.isWhitespace).map(String.init)
  }
}

/// 글자 값 줄 — 칸 순서는 숨은 어절 재기 · 제목 칸 · 값 · (›). 값 몫은 TListRules.valueSplit 이 정하고, 다 들어가면 HStack 과 같은 자리에 놓는다
struct TListValueRowLayout: Layout {
  let spacing: CGFloat

  func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize {
    columns(width: proposal.width, subviews: subviews).size
  }

  func placeSubviews(in bounds: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
    let c = columns(width: bounds.width, subviews: subviews)
    // 숨은 재기 칸은 그리지 않으니 자리만 준다
    subviews[0].place(at: bounds.origin, proposal: .unspecified)
    var x = bounds.minX
    for (i, w) in zip(subviews.indices.dropFirst(), c.widths) {
      // 다 들어가는 값은 폭을 정하지 않고 제 폭으로 — 소수점 반올림만큼 좁게 받아 말줄임되지 않게
      let free = i == 2 && w >= subviews[i].sizeThatFits(.unspecified).width
      subviews[i].place(at: CGPoint(x: x, y: bounds.midY), anchor: .leading, proposal: free ? .unspecified : ProposedViewSize(width: w, height: nil))
      x += w + spacing
    }
  }

  /// 재기 칸을 뺀 칸마다의 폭과 줄 크기 — 높이는 가장 높은 칸(세로 가운데 맞춤)
  private func columns(width proposed: CGFloat?, subviews: Subviews) -> (widths: [CGFloat], size: CGSize) {
    guard subviews.count >= 3 else { return ([], .zero) }
    let widestWord = subviews[0].sizeThatFits(.unspecified).width
    let valueIdeal = subviews[2].sizeThatFits(.unspecified).width
    let chevron = subviews.count > 3 ? subviews[3].sizeThatFits(.unspecified).width : nil
    let gaps = spacing * CGFloat(subviews.count - 2)
    let fixed = (chevron ?? 0) + gaps
    // 폭을 정하지 않고 물으면(이상적 크기) 제목도 제 폭 그대로
    let width = proposed.flatMap { $0.isFinite ? $0 : nil } ?? (subviews[1].sizeThatFits(.unspecified).width + valueIdeal + fixed)
    let split = TListRules.valueSplit(room: width - fixed, rowWidth: width, valueIdeal: valueIdeal, widestWord: widestWord)
    let widths = [split.title, split.value] + (chevron.map { [$0] } ?? [])
    let height = zip(subviews.indices.dropFirst(), widths).map { subviews[$0].sizeThatFits(ProposedViewSize(width: $1, height: nil)).height }.max() ?? 0
    return (widths, CGSize(width: width, height: height))
  }
}
