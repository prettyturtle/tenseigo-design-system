import SwiftUI

/// 접고 펼치는 JSON 나무 — 값의 종류(글자 · 수 · 참거짓 · null)마다 색이 다르고, 고른 줄의 경로와 값을 복사할 수 있다.
/// 큰 묶음은 처음 `pageSize` 칸만 그리고 「N개 더 보기」로 이어 본다. 값은 글자로만 그린다(값 안의 HTML · 스크립트를 해석하지 않는다).
public struct TJsonViewer: View {
  /// JSON 값 — 글 리터럴(`["words": ["先輩"], "level": 3]`)로 만들거나, `Value(data:)` 로 JSON 글을 읽는다
  public indirect enum Value: Sendable, Equatable, ExpressibleByDictionaryLiteral, ExpressibleByArrayLiteral, ExpressibleByStringLiteral,
    ExpressibleByIntegerLiteral, ExpressibleByFloatLiteral, ExpressibleByBooleanLiteral, ExpressibleByNilLiteral
  {
    /// 이름 순서는 넣은 차례 그대로
    case object([(String, Value)])
    case array([Value])
    case string(String)
    case number(Double)
    case bool(Bool)
    case null

    public init(dictionaryLiteral elements: (String, Value)...) { self = .object(elements) }
    public init(arrayLiteral elements: Value...) { self = .array(elements) }
    public init(stringLiteral value: String) { self = .string(value) }
    public init(integerLiteral value: Int) { self = .number(Double(value)) }
    public init(floatLiteral value: Double) { self = .number(value) }
    public init(booleanLiteral value: Bool) { self = .bool(value) }
    public init(nilLiteral: ()) { self = .null }

    /// JSON 글을 읽는다 — 객체의 이름은 JSON 에 적힌 차례를 알 수 없어(Foundation) 가나다 · abc 차례로 둔다
    public init(data: Data) throws {
      self.init(any: try JSONSerialization.jsonObject(with: data, options: .fragmentsAllowed))
    }

    /// JSONSerialization 결과(Any)에서 — JSON 으로 나타낼 수 없는 값은 null
    public init(any: Any) {
      switch any {
      case let d as [String: Any]: self = .object(d.keys.sorted().map { ($0, Value(any: d[$0]!)) })
      case let a as [Any]: self = .array(a.map(Value.init(any:)))
      case let s as String: self = .string(s)
      case let n as NSNumber:
        // CFBoolean 은 NSNumber 로도 읽히므로 먼저 가른다
        self = CFGetTypeID(n) == CFBooleanGetTypeID() ? .bool(n.boolValue) : .number(n.doubleValue)
      default: self = .null
      }
    }

    public static func == (a: Value, b: Value) -> Bool {
      switch (a, b) {
      case (.object(let x), .object(let y)): x.count == y.count && zip(x, y).allSatisfy { $0.0 == $1.0 && $0.1 == $1.1 }
      case (.array(let x), .array(let y)): x == y
      case (.string(let x), .string(let y)): x == y
      case (.number(let x), .number(let y)): x == y
      case (.bool(let x), .bool(let y)): x == y
      case (.null, .null): true
      default: false
      }
    }

    var children: [(Segment, Value)] {
      switch self {
      case .object(let e): e.map { (.name($0.0), $0.1) }
      case .array(let e): e.enumerated().map { (.index($0.offset), $0.element) }
      default: []
      }
    }

    /// 칸 수 — 자식 배열을 만들지 않고 센다
    var childCount: Int {
      switch self {
      case .object(let e): e.count
      case .array(let e): e.count
      default: 0
      }
    }

    var isContainer: Bool {
      switch self {
      case .object, .array: true
      default: false
      }
    }

    /// 한 줄 글 — 글자는 따옴표를 붙이고(JSON), 수는 정수면 소수점 없이
    var literal: String {
      switch self {
      case .string(let s): Self.quoted(s)
      case .number(let n): n.rounded() == n && abs(n) < 1e15 ? String(Int64(n)) : String(n)
      case .bool(let b): b ? "true" : "false"
      case .null: "null"
      case .array: "[ ]"
      case .object: "{ }"
      }
    }

    /// 복사할 글 — 글자는 따옴표 없이 그대로, 묶음은 두 칸 들여 쓴 JSON(웹 jsonCopyText)
    var copyText: String {
      switch self {
      case .string(let s): s
      case .object, .array: pretty(indent: 0)
      default: literal
      }
    }

    private func pretty(indent: Int) -> String {
      let pad = String(repeating: "  ", count: indent + 1)
      let close = String(repeating: "  ", count: indent)
      switch self {
      case .object(let e):
        return e.isEmpty ? "{}" : "{\n" + e.map { "\(pad)\(Self.quoted($0.0)): \($0.1.pretty(indent: indent + 1))" }.joined(separator: ",\n") + "\n\(close)}"
      case .array(let e):
        return e.isEmpty ? "[]" : "[\n" + e.map { "\(pad)\($0.pretty(indent: indent + 1))" }.joined(separator: ",\n") + "\n\(close)]"
      default:
        return literal
      }
    }

    static func quoted(_ s: String) -> String {
      let data = (try? JSONSerialization.data(withJSONObject: s, options: [.fragmentsAllowed, .withoutEscapingSlashes])) ?? Data()
      return String(decoding: data, as: UTF8.self)
    }
  }

  /// 경로 한 칸 — 이름 또는 배열 자리
  enum Segment: Hashable, Sendable {
    case name(String)
    case index(Int)
  }

  /// 그릴 줄 하나 — 펼친 것만 위에서 아래 차례로
  struct Row: Identifiable, Equatable {
    let id: String
    let segments: [Segment]
    let value: Value
    let level: Int
    /// 「더 보기」 줄이면 아직 안 보인 칸 수
    let more: Int?
  }

  private let label: String
  private let value: Value
  private let expandDepth: Int
  private let pageSize: Int
  private let copyable: Bool
  private let sensitiveCopy: Bool
  @State private var expanded: Set<String>
  @State private var shown: [String: Int] = [:]
  @State private var currentID: String?
  @Environment(\.tenseigo) private var ts

  /// `label` 은 읽어 주는 이름, `expandDepth` 는 처음 펼칠 깊이(1 = 맨 위 묶음만, 0 = 모두 닫음).
  /// `sensitiveCopy` 는 열쇠 · 토큰이 든 값 — 복사한 글을 이 기기에만 두고 2분 뒤 지운다(TCopyButton sensitive)
  public init(_ label: String, value: Value, expandDepth: Int = 1, pageSize: Int = 100, copyable: Bool = true, sensitiveCopy: Bool = false) {
    self.label = label
    self.value = value
    self.expandDepth = expandDepth
    self.pageSize = pageSize
    self.copyable = copyable
    self.sensitiveCopy = sensitiveCopy
    _expanded = State(initialValue: Self.expandedToDepth(value, depth: expandDepth, pageSize: pageSize))
  }

  // MARK: 순수 계산 — 웹 jsonPath · jsonRows · expandedToDepth 와 같다

  /// 경로 글자 — 이름이 식별자면 .name, 아니면 ["이름"], 배열 자리는 [0]
  nonisolated static func path(_ segments: [Segment]) -> String {
    segments.reduce("$") { p, s in
      switch s {
      case .index(let i): "\(p)[\(i)]"
      case .name(let n): n.wholeMatch(of: #/[A-Za-z_$][A-Za-z0-9_$]*/#) != nil ? "\(p).\(n)" : "\(p)[\(Value.quoted(n))]"
      }
    }
  }

  nonisolated static func rows(_ value: Value, expanded: Set<String>, shown: [String: Int] = [:], pageSize: Int = 100) -> [Row] {
    var out: [Row] = []
    func walk(_ v: Value, _ segments: [Segment], _ level: Int) {
      let id = path(segments)
      out.append(Row(id: id, segments: segments, value: v, level: level, more: nil))
      let all = v.children
      guard !all.isEmpty, expanded.contains(id) else { return }
      let limit = min(all.count, shown[id] ?? pageSize)
      for (k, x) in all.prefix(limit) { walk(x, segments + [k], level + 1) }
      if limit < all.count { out.append(Row(id: id + "#more", segments: segments, value: .null, level: level + 1, more: all.count - limit)) }
    }
    walk(value, [], 1)
    return out
  }

  nonisolated static func expandedToDepth(_ value: Value, depth: Int, pageSize: Int = 100) -> Set<String> {
    var out: Set<String> = []
    func walk(_ v: Value, _ segments: [Segment], _ level: Int) {
      guard v.isContainer, level <= depth else { return }
      out.insert(path(segments))
      for (k, x) in v.children.prefix(pageSize) { walk(x, segments + [k], level + 1) }
    }
    walk(value, [], 1)
    return out
  }

  // MARK: 화면

  public var body: some View {
    let rows = Self.rows(value, expanded: expanded, shown: shown, pageSize: pageSize)
    let current = rows.first { $0.id == currentID } ?? rows.first
    VStack(alignment: .leading, spacing: 0) {
      if copyable, let current { toolbar(current) }
      ScrollView(.horizontal) {
        VStack(alignment: .leading, spacing: 0) {
          ForEach(rows) { row in line(row) }
        }
        .padding(TenseigoSpace.s1)
      }
      .scrollIndicators(.hidden)
      .accessibilityElement(children: .contain)
      .accessibilityLabel(label)
    }
    .background(ts.colors.surface, in: RoundedRectangle(cornerRadius: TenseigoRadius.md))
    .overlay(RoundedRectangle(cornerRadius: TenseigoRadius.md).strokeBorder(ts.colors.border, lineWidth: 1))
  }

  private func toolbar(_ row: Row) -> some View {
    let path = Self.path(row.segments)
    return HStack(spacing: TenseigoSpace.s2) {
      Text(path)
        .tenseigoText(ts.type.caption, family: .mono)
        .foregroundStyle(ts.colors.textMuted)
        .lineLimit(1)
        .truncationMode(.middle)
        .frame(maxWidth: .infinity, alignment: .leading)
      TCopyButton(text: path, label: ts.messages.ui.jsonCopyPath, appearance: .button, variant: .ghost, size: .sm, sensitive: sensitiveCopy)
      valueCopy(row)
        .disabled(row.more != nil)
    }
    .padding(.vertical, TenseigoSpace.s1)
    .padding(.leading, TenseigoSpace.s3)
    .padding(.trailing, TenseigoSpace.s1)
    .overlay(alignment: .bottom) { Rectangle().fill(ts.colors.border).frame(height: 1) }
  }

  /// 값 복사 — 묶음을 두 칸 들여 쓴 JSON 은 누를 때 만든다(맨 위를 고르면 전체를 그릴 때마다 만들지 않게)
  private func valueCopy(_ row: Row) -> some View {
    var button = TCopyButton(text: "", label: ts.messages.ui.jsonCopyValue, appearance: .button, variant: .ghost, size: .sm, sensitive: sensitiveCopy)
    let value = row.value
    button.makeText = { value.copyText }
    return button
  }

  private func line(_ row: Row) -> some View {
    let count = row.value.childCount
    let branch = row.more == nil && count > 0
    let open = expanded.contains(row.id)
    let ui = ts.messages.ui
    return Button { activate(row, branch: branch) } label: {
      HStack(spacing: 0) {
        // 화살표 칸 — 값 줄도 같은 자리를 비워 맞춘다
        ZStack {
          if branch {
            TIcon(.chevronRight, size: .sm)
              .rotationEffect(.degrees(open ? 90 : 0))
              .animation(ts.reduceMotion ? nil : ts.springs.snappy, value: open)
          }
        }
        .foregroundStyle(ts.colors.textSubtle)
        .frame(width: TenseigoSize.touch, height: TenseigoSize.touch)
        if let more = row.more {
          Text(TenseigoMessages.fill(ui.jsonMore, ["n": min(more, pageSize)]))
            .tenseigoText(ts.type.caption, weight: .semibold)
            .foregroundStyle(ts.colors.accentStrong)
        } else {
          content(row)
        }
      }
      .padding(.leading, TenseigoSpace.s5 * CGFloat(row.level - 1))
      .padding(.trailing, TenseigoSpace.s3)
      .frame(minHeight: TenseigoSize.touch)
      .background { if row.id == currentID { RoundedRectangle(cornerRadius: TenseigoRadius.sm).fill(ts.colors.surface2) } }
      .contentShape(Rectangle())
    }
    .buttonStyle(JsonRowStyle())
    .tenseigoFocusRing(cornerRadius: TenseigoRadius.sm)
    .accessibilityLabel(spoken(row))
    // 묶음은 칸 수와 펼침 상태를 함께 읽는다
    .accessibilityValue(branch ? [TenseigoMessages.fill(ui.jsonCount, ["n": count]), open ? ui.accordionExpanded : ui.accordionCollapsed].joined(separator: ", ") : "")
    .accessibilityAddTraits(row.id == currentID ? .isSelected : [])
    // 펼치기 · 접기는 이름 있는 동작으로도(TTree 와 같은 키)
    .modifier(JsonExpandAction(enabled: branch, name: TTreeRules.expandName(open: open, ui)) { activate(row, branch: branch) })
  }

  @ViewBuilder private func content(_ row: Row) -> some View {
    let ui = ts.messages.ui
    HStack(spacing: 0) {
      if let name = row.segments.last {
        switch name {
        case .index(let i): Text(String(i)).foregroundStyle(ts.colors.textSubtle)
        case .name(let n): Text(Value.quoted(n)).foregroundStyle(ts.colors.text)
        }
        Text(": ").foregroundStyle(ts.colors.textMuted)
      }
      Text(row.value.literal).foregroundStyle(color(row.value))
    }
    .lineLimit(1)
    .fixedSize()
    .tenseigoText(ts.type.label, family: .mono)
    if row.value.isContainer {
      Text(TenseigoMessages.fill(ui.jsonCount, ["n": row.value.childCount]))
        .tenseigoText(ts.type.caption)
        .foregroundStyle(ts.colors.textSubtle)
        .padding(.leading, TenseigoSpace.s2)
        .fixedSize()
    }
  }

  private func color(_ v: Value) -> Color {
    switch v {
    case .string: ts.colors.success
    case .number: ts.colors.accentStrong
    case .bool: ts.colors.warning
    case .null: ts.colors.textSubtle
    case .object, .array: ts.colors.textMuted
    }
  }

  /// 읽어 주는 줄 글 — 화면 글 그대로(「"title": "첫 인사"」)
  private func spoken(_ row: Row) -> String {
    if let more = row.more { return TenseigoMessages.fill(ts.messages.ui.jsonMore, ["n": min(more, pageSize)]) }
    let name: String? =
      switch row.segments.last {
      case .index(let i): String(i)
      case .name(let n): Value.quoted(n)
      case nil: nil
      }
    return [name, row.value.literal].compactMap(\.self).joined(separator: ": ")
  }

  private func activate(_ row: Row, branch: Bool) {
    if let _ = row.more {
      let parent = Self.path(row.segments)
      shown[parent] = (shown[parent] ?? pageSize) + pageSize
      return
    }
    currentID = row.id
    guard branch else { return }
    if expanded.contains(row.id) { expanded.remove(row.id) } else { expanded.insert(row.id) }
  }
}

private struct JsonExpandAction: ViewModifier {
  let enabled: Bool
  let name: String
  let action: () -> Void

  func body(content: Content) -> some View {
    if enabled { content.accessibilityAction(named: name, action) } else { content }
  }
}

/// 줄 누름은 바탕 색만(웹 data-pressed:bg-surface-2)
private struct JsonRowStyle: ButtonStyle {
  @Environment(\.tenseigo) private var ts

  func makeBody(configuration: Configuration) -> some View {
    configuration.label
      .background(configuration.isPressed ? ts.colors.surface2 : .clear, in: RoundedRectangle(cornerRadius: TenseigoRadius.sm))
      .animation(TenseigoEase.standard(TenseigoDuration.instant), value: configuration.isPressed)
  }
}
