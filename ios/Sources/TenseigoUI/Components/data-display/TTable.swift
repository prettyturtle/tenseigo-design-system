import SwiftUI

/// TTable 의 열 하나 — 머리 칸 글자, 숫자 열이면 머리 · 칸 모두 오른쪽 정렬
public struct TTableColumn: Sendable {
  public let title: String
  public let numeric: Bool

  public init(_ title: String, numeric: Bool = false) {
    self.title = title
    self.numeric = numeric
  }
}

/// TTable 칸 위아래 여백 — comfortable 12 · compact 8
public enum TTableDensity: Sendable, CaseIterable {
  case comfortable, compact
}

/// 정렬 · 선택 없는 기본 표 — 제목 · 머리 줄 · 숫자 열(오른쪽 정렬) · 촘촘함 · 줄무늬. 선과 머리 칸은 백오피스 데이터 표와 같다.
/// 놓인 칸보다 넓으면 표 상자 안에서 가로로 민다(글을 자르지 않는다). 글자가 커지면 줄이 높아진다. 정렬 · 선택 · 페이지가 필요하면 데이터 표를 쓴다.
/// 이름(caption · label)을 주지 않으면 「표」로 읽는다.
// hako-debt: 넘치면 가로 밀기로만 바꾼다 — 웹처럼 긴 글 칸이 줄을 바꿔 들어맞게 하지 못한다. 긴 글 열이 잦으면 열 폭을 재어 나누는 Layout 으로
public struct TTable<Rows: View>: View {
  private let caption: String?
  private let hideCaption: Bool
  private let label: String?
  private let density: TTableDensity
  private let zebra: Bool
  private let columns: [TTableColumn]
  private let rows: Rows
  /// 가로 굴림 칸의 폭 — 표가 이보다 좁으면 이 폭까지 늘린다
  @State private var viewport: CGFloat = 0
  @Environment(\.tenseigo) private var ts

  /// `caption` 이 표의 이름이 된다(없으면 `label` 을 읽어 준다). 뒤 클로저에 TTableRow 를 늘어놓는다
  public init(
    caption: String? = nil,
    hideCaption: Bool = false,
    label: String? = nil,
    density: TTableDensity = .comfortable,
    zebra: Bool = false,
    columns: [TTableColumn],
    @ViewBuilder rows: () -> Rows
  ) {
    self.caption = caption
    self.hideCaption = hideCaption
    self.label = label
    self.density = density
    self.zebra = zebra
    self.columns = columns
    self.rows = rows()
  }

  public var body: some View {
    let shape = RoundedRectangle(cornerRadius: TenseigoRadius.md)
    VStack(alignment: .leading, spacing: 0) {
      if let caption, !hideCaption {
        Text(caption)
          .tenseigoText(ts.type.label, weight: .semibold)
          .foregroundStyle(ts.colors.text)
          .padding(TenseigoSpace.s3)
          .frame(maxWidth: .infinity, alignment: .leading)
          .overlay(alignment: .bottom) { Rectangle().fill(ts.colors.border).frame(height: 1) }
          .accessibilityAddTraits(.isHeader)
      }
      // 한 벌만 그린다 — 넘치지 않으면 칸 폭까지 늘어 굴리지 않고, 넘치면 민다. 두 벌을 두면 폭이 바뀔 때 칸 상태가 처음으로 돌아간다
      ScrollView(.horizontal) {
        TableFillWidth(viewport: viewport) { grid }
      }
      .scrollBounceBehavior(.basedOnSize, axes: .horizontal)
      .onScrollGeometryChange(for: CGFloat.self) { $0.containerSize.width } action: { _, now in viewport = now }
    }
    .background(ts.colors.surface, in: shape)
    .clipShape(shape)
    .overlay { shape.strokeBorder(ts.colors.border, lineWidth: 1) }
    .accessibilityElement(children: .contain)
    .accessibilityLabel(caption ?? label ?? ts.messages.ui.tableLabel)
  }

  private var grid: some View {
    Grid(alignment: .topLeading, horizontalSpacing: 0, verticalSpacing: 0) {
      GridRow {
        ForEach(Array(columns.enumerated()), id: \.offset) { _, column in
          Text(column.title)
            .tenseigoText(ts.type.caption, weight: .semibold)
            .foregroundStyle(ts.colors.textSubtle)
            // 머리 글은 한 줄 그대로 — 자르지 않고 표가 넓어져 가로로 민다(계약 largeText). lineLimit 은 넘칠 때 말줄임이 된다
            .fixedSize()
            .padding(.horizontal, TenseigoSpace.s3)
            .padding(.vertical, TenseigoSpace.s2)
            // 머리 칸이 남는 폭을 나눠 가져 표가 칸 폭을 채운다(웹 w-full) — 몸통 칸은 열 정렬을 따른다
            .frame(maxWidth: .infinity, alignment: column.numeric ? .trailing : .leading)
            .gridColumnAlignment(column.numeric ? .trailing : .leading)
            .modifier(TableCellMarker(header: true))
            .accessibilityAddTraits(.isHeader)
        }
      }
      rows
    }
    .environment(\.tTableDensity, density)
    .environment(\.tTableNumeric, columns.map(\.numeric))
    .backgroundPreferenceValue(TTableCellKey.self) { marks in
      GeometryReader { proxy in
        let lines = TTableRules.rows(marks.map { (proxy[$0.anchor], $0.header) })
        ForEach(Array(lines.enumerated()), id: \.offset) { i, row in
          if zebra && TTableRules.isStriped(row: i, header: row.header) {
            ts.colors.bg.frame(height: row.maxY - row.minY).offset(y: row.minY)
          }
          if i < lines.count - 1 {
            ts.colors.border.frame(height: 1).offset(y: row.maxY - 1)
          }
        }
      }
    }
  }
}

/// 표 한 줄 — `header` 를 주면 맨 앞 칸이 줄 머리(굵은 글자)가 된다. 칸은 글자 배열이나 뷰로
public struct TTableRow<Cells: View>: View {
  private let header: String?
  private let cells: Cells
  @Environment(\.tenseigo) private var ts
  @Environment(\.tTableDensity) private var density

  /// 칸을 뷰로 — 태그 · 배지 · 서식 숫자 등
  public init(header: String? = nil, @ViewBuilder cells: () -> Cells) {
    self.header = header
    self.cells = cells()
  }

  public var body: some View {
    GridRow {
      if let header {
        Text(header)
          .tenseigoText(ts.type.body, weight: .semibold)
          .foregroundStyle(ts.colors.text)
          .modifier(BodyCell(density: density))
          .accessibilityAddTraits(.isHeader)
      }
      cells
        .modifier(InheritedText(style: ts.type.body, color: ts.colors.text))
        .modifier(BodyCell(density: density))
        // 글자 칸은 머리 칸 다음 열부터 센다 — 숫자 열만 고정폭 숫자로
        .environment(\.tTableColumnOffset, header == nil ? 0 : 1)
    }
  }
}

extension TTableRow where Cells == TTableTextCells {
  /// 칸이 모두 글자인 줄
  public init(header: String? = nil, cells: [String]) {
    self.init(header: header) { TTableTextCells(cells: cells) }
  }
}

/// 글자 칸들 — 줄 안에서 칸마다 따로 놓인다. 숫자 열만 고정폭 숫자(자리가 맞게)
public struct TTableTextCells: View {
  let cells: [String]
  @Environment(\.tTableNumeric) private var numeric
  @Environment(\.tTableColumnOffset) private var offset

  public var body: some View {
    ForEach(cells.indices, id: \.self) { i in
      Text(cells[i]).monospacedDigit(TTableRules.isNumeric(column: i + offset, numeric))
    }
  }
}

private struct BodyCell: ViewModifier {
  let density: TTableDensity

  func body(content: Content) -> some View {
    content
      .padding(.horizontal, TenseigoSpace.s3)
      .padding(.vertical, density == .compact ? TenseigoSpace.s2 : TenseigoSpace.s3)
      .modifier(TableCellMarker(header: false))
  }
}

/// 칸마다 자리를 표에 알린다 — 표가 줄을 찾아 줄무늬 · 줄 사이 선을 칸 뒤에 그린다(Grid 는 줄에 바탕을 깔 수 없다)
private struct TableCellMarker: ViewModifier {
  let header: Bool

  func body(content: Content) -> some View {
    content.anchorPreference(key: TTableCellKey.self, value: .bounds) { [TTableCellMark(anchor: $0, header: header)] }
  }
}

struct TTableCellMark {
  let anchor: Anchor<CGRect>
  let header: Bool
}

struct TTableCellKey: PreferenceKey {
  static var defaultValue: [TTableCellMark] { [] }
  static func reduce(value: inout [TTableCellMark], nextValue: () -> [TTableCellMark]) {
    value.append(contentsOf: nextValue())
  }
}

extension EnvironmentValues {
  @Entry var tTableDensity: TTableDensity = .comfortable
  /// 열마다 숫자 열인지 — 표가 넣는다
  @Entry var tTableNumeric: [Bool] = []
  /// 줄 안 글자 칸의 첫 열 번호 — 줄 머리가 있으면 1
  @Entry var tTableColumnOffset = 0
}

private extension Text {
  func monospacedDigit(_ on: Bool) -> Text { on ? monospacedDigit() : self }
}

/// 가로 굴림 안의 표 — 칸보다 좁으면 칸 폭까지 늘려(머리 칸이 남는 폭을 나눠 가진다, 웹 w-full) 넓으면 제 폭 그대로
private struct TableFillWidth: Layout {
  let viewport: CGFloat

  func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize {
    guard let child = subviews.first else { return .zero }
    let width = TTableRules.fillWidth(ideal: child.sizeThatFits(.unspecified).width, viewport: viewport)
    return child.sizeThatFits(ProposedViewSize(width: width, height: nil))
  }

  func placeSubviews(in bounds: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
    subviews.first?.place(at: bounds.origin, proposal: ProposedViewSize(width: bounds.width, height: nil))
  }
}

/// 화면과 테스트가 같이 쓰는 규칙
enum TTableRules {
  /// 굴림 안 표의 폭 — 제 폭과 칸 폭 중 큰 쪽
  nonisolated static func fillWidth(ideal: CGFloat, viewport: CGFloat) -> CGFloat {
    Swift.max(ideal, viewport)
  }

  struct Row: Equatable {
    var minY: CGFloat
    var maxY: CGFloat
    var header: Bool
  }

  /// 칸 자리들을 줄로 묶는다 — 같은 줄의 칸은 위쪽이 같다(위 정렬). 줄 높이는 그 줄에서 가장 긴 칸.
  /// 위쪽(반 pt 눈금)을 열쇠로 사전에서 찾는다 — 칸이 많아도 줄마다 앞 줄들을 훑지 않게
  static func rows(_ cells: [(CGRect, Bool)]) -> [Row] {
    var rows: [Row] = []
    var index: [Int: Int] = [:]
    for (rect, header) in cells {
      let key = Int((rect.minY * 2).rounded())
      if let i = index[key] {
        rows[i].maxY = max(rows[i].maxY, rect.maxY)
      } else {
        index[key] = rows.count
        rows.append(Row(minY: rect.minY, maxY: rect.maxY, header: header))
      }
    }
    return rows.sorted { $0.minY < $1.minY }
  }

  /// 숫자 열인가 — 열 번호가 넘치면 아니다
  static func isNumeric(column: Int, _ numeric: [Bool]) -> Bool {
    numeric.indices.contains(column) && numeric[column]
  }

  /// 줄무늬 — 몸통의 짝수째 줄(둘째 · 넷째 …)에 bg 바탕(웹 tbody tr:nth-child(even))
  static func isStriped(row index: Int, header: Bool) -> Bool {
    // 머리 줄이 0 번이라 몸통 둘째 줄이 2 번
    !header && index > 0 && index % 2 == 0
  }
}
