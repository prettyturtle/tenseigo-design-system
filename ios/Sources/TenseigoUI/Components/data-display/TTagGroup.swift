import SwiftUI

/// TTagGroup 의 태그 하나 — 글자만 쓰면(`"문형"`) 묶음의 tone 을 쓴다
public struct TTagItem: Hashable, Sendable, ExpressibleByStringLiteral {
  public let label: String
  public let tone: TTag.Tone?
  public let icon: TIcon?
  /// 글자 언어 — 일본어 태그면 `.ja`(일본어 글꼴)
  public let language: TenseigoLanguage?

  public init(_ label: String, tone: TTag.Tone? = nil, icon: TIcon? = nil, language: TenseigoLanguage? = nil) {
    self.label = label
    self.tone = tone
    self.icon = icon
    self.language = language
  }

  public init(stringLiteral value: String) {
    self.init(value)
  }
}

/// 태그 묶음 — 정한 줄 수(`lines`)를 넘으면 남은 태그를 「+N」 하나로 줄이고, 누르면 나머지를 팝오버로 보인다.
/// 태그가 커지면(큰 글자) 한 줄에 드는 수가 줄고 「+N」 이 는다. 나머지는 「+N」 을 열어야 읽히므로 꼭 읽혀야 하는 태그는 앞에 둔다.
public struct TTagGroup: View {
  private let items: [TTagItem]
  private let lines: Int
  private let size: TTag.Size
  private let variant: TTag.Variant
  private let tone: TTag.Tone
  private let label: String?
  /// 재는 줄에서 읽은 태그 자리(차례대로) · 「+N」 폭 · 묶음 폭. 다 모이기 전에는 nil
  @State private var rects: [Int: CGRect] = [:]
  @State private var moreWidth: CGFloat?
  @State private var width: CGFloat?
  @State private var open = false
  @Environment(\.tenseigo) private var ts

  /// `label` 은 목록의 읽어 주는 이름(비우면 「태그」)
  public init(tags: [TTagItem], lines: Int = 1, size: TTag.Size = .md, variant: TTag.Variant = .soft, tone: TTag.Tone = .neutral, label: String? = nil) {
    items = tags
    self.lines = lines
    self.size = size
    self.variant = variant
    self.tone = tone
    self.label = label
  }

  /// 글자만 있는 태그들
  public init(tags: [String], lines: Int = 1, size: TTag.Size = .md, variant: TTag.Variant = .soft, tone: TTag.Tone = .neutral, label: String? = nil) {
    self.init(tags: tags.map { TTagItem($0) }, lines: lines, size: size, variant: variant, tone: tone, label: label)
  }

  public var body: some View {
    let fit = measuredFit
    let shown = fit.map { Array(items.prefix($0)) } ?? items
    let rest = fit.map { Array(items.dropFirst($0)) } ?? []
    let rows = Self.rows(lines)
    TTagFlow(spacing: TenseigoSpace.s2, maxRows: rows) {
      ForEach(Array(shown.enumerated()), id: \.offset) { _, item in tag(item) }
      if !rest.isEmpty { more(rest) }
    }
    // 재기 전 첫 그림은 정한 줄까지만 — 넘친 태그는 잘라 둔다(웹 첫 그림과 같다)
    .clipShape(Rectangle().inset(by: fit == nil ? 0 : -TenseigoSpace.s2))
    .frame(maxWidth: .infinity, alignment: .leading)
    .onGeometryChange(for: CGFloat.self) { $0.size.width } action: { width = $0 }
    .background(alignment: .topLeading) { ruler }
    .accessibilityElement(children: .contain)
    .accessibilityLabel(label ?? ts.messages.ui.tagGroupLabel)
  }

  private var measuredFit: Int? {
    guard let width, let moreWidth, rects.count == items.count else { return nil }
    return Self.fit(rects: (0..<items.count).compactMap { rects[$0] }, lines: Self.rows(lines), width: width, moreWidth: moreWidth, gap: TenseigoSpace.s2)
  }

  private func tag(_ item: TTagItem) -> some View {
    TTag(item.label, tone: item.tone ?? tone, variant: variant, size: size, icon: item.icon)
      .family(item.language == .ja ? .jp : .sans)
  }

  /// 「+N」 — 겉모양은 테두리 TTag, 누르면 나머지 태그를 팝오버로
  private func more(_ rest: [TTagItem]) -> some View {
    let n = rest.count
    return Button {
      open = true
    } label: {
      TTag(TenseigoMessages.fill(ts.messages.ui.tagGroupMore, ["n": n]), variant: .outline, size: size)
        .monospacedDigit()
    }
    .buttonStyle(TPressStyle(.icon, shape: Capsule()))
    .tenseigoHitArea()
    .tenseigoFocusRing(cornerRadius: TenseigoRadius.full)
    .accessibilityLabel(TenseigoMessages.fill(ts.messages.ui.tagGroupMoreLabel, ["n": n]))
    .popover(isPresented: $open) {
      TTagFlow(spacing: TenseigoSpace.s2, idealWidth: TenseigoComponent.Popover.maxWidth - TenseigoSpace.s4 * 2) {
        ForEach(Array(rest.enumerated()), id: \.offset) { _, item in tag(item) }
      }
      .padding(TenseigoSpace.s4)
      .frame(maxWidth: TenseigoComponent.Popover.maxWidth)
      .accessibilityElement(children: .contain)
      .accessibilityLabel(TenseigoMessages.fill(ts.messages.ui.tagGroupRest, ["n": n]))
      .presentationCompactAdaptation(.popover)
      .presentationBackground(ts.colors.surfaceRaised)
    }
  }

  /// 태그 자리를 재는 보이지 않는 줄 — 모든 태그를 늘어놓고, 마지막은 가장 넓은 「+N」
  private var ruler: some View {
    TTagFlow(spacing: TenseigoSpace.s2) {
      ForEach(Array(items.enumerated()), id: \.offset) { i, item in
        tag(item).onGeometryChange(for: CGRect.self) { $0.frame(in: .named(Self.rulerSpace)) } action: { rects[i] = $0 }
      }
      TTag(TenseigoMessages.fill(ts.messages.ui.tagGroupMore, ["n": items.count]), variant: .outline, size: size)
        .monospacedDigit()
        .onGeometryChange(for: CGFloat.self) { $0.size.width } action: { moreWidth = $0 }
    }
    .coordinateSpace(.named(Self.rulerSpace))
    .hidden()
    .allowsHitTesting(false)
    .accessibilityHidden(true)
    // 태그 수가 줄면 남은 자리를 버린다 — 다시 잴 때까지 「+N」 없이
    .onChange(of: items.count) { _, count in rects = rects.filter { $0.key < count } }
  }

  // MARK: - 화면과 테스트가 같이 쓰는 규칙

  nonisolated static let rulerSpace = "TTagGroup.ruler"

  nonisolated static func rows(_ lines: Int) -> Int { max(1, lines) }

  /// 정한 줄 수 안에 남길 태그 수 — 웹 `tagGroupFit` 과 같다. rects 는 모든 태그를 한꺼번에 늘어놓았을 때의 자리(차례대로), width 는 묶음 폭.
  /// 넘치면 「+N」(moreWidth) 이 마지막 태그 옆에 들어가거나, 다음 줄로 내려가도 정한 줄 안이면 되는 만큼 남긴다
  nonisolated static func fit(rects: [CGRect], lines: Int, width: CGFloat, moreWidth: CGFloat, gap: CGFloat) -> Int {
    let tops = Array(Set(rects.map { $0.minY.rounded() })).sorted()
    guard !tops.isEmpty else { return 0 }
    let lastTop = tops[max(0, min(lines, tops.count) - 1)]
    guard let first = rects.firstIndex(where: { $0.minY.rounded() > lastTop }) else { return rects.count }
    var shown = first
    while shown > 0 {
      let r = rects[shown - 1]
      if r.maxX + gap + moreWidth <= width || r.minY.rounded() < lastTop { break }
      shown -= 1
    }
    return shown
  }
}

/// 태그를 줄바꿈해 늘어놓는 배치 — 왼쪽부터 채우고 줄 안에서는 세로 가운데. 묶음보다 넓은 태그는 묶음 폭으로 줄인다(말줄임)
// TFlowLayout 과 합치지 않는 까닭: 줄 수 제한(maxRows) · 폭 없을 때의 줄바꿈 폭(idealWidth) · 받은 폭을 다 쓰는 크기가 「+N 더 보기」 계산과 맞물려 있다
struct TTagFlow: Layout {
  var spacing: CGFloat
  /// 이 줄 수까지만 높이에 넣는다(넘친 줄은 칸 밖에 놓인다 — 부르는 쪽이 자른다)
  var maxRows: Int?
  /// 폭을 정해 주지 않을 때(팝오버의 알맞은 크기) 줄을 바꿀 폭
  var idealWidth: CGFloat?

  func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize {
    let limit = limit(proposal)
    let arranged = Self.arrange(sizes: sizes(subviews, limit: limit), width: limit, spacing: spacing)
    let rows = maxRows.map { Array(arranged.rows.prefix($0)) } ?? arranged.rows
    let height = rows.map(\.height).reduce(0, +) + spacing * CGFloat(max(0, rows.count - 1))
    let used = rows.map(\.width).max() ?? 0
    return CGSize(width: limit.isFinite ? (proposal.width == nil ? used : limit) : used, height: height)
  }

  func placeSubviews(in bounds: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
    let sizes = sizes(subviews, limit: bounds.width)
    let arranged = Self.arrange(sizes: sizes, width: bounds.width, spacing: spacing)
    var y = bounds.minY
    for row in arranged.rows {
      var x = bounds.minX
      for i in row.items {
        let s = sizes[i]
        subviews[i].place(at: CGPoint(x: x, y: y + (row.height - s.height) / 2), proposal: ProposedViewSize(s))
        x += s.width + spacing
      }
      y += row.height + spacing
    }
  }

  private func limit(_ proposal: ProposedViewSize) -> CGFloat {
    proposal.width ?? idealWidth ?? .infinity
  }

  private func sizes(_ subviews: Subviews, limit: CGFloat) -> [CGSize] {
    subviews.map { $0.sizeThatFits(ProposedViewSize(width: limit.isFinite ? limit : nil, height: nil)) }
  }

  struct Row: Equatable {
    var items: [Int] = []
    var width: CGFloat = 0
    var height: CGFloat = 0
  }

  /// 줄 나누기 — 다음 태그가 남은 폭에 안 들어가면 새 줄(줄의 첫 태그는 넓어도 그 줄에)
  static func arrange(sizes: [CGSize], width: CGFloat, spacing: CGFloat) -> (rows: [Row], count: Int) {
    var rows: [Row] = []
    var row = Row()
    for (i, s) in sizes.enumerated() {
      let next = row.items.isEmpty ? s.width : row.width + spacing + s.width
      if !row.items.isEmpty && next > width {
        rows.append(row)
        row = Row(items: [i], width: s.width, height: s.height)
      } else {
        row.items.append(i)
        row.width = next
        row.height = max(row.height, s.height)
      }
    }
    if !row.items.isEmpty { rows.append(row) }
    return (rows, rows.count)
  }
}
