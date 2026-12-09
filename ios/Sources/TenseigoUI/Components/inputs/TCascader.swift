import SwiftUI

/// 단계 고르기의 칸 하나 — children 이 비면 끝 칸. `keywords` 는 검색으로도 찾게 할 낱말
public struct TCascaderOption: Identifiable, Hashable, Sendable {
  public let value: String
  public let label: String
  public let children: [TCascaderOption]
  public let disabled: Bool
  public let keywords: [String]

  public var id: String { value }

  public init(value: String, label: String, children: [TCascaderOption] = [], disabled: Bool = false, keywords: [String] = []) {
    self.value = value
    self.label = label
    self.children = children
    self.disabled = disabled
    self.keywords = keywords
  }
}

/// 단계 고르기 — 입력칸 모양 버튼을 누르면 아래 시트에서 한 단계씩 들어가 고른다(급 → 단원 → 장면). 끝 칸을 고르면 닫히고,
/// `changeOnSelect` 면 중간 칸도 고른다. `searchable` 이면 모든 단계를 한 번에 찾는다. 값은 맨 위부터 고른 칸까지의 value 경로.
public struct TCascader: View {
  @Binding private var path: [String]
  private let label: String
  private let options: [TCascaderOption]
  private let levels: [String]?
  private let searchable: Bool
  private let changeOnSelect: Bool
  private let separator: String?
  private let placeholder: String?
  private let help: String?
  private let reserveHelp: Bool
  private let status: TFieldStatus
  private let hideLabel: Bool
  @State private var open = false
  /// 읽기 초점이 칸 단추에 있다 — 고르고 닫힌 뒤 세운 오류도 읽어 준다(열려 있을 때만 알리면 놓친다)
  @AccessibilityFocusState private var triggerFocused: Bool
  @State private var drill: [Int] = []
  @State private var query = ""
  @State private var picks = 0
  /// 연 때의 갈래(시트인가) — 열린 동안 지킨다
  @State private var frozenSheet: Bool?
  @State private var panelHeight: CGFloat = 0
  @Environment(\.tenseigo) private var ts
  @Environment(\.isEnabled) private var isEnabled
  @Environment(\.horizontalSizeClass) private var sizeClass

  /// `levels` 는 단계마다 읽어 주는 이름(예: 급 · 단원 · 장면 — 없으면 「1번째 목록」), `separator` 는 칸에 보일 경로 사이 글자(기본 「 / 」)
  public init(_ label: String, options: [TCascaderOption], levels: [String]? = nil, path: Binding<[String]>, searchable: Bool = false, changeOnSelect: Bool = false, separator: String? = nil, placeholder: String? = nil, help: String? = nil, reserveHelp: Bool = true, status: TFieldStatus = .default, hideLabel: Bool = false) {
    _path = path
    self.label = label
    self.options = options
    self.levels = levels
    self.searchable = searchable
    self.changeOnSelect = changeOnSelect
    self.separator = separator
    self.placeholder = placeholder
    self.help = help
    self.reserveHelp = reserveHelp
    self.status = status
    self.hideLabel = hideLabel
  }

  public var body: some View {
    let t = ts.messages.ui
    let chosen = Self.pathOptions(options, path)
    let shown = chosen.isEmpty ? nil : chosen.map(\.label).joined(separator: separator ?? t.cascaderSeparator)
    let title = TenseigoMessages.fill(t.cascaderPanel, ["label": label])
    // 넓은 화면(아이패드 · 맥)은 칸에 붙는 팝오버, 좁으면 아래 시트(HIG)
    let sheet = TSelectPresentation.auto.usesSheet(compact: sizeClass == .compact, frozen: frozenSheet)
    TFieldFrame(label, hideLabel: hideLabel, status: status, result: nil, help: help, aside: nil, reserveHelp: reserveHelp, disabled: !isEnabled, describesItself: true, content:
      Group {
        if sheet {
          FieldTrigger(label: label, value: shown, placeholder: placeholder ?? t.select, icon: .chevronDown, status: status, open: open, help: help) { open = true }
            .accessibilityFocused($triggerFocused)
            .tSheet(isPresented: $open, title: title) { panel }
        } else {
          TPopover(label: title, isPresented: $open) { _ in
            ScrollView {
              panel.onGeometryChange(for: CGFloat.self) { $0.size.height } action: { panelHeight = $0 }
            }
            .scrollBounceBehavior(.basedOnSize)
            .frame(minHeight: 0, idealHeight: panelHeight, maxHeight: panelHeight)
          } trigger: { toggle, _ in
            FieldTrigger(label: label, value: shown, placeholder: placeholder ?? t.select, icon: .chevronDown, status: status, open: open, help: help, action: toggle)
              .accessibilityFocused($triggerFocused)
          }
          .attachedToField()
        }
      }, announces: open || triggerFocused
    )
    .onChange(of: open) { _, now in frozenSheet = now ? sheet : nil }
    .tenseigoHaptic(.selection, trigger: picks)
    .onChange(of: open) { _, now in
      guard now else { return }
      query = ""
      // 고른 경로의 바로 위 단계에서 연다
      drill = Array(Self.pathIndexes(options, path).dropLast())
    }
  }

  @ViewBuilder
  private var panel: some View {
    let t = ts.messages.ui
    VStack(alignment: .leading, spacing: TenseigoSpace.s2) {
      if searchable {
        TTextField(t.search, variant: .search, value: $query, placeholder: t.search, reserveHelp: false)
      }
      if !query.trimmingCharacters(in: .whitespaces).isEmpty {
        results(Self.search(options, query, changeOnSelect: changeOnSelect))
      } else {
        level
      }
    }
    // 찾는 중에 결과 · 꺾쇠 · 뒤로 줄을 눌러도 키보드가 그대로
    .tenseigoKeepsKeyboard()
  }

  @ViewBuilder
  private var level: some View {
    let t = ts.messages.ui
    let columns = Self.columns(options, drill)
    let depth = Swift.min(drill.count, columns.count - 1)
    let list = columns[depth]
    let chosen = Self.pathIndexes(options, path)
    HStack(spacing: TenseigoSpace.s2) {
      if depth > 0 {
        TIconButton(t.back, icon: .chevronLeft, size: .sm) { drill.removeLast() }
      }
      Text(levels.flatMap { $0.indices.contains(depth) ? $0[depth] : nil } ?? TenseigoMessages.fill(t.cascaderColumn, ["n": depth + 1]))
        .tenseigoText(ts.type.label).foregroundStyle(ts.colors.textMuted)
        .accessibilityAddTraits(.isHeader)
    }
    // id 는 값 경로 — 다른 부모 아래 같은 값(「1과」 등)이 같은 줄로 섞이지 않게
    let parents = (0..<depth).compactMap { d in columns[d].indices.contains(drill[d]) ? columns[d][drill[d]].value : nil }
    ForEach(Array(list.enumerated()), id: \.element.value) { i, o in
      levelRow(i, o, depth: depth, chosen: chosen)
        .id(Self.pathKey(parents + [o.value]))
    }
  }

  private func levelRow(_ i: Int, _ o: TCascaderOption, depth: Int, chosen: [Int]) -> some View {
    Group {
      let onPath = chosen.count > depth && chosen[depth] == i && Array(chosen.prefix(depth)) == Array(drill.prefix(depth))
      Button { tap(i, o, depth: depth) } label: {
        HStack {
          Text(o.label).tenseigoText(ts.type.body, weight: onPath ? .semibold : nil)
            .foregroundStyle(onPath ? ts.colors.accentStrong : ts.colors.text)
            .frame(maxWidth: .infinity, alignment: .leading)
          if onPath && o.children.isEmpty { TIcon(.check, size: .md).foregroundStyle(ts.colors.accentStrong) }
          if !o.children.isEmpty { TIcon(.chevronRight, size: .md).foregroundStyle(ts.colors.textSubtle) }
        }
        .padding(.horizontal, TenseigoSpace.s2)
        .frame(minHeight: TenseigoSize.touch)
        .background(onPath ? ts.colors.accentSoft : .clear, in: RoundedRectangle(cornerRadius: TenseigoRadius.md))
        .contentShape(Rectangle())
      }
      // 목록 줄은 줄어들지 않고 바탕이 옅게 깔린다(TActionSheet · TSelect 줄과 같다)
      .buttonStyle(MenuRowStyle())
      .disabled(o.disabled)
      .opacity(o.disabled ? TenseigoState.disabled : 1)
      .accessibilityAddTraits(onPath ? .isSelected : [])
    }
  }

  /// 값 경로 열쇠 — 「n5/u1/s1」
  nonisolated static func pathKey(_ values: [String]) -> String {
    values.joined(separator: "/")
  }

  private func results(_ found: [[TCascaderOption]]) -> some View {
    let t = ts.messages.ui
    return VStack(alignment: .leading, spacing: 0) {
      Text(t.cascaderResults).tenseigoText(ts.type.label).foregroundStyle(ts.colors.textMuted).accessibilityAddTraits(.isHeader)
      if found.isEmpty {
        Text(t.noMatch).tenseigoText(ts.type.body).foregroundStyle(ts.colors.textMuted).padding(.vertical, TenseigoSpace.s4)
      }
      ForEach(found, id: \.self.pathValues) { p in
        Button { choose(p.map(\.value)) } label: {
          Text(p.map(\.label).joined(separator: separator ?? t.cascaderSeparator))
            .tenseigoText(ts.type.body).foregroundStyle(ts.colors.text)
            .frame(maxWidth: .infinity, minHeight: TenseigoSize.touch, alignment: .leading)
            .padding(.horizontal, TenseigoSpace.s2)
            .contentShape(Rectangle())
        }
        .buttonStyle(MenuRowStyle())
      }
    }
  }

  private func tap(_ i: Int, _ o: TCascaderOption, depth: Int) {
    let here = Array(drill.prefix(depth)) + [i]
    if o.children.isEmpty {
      choose(Self.values(options, here))
    } else {
      if changeOnSelect { set(Self.values(options, here)) }
      drill = here
    }
  }

  private func set(_ values: [String]) {
    if values != path { picks += 1 }
    path = values
  }

  private func choose(_ values: [String]) {
    set(values)
    open = false
  }

  // MARK: 규칙 — 웹 Cascader 와 같다

  /// 경로 value 를 칸으로 — 맞는 칸이 없으면 거기서 멈춘다
  nonisolated static func pathOptions(_ options: [TCascaderOption], _ path: [String]) -> [TCascaderOption] {
    var out: [TCascaderOption] = []
    var level = options
    for v in path {
      guard let o = level.first(where: { $0.value == v }) else { break }
      out.append(o)
      level = o.children
    }
    return out
  }

  /// 경로의 칸 번호
  nonisolated static func pathIndexes(_ options: [TCascaderOption], _ path: [String]) -> [Int] {
    var out: [Int] = []
    var level = options
    for v in path {
      guard let i = level.firstIndex(where: { $0.value == v }) else { break }
      out.append(i)
      level = level[i].children
    }
    return out
  }

  /// 칸 번호 경로를 value 경로로
  nonisolated static func values(_ options: [TCascaderOption], _ indexes: [Int]) -> [String] {
    var out: [String] = []
    var level = options
    for i in indexes where level.indices.contains(i) {
      out.append(level[i].value)
      level = level[i].children
    }
    return out
  }

  /// 보일 목록들 — 맨 위 목록, 그리고 짚은 칸마다 자식이 있으면 그 자식 목록
  nonisolated static func columns(_ options: [TCascaderOption], _ active: [Int]) -> [[TCascaderOption]] {
    var cols = [options]
    for i in active {
      guard let last = cols.last, last.indices.contains(i), !last[i].children.isEmpty else { break }
      cols.append(last[i].children)
    }
    return cols
  }

  /// 모든 단계를 한 번에 찾는다 — 맞는 칸 아래의 끝 칸들(changeOnSelect 면 맞는 중간 칸도). 막힌 칸은 빼고 limit 개까지
  nonisolated static func search(_ options: [TCascaderOption], _ query: String, changeOnSelect: Bool = false, limit: Int = 50) -> [[TCascaderOption]] {
    guard !query.trimmingCharacters(in: .whitespaces).isEmpty else { return [] }
    var out: [[TCascaderOption]] = []
    func hit(_ o: TCascaderOption) -> Bool { TextMatch.matches(query, [o.label] + o.keywords) }
    func walk(_ list: [TCascaderOption], _ path: [TCascaderOption], _ matched: Bool) {
      for o in list {
        if out.count >= limit || o.disabled { continue }
        let p = path + [o]
        let m = matched || hit(o)
        if !o.children.isEmpty {
          if changeOnSelect && hit(o) { out.append(p) }
          walk(o.children, p, m)
        } else if m {
          out.append(p)
        }
      }
    }
    walk(options, [], false)
    return out
  }
}

extension Array where Element == TCascaderOption {
  /// 찾은 길의 값 경로 — 목록 id(옵션 전체를 견주지 않게)
  var pathValues: String { TCascader.pathKey(map(\.value)) }
}
