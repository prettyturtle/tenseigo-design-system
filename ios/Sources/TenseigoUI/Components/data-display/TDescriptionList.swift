import SwiftUI

/// TDescriptionList 의 짝 하나 — 값이 비면(nil · 빈 글) 「—」 로 보이고 「없음」 으로 읽힌다. 뒤 클로저는 값 옆 동작(복사 버튼 등)
public struct TDescriptionItem: Identifiable {
  public let id: String
  public let label: String
  public let value: String?
  public let description: String?
  public let full: Bool
  let action: AnyView?

  public init(_ label: String, value: String?, description: String? = nil, full: Bool = false, id: String? = nil) {
    self.id = id ?? label
    self.label = label
    self.value = value
    self.description = description
    self.full = full
    action = nil
  }

  // 짝마다 동작 모양이 달라 한 배열에 담으려면 지워야 한다(AnyView)
  public init(_ label: String, value: String?, description: String? = nil, full: Bool = false, id: String? = nil, @ViewBuilder action: () -> some View) {
    self.id = id ?? label
    self.label = label
    self.value = value
    self.description = description
    self.full = full
    self.action = AnyView(action())
  }
}

/// 「항목: 값」 짝을 보여 주는 상세 정보 목록. 이름표를 옆에(horizontal) 또는 위에(stacked) 두고, 놓인 칸이 넓으면 1~3칸으로 늘어난다(576 이상 2 · 768 이상 3).
/// 폭 기준은 화면이 아니라 놓인 칸 — 짝 하나의 칸이 320 보다 좁으면 이름표가 값 위로 올라간다. 짝마다 「이름표, 값」 한 요소로 읽힌다.
public struct TDescriptionList: View {
  /// 이름표를 옆에 · 위에
  public enum Layout: Sendable, CaseIterable {
    case horizontal, stacked
  }

  /// compact 는 백오피스처럼 촘촘하게 — 글자 label, 줄 사이 선 없음
  public enum Density: Sendable, CaseIterable {
    case `default`, compact
  }

  private let layout: Layout
  private let columns: Int
  private let density: Density
  private let labelWidth: CGFloat?
  private let emptyText: String?
  private let items: [TDescriptionItem]
  @State private var width: CGFloat = 0
  @Environment(\.tenseigo) private var ts

  /// `columns` 는 1 · 2 · 3, `labelWidth` 는 compact 가로 모양의 이름표 칸 폭(없으면 1/3), `emptyText` 는 빈 값 자리 글자(없으면 「—」)
  public init(layout: Layout = .horizontal, columns: Int = 1, density: Density = .default, labelWidth: CGFloat? = nil, emptyText: String? = nil, items: [TDescriptionItem]) {
    self.layout = layout
    self.columns = columns
    self.density = density
    self.labelWidth = labelWidth
    self.emptyText = emptyText
    self.items = items
  }

  public var body: some View {
    let n = Self.columns(requested: columns, width: width)
    let compact = density == .compact
    let rowGap: CGFloat = layout == .horizontal ? 0 : (compact ? TenseigoSpace.s2 : TenseigoSpace.s4)
    Group {
      if n == 1 {
        VStack(alignment: .leading, spacing: rowGap) {
          ForEach(items) { item in pair(item, cellWidth: width) }
        }
      } else {
        Grid(alignment: .topLeading, horizontalSpacing: TenseigoSpace.s8, verticalSpacing: rowGap) {
          ForEach(Array(Self.rows(items: items, columns: n).enumerated()), id: \.offset) { _, row in
            if row.count == 1 && row[0].full {
              // 줄 전체 — 칸 폭 계산에 끼지 않고 표 폭을 그대로 쓴다
              pair(row[0], cellWidth: width).gridCellUnsizedAxes(.horizontal)
            } else {
              GridRow {
                ForEach(row) { item in pair(item, cellWidth: (width - TenseigoSpace.s8 * CGFloat(n - 1)) / CGFloat(n)) }
              }
            }
          }
        }
      }
    }
    .frame(maxWidth: .infinity, alignment: .leading)
    .onGeometryChange(for: CGFloat.self) { $0.size.width } action: { width = $0 }
  }

  private func pair(_ item: TDescriptionItem, cellWidth: CGFloat) -> some View {
    let compact = density == .compact
    let side = layout == .horizontal && cellWidth >= TDescriptionListRules.sideBySideWidth
    let labelStyle = compact ? ts.type.label : (layout == .horizontal ? ts.type.body : ts.type.caption)
    // 이름표는 값 쪽이 함께 읽는다 — 행동 버튼은 따로 누를 수 있게 그 밖에 둔다
    let labelText = Text(item.label).tenseigoText(labelStyle).foregroundStyle(ts.colors.textMuted).accessibilityHidden(true)
    let value = valueView(item)
    return Group {
      if side {
        HStack(alignment: .top, spacing: 0) {
          // 여백을 칸 폭 안에 — 웹 w-1/3 pr-4 처럼 이름표 칸이 1/3 을 넘지 않게
          labelText
            .padding(.trailing, compact ? TenseigoSpace.s3 : TenseigoSpace.s4)
            .frame(width: TDescriptionListRules.labelWidth(cellWidth: cellWidth, compact: compact, labelWidth: labelWidth), alignment: .leading)
          value.frame(maxWidth: .infinity, alignment: .leading)
        }
      } else {
        VStack(alignment: .leading, spacing: TenseigoSpace.s1) {
          labelText
          value
        }
      }
    }
    .padding(.vertical, layout == .horizontal ? (compact ? TenseigoSpace.s1 : TenseigoSpace.s3) : 0)
    .frame(maxWidth: .infinity, alignment: .leading)
    .overlay(alignment: .bottom) {
      if layout == .horizontal && !compact { Rectangle().fill(ts.colors.border).frame(height: 1) }
    }
    .accessibilityElement(children: .contain)
  }

  private func valueView(_ item: TDescriptionItem) -> some View {
    let style = density == .compact ? ts.type.label : ts.type.body
    let ui = ts.messages.ui
    return HStack(alignment: .top, spacing: TenseigoSpace.s2) {
      VStack(alignment: .leading, spacing: TenseigoSpace.s1) {
        if let value = TDescriptionListRules.shown(item.value) {
          Text(value).tenseigoText(style).foregroundStyle(ts.colors.text)
        } else {
          Text(emptyText ?? ui.descEmpty).tenseigoText(style).foregroundStyle(ts.colors.textSubtle)
            .accessibilityLabel(emptyText ?? ui.descEmptyLabel)
        }
        if let description = item.description {
          Text(description).tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted)
        }
      }
      .frame(maxWidth: .infinity, alignment: .leading)
      // 이름표 · 값 · 설명을 한 번에 — 행동 버튼은 묶지 않는다(묶으면 버튼이 따로 눌리지 않는다)
      .accessibilityElement(children: .ignore)
      .accessibilityLabel(TDescriptionListRules.spoken(item, empty: emptyText ?? ui.descEmptyLabel))
      // 묶으면 일반 요소가 되어 누르는 것처럼 검사된다(빈 값 「—」 는 폭 16 이라 걸림) — 글이라고 밝힌다
      .accessibilityAddTraits(.isStaticText)
      if let action = item.action {
        action.padding(.vertical, -TenseigoSpace.s2)
      }
    }
  }

  // MARK: - 화면과 테스트가 같이 쓰는 규칙

  /// 칸 수 — 놓인 칸이 576 이상이면 2, 768 이상이면 3 까지(웹 @xl · @3xl)
  nonisolated static func columns(requested: Int, width: CGFloat) -> Int {
    let fits = width >= TenseigoBreakpoint.md ? 3 : width >= TDescriptionListRules.twoColumns ? 2 : 1
    return max(1, min(min(3, requested), fits))
  }

  /// 짝을 줄로 나눈다 — full 짝은 줄을 혼자 차지한다
  nonisolated static func rows(items: [TDescriptionItem], columns: Int) -> [[TDescriptionItem]] {
    var rows: [[TDescriptionItem]] = []
    var row: [TDescriptionItem] = []
    for item in items {
      if item.full {
        if !row.isEmpty { rows.append(row); row = [] }
        rows.append([item])
      } else {
        row.append(item)
        if row.count == columns { rows.append(row); row = [] }
      }
    }
    if !row.isEmpty { rows.append(row) }
    return rows
  }
}

enum TDescriptionListRules {
  /// 짝 하나의 칸이 이보다 넓어야 이름표를 옆에 둔다(웹 @xs 320)
  static let sideBySideWidth: CGFloat = 320 // tokens-only: 웹 컨테이너 쿼리 @xs(20rem)와 같은 폭(토큰 없음)
  /// 두 칸이 되는 폭(웹 @xl 36rem)
  static let twoColumns: CGFloat = 576 // tokens-only: 웹 컨테이너 쿼리 @xl(36rem)와 같은 폭(토큰 없음)

  /// 이름표 칸 폭 — compact 에 labelWidth 를 주면 그 폭, 아니면 칸의 1/3
  static func labelWidth(cellWidth: CGFloat, compact: Bool, labelWidth: CGFloat?) -> CGFloat {
    if compact, let labelWidth { return labelWidth }
    return (cellWidth / 3).rounded(.down)
  }

  /// 짝 하나를 읽는 글 — 이름표, 값(비면 빈 값 이름), 설명
  static func spoken(_ item: TDescriptionItem, empty: String) -> String {
    [item.label, shown(item.value) ?? empty, item.description].compactMap(\.self).joined(separator: ", ")
  }

  /// 보일 값 — 비면 nil(「—」 로 그린다)
  static func shown(_ value: String?) -> String? {
    guard let value, !value.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty else { return nil }
    return value
  }
}
