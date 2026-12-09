import SwiftUI

/// TTree 의 줄 하나 — children 이 없거나 비면 잎
public struct TTreeNode: Identifiable, Sendable {
  public let id: String
  public let label: String
  public let children: [TTreeNode]
  public let disabled: Bool
  /// 줄 끝 작은 글자(개수 · 상태)
  public let trailing: String?
  /// 글자 언어 — 일본어 줄이면 `.ja`(일본어 글꼴)
  public let language: TenseigoLanguage?

  public init(id: String, label: String, children: [TTreeNode] = [], disabled: Bool = false, trailing: String? = nil, language: TenseigoLanguage? = nil) {
    self.id = id
    self.label = label
    self.children = children
    self.disabled = disabled
    self.trailing = trailing
    self.language = language
  }
}

/// 펼쳐 보는 계층(급 → 단원 → 장면). 줄 하나를 고르고(`selection`), `checked` 를 주면 줄마다 세 갈래 체크 상자(켜짐 · 꺼짐 · 일부)를 둔다 — 체크는 잎 id 만 들고 부모는 잎에서 계산한다.
/// 펼치면 자식이 gentle 스프링으로 나타나고 화살표가 90° 돈다(동작 줄이기면 바로). 닫힌 자식은 그리지 않아 읽지 않는다. 체크가 바뀌면 선택 진동.
/// 하드웨어 키보드: Tab 으로 들어오면 ↑↓ 줄 옮김 · → 펼치기(펼쳤으면 첫 자식) · ← 접기(아니면 부모) · Home · End, Return 고르기, Space 체크(체크 상자가 없으면 고르기).
public struct TTree: View {
  private let label: String
  private let nodes: [TTreeNode]
  private let expandedBinding: Binding<Set<String>>?
  private let selectionBinding: Binding<String?>?
  private let checkedBinding: Binding<Set<String>>?
  // 화면에 그리는 펼친 줄 — 제어형이면 바깥 값을 따라간다. 움직임은 이 값에만 건다
  @State private var ownExpanded: Set<String>
  @State private var ownSelection: String?
  @State private var checkTick = 0
  /// 키보드 포커스 줄 — 트리가 포커스를 받는 동안만 고리를 그린다
  @State private var cursor: String?
  @FocusState private var focused: Bool
  @Environment(\.tenseigo) private var ts

  /// 펼침 · 고른 줄 · 체크를 주면 부르는 쪽이 가진다(비우면 트리가 스스로 기억 — 처음 펼친 줄은 `defaultExpanded`). `checked` 를 주면 체크 상자가 생긴다
  public init(
    _ label: String,
    nodes: [TTreeNode],
    expanded: Binding<Set<String>>? = nil,
    defaultExpanded: Set<String> = [],
    selection: Binding<String?>? = nil,
    checked: Binding<Set<String>>? = nil
  ) {
    self.label = label
    self.nodes = nodes
    expandedBinding = expanded
    selectionBinding = selection
    checkedBinding = checked
    _ownExpanded = State(initialValue: expanded?.wrappedValue ?? defaultExpanded)
    _ownSelection = State(initialValue: nil)
  }

  private var expanded: Set<String> { ownExpanded }
  private var selected: String? { selectionBinding?.wrappedValue ?? ownSelection }

  public var body: some View {
    let index = checkedBinding == nil ? [:] : TTreeRules.countedLeafIndex(nodes)
    let visible = TTreeRules.visible(nodes, expanded: expanded)
    let at = TTreeRules.cursor(cursor, selected: selected, visible: visible)
    VStack(alignment: .leading, spacing: 0) {
      ForEach(visible, id: \.node.id) { item in
        row(item.node, level: item.level, index: index)
          .overlay {
            RoundedRectangle(cornerRadius: TenseigoRadius.md)
              .stroke(ts.colors.focus, lineWidth: FocusRingGeometry.width)
              .opacity(focused && item.node.id == at ? 1 : 0)
              .allowsHitTesting(false)
          }
          .transition(.opacity)
      }
    }
    // 하드웨어 키보드 — 트리 하나가 Tab 한 자리, 줄 사이는 화살표(웹 Tree 와 같다)
    .focusable()
    .focused($focused)
    .focusEffectDisabled()
    .onKeyPress(keys: [.upArrow, .downArrow, .leftArrow, .rightArrow, .home, .end, .return, .space]) { press in
      key(press.key, at: at, visible: visible)
    }
    .tenseigoHaptic(.selection, trigger: checkTick)
    .accessibilityElement(children: .contain)
    .accessibilityLabel(label)
    // 바깥에서 바꾼 펼침도 누를 때와 같은 움직임으로
    .onChange(of: expandedBinding?.wrappedValue) { _, next in
      guard let next, next != ownExpanded else { return }
      withAnimation(motion) { ownExpanded = next }
    }
  }

  private var motion: Animation? { ts.reduceMotion ? nil : ts.springs.gentle }

  private func key(_ key: KeyEquivalent, at: String?, visible: [TTreeRules.Visible]) -> KeyPress.Result {
    guard let at, let node = visible.first(where: { $0.node.id == at })?.node else { return .ignored }
    switch key {
    case .return:
      select(node)
    case .space:
      if checkedBinding != nil { toggleCheck(node) } else { select(node) }
    default:
      guard let move = TTreeRules.Move(key), let step = TTreeRules.step(move, from: at, visible: visible, expanded: expanded) else { return .ignored }
      switch step {
      case .focus(let id): cursor = id
      case .toggle(let id):
        cursor = id
        toggleExpand(id)
      }
    }
    return .handled
  }

  private func toggleExpand(_ id: String) {
    var next = expandedBinding?.wrappedValue ?? ownExpanded
    if next.contains(id) { next.remove(id) } else { next.insert(id) }
    guard let expandedBinding else {
      withAnimation(motion) { ownExpanded = next }
      return
    }
    // 앱 바인딩은 움직임 없이 쓴다 — 그 값을 읽는 앱의 다른 뷰까지 함께 움직이지 않게. 화면은 앱이 받아들인 값을 따른다
    var plain = Transaction()
    plain.disablesAnimations = true
    withTransaction(plain) { expandedBinding.wrappedValue = next }
    withAnimation(motion) { ownExpanded = expandedBinding.wrappedValue }
  }

  private func select(_ node: TTreeNode) {
    cursor = node.id
    guard !node.disabled else { return }
    if let selectionBinding { selectionBinding.wrappedValue = node.id } else { ownSelection = node.id }
  }

  private func toggleCheck(_ node: TTreeNode) {
    guard !node.disabled, let checkedBinding else { return }
    checkedBinding.wrappedValue = TTreeRules.toggled(node, checked: checkedBinding.wrappedValue)
    checkTick += 1
  }

  private func row(_ node: TTreeNode, level: Int, index: [String: [TTreeNode]]) -> some View {
    let ui = ts.messages.ui
    let parent = !node.children.isEmpty
    let open = expanded.contains(node.id)
    let isSelected = selected == node.id
    let state = checkedBinding.map { TTreeRules.checkState(node, checked: $0.wrappedValue, index: index) }
    return HStack(alignment: .top, spacing: 0) {
      // 펼침 화살표 — 누르는 곳 44
      ZStack {
        if parent {
          TIcon(.chevronRight, size: .md)
            .foregroundStyle(ts.colors.textSubtle)
            .rotationEffect(.degrees(open ? 90 : 0))
            .animation(ts.reduceMotion ? nil : ts.springs.snappy, value: open)
        }
      }
      .frame(width: TenseigoSize.touch, height: TenseigoSize.touch)
      .contentShape(Rectangle())
      .onTapGesture { toggleExpand(node.id) }
      // 잎 줄의 화살표 자리는 누름을 받지 않는다 — 줄 고르기로 넘어가게
      .allowsHitTesting(parent)
      if let state {
        CheckboxBox(checked: state == .checked, indeterminate: state == .mixed, invalid: false)
          .frame(height: TenseigoSize.touch)
          .padding(.trailing, TenseigoSpace.s2)
          .contentShape(Rectangle())
          .onTapGesture { toggleCheck(node) }
      }
      Text(node.label)
        .tenseigoText(ts.type.body, family: node.language == .ja ? .jp : .sans, weight: isSelected ? .semibold : nil)
        .foregroundStyle(ts.colors.text)
        .padding(.vertical, TenseigoSpace.s2)
        .frame(maxWidth: .infinity, minHeight: TenseigoSize.touch, alignment: .leading)
      if let trailing = node.trailing {
        Text(trailing).tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted)
          .frame(minHeight: TenseigoSize.touch)
          .padding(.leading, TenseigoSpace.s3)
      }
    }
    .padding(.leading, TenseigoSpace.s6 * CGFloat(level))
    .padding(.trailing, TenseigoSpace.s3)
    .background(isSelected ? ts.colors.accentSoft : .clear, in: RoundedRectangle(cornerRadius: TenseigoRadius.md))
    .contentShape(Rectangle())
    .onTapGesture { select(node) }
    .opacity(node.disabled ? TenseigoState.disabled : 1)
    // 꺼진 줄은 읽기에서도 꺼짐으로(누름은 select · toggleCheck 가 막는다)
    .disabled(node.disabled)
    // 줄 하나가 한 자리 — 체크 상자 모드는 체크가, 아니면 고르기가 두 번 누르기. 펼치기는 동작으로
    .modifier(TreeRowReading(
      label: [node.label, node.trailing].compactMap(\.self).joined(separator: ", "),
      parent: parent, open: open, selected: isSelected, state: state, messages: ui,
      select: { select(node) }, toggleCheck: { toggleCheck(node) }, toggleExpand: { toggleExpand(node.id) }
    ))
  }
}

/// 줄 읽기 — 체크 상자 모드는 토글(켬 · 끔, 일부는 값으로 덮음), 아니면 버튼(고름 · 펼침 상태 값)
private struct TreeRowReading: ViewModifier {
  let label: String
  let parent: Bool
  let open: Bool
  let selected: Bool
  let state: TTreeRules.CheckState?
  let messages: TenseigoMessages.UI
  let select: () -> Void
  let toggleCheck: () -> Void
  let toggleExpand: () -> Void

  func body(content: Content) -> some View {
    let expandName = TTreeRules.expandName(open: open, messages)
    let expandState = parent ? (open ? messages.accordionExpanded : messages.accordionCollapsed) : ""
    if let state {
      content
        .accessibilityRepresentation {
          // 일부 체크 · 펼침 상태는 값으로 — 힌트는 설정에 따라 읽지 않는다
          Toggle(isOn: Binding(get: { state == .checked }, set: { _ in toggleCheck() })) { Text(label) }
            .accessibilityValue(TTreeRules.checkValue(mixed: state == .mixed, expandState: expandState, messages))
        }
        .accessibilityAddTraits(selected ? .isSelected : [])
        .modifier(ExpandAction(enabled: parent, name: expandName, action: toggleExpand))
    } else {
      content
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(label)
        .accessibilityValue(expandState)
        .accessibilityAddTraits(selected ? [.isButton, .isSelected] : .isButton)
        .accessibilityAction { select() }
        .modifier(ExpandAction(enabled: parent, name: expandName, action: toggleExpand))
    }
  }
}

private struct ExpandAction: ViewModifier {
  let enabled: Bool
  let name: String
  let action: () -> Void

  func body(content: Content) -> some View {
    if enabled { content.accessibilityAction(named: name, action) } else { content }
  }
}

/// 화면과 테스트가 같이 쓰는 규칙 — 웹 visibleTreeItems · checkStateOf · toggleChecked 와 같다
enum TTreeRules {
  enum CheckState: Equatable {
    case checked, unchecked, mixed
  }

  struct Visible {
    let node: TTreeNode
    let level: Int
  }

  /// 보이는 줄 — 펼친 부모의 자식만, 깊이와 함께(맨 위 0)
  static func visible(_ nodes: [TTreeNode], expanded: Set<String>, level: Int = 0) -> [Visible] {
    nodes.flatMap { n -> [Visible] in
      [Visible(node: n, level: level)] + (expanded.contains(n.id) ? visible(n.children, expanded: expanded, level: level + 1) : [])
    }
  }

  /// 체크 상자 줄이 읽는 값 — 일부 체크 · 펼침 상태를 이어서(둘 다 없으면 빈 값)
  static func checkValue(mixed: Bool, expandState: String, _ ui: TenseigoMessages.UI) -> String {
    [mixed ? ui.checkboxMixed : "", expandState].filter { !$0.isEmpty }.joined(separator: ", ")
  }

  /// 키보드 포커스 줄 — 지난 포커스 줄이 보이면 그 줄, 없으면 고른 줄, 그것도 안 보이면 첫 줄(웹 Tree 와 같다)
  static func cursor(_ last: String?, selected: String?, visible: [Visible]) -> String? {
    let ids = visible.map(\.node.id)
    return [last, selected].compactMap(\.self).first(where: ids.contains) ?? ids.first
  }

  /// 줄 옮기는 키
  enum Move: Equatable {
    case up, down, left, right, home, end

    init?(_ key: KeyEquivalent) {
      switch key {
      case .upArrow: self = .up
      case .downArrow: self = .down
      case .leftArrow: self = .left
      case .rightArrow: self = .right
      case .home: self = .home
      case .end: self = .end
      default: return nil
      }
    }
  }

  /// 키 하나의 결과 — 포커스를 옮기거나 그 줄을 펼치고 접는다
  enum Step: Equatable {
    case focus(String)
    case toggle(String)
  }

  /// ↓↑ 보이는 다음 · 이전 줄, → 닫힌 부모는 펼치고 펼친 부모는 첫 자식, ← 펼친 부모는 접고 아니면 부모, Home · End 처음 · 끝. 갈 곳이 없으면 nil
  static func step(_ move: Move, from id: String, visible: [Visible], expanded: Set<String>) -> Step? {
    guard let i = visible.firstIndex(where: { $0.node.id == id }) else { return nil }
    let row = visible[i]
    let parent = !row.node.children.isEmpty
    let open = expanded.contains(id)
    switch move {
    case .down: return i + 1 < visible.count ? .focus(visible[i + 1].node.id) : nil
    case .up: return i > 0 ? .focus(visible[i - 1].node.id) : nil
    case .home: return visible.first.map { .focus($0.node.id) }
    case .end: return visible.last.map { .focus($0.node.id) }
    case .right:
      guard parent else { return nil }
      return open ? (i + 1 < visible.count ? .focus(visible[i + 1].node.id) : nil) : .toggle(id)
    case .left:
      if parent && open { return .toggle(id) }
      return visible[..<i].last { $0.level == row.level - 1 }.map { .focus($0.node.id) }
    }
  }

  /// 펼치기 동작 이름 — 열려 있으면 「접기」, 닫혀 있으면 「펼치기」(TJsonViewer · TTreeSelect 도 같은 키)
  static func expandName(open: Bool, _ ui: TenseigoMessages.UI) -> String {
    open ? ui.treeCollapse : ui.treeExpand
  }

  static func leaves(_ node: TTreeNode) -> [TTreeNode] {
    node.children.isEmpty ? [node] : node.children.flatMap(leaves)
  }

  /// 부모 상태를 셀 잎 — 비활성 아닌 잎, 다 비활성이면 모두
  static func countedLeaves(_ node: TTreeNode) -> [TTreeNode] {
    counted(leaves(node))
  }

  static func counted(_ all: [TTreeNode]) -> [TTreeNode] {
    let enabled = all.filter { !$0.disabled }
    return enabled.isEmpty ? all : enabled
  }

  /// 마디마다 셀 잎을 한 번에 — 줄마다 잎을 다시 훑지 않게(그리기 한 번에 한 번)
  static func countedLeafIndex(_ nodes: [TTreeNode]) -> [String: [TTreeNode]] {
    var index: [String: [TTreeNode]] = [:]
    @discardableResult
    func walk(_ n: TTreeNode) -> [TTreeNode] {
      let all = n.children.isEmpty ? [n] : n.children.flatMap { walk($0) }
      index[n.id] = counted(all)
      return all
    }
    nodes.forEach { walk($0) }
    return index
  }

  /// `index` 를 주면 미리 센 잎을 쓴다(countedLeafIndex)
  static func checkState(_ node: TTreeNode, checked: Set<String>, index: [String: [TTreeNode]]? = nil) -> CheckState {
    if node.children.isEmpty { return checked.contains(node.id) ? .checked : .unchecked }
    let ls = index?[node.id] ?? countedLeaves(node)
    let on = ls.filter { checked.contains($0.id) }.count
    return on == 0 ? .unchecked : on == ls.count ? .checked : .mixed
  }

  /// 줄을 체크했을 때의 새 체크(잎 id) — 부모는 다 켜져 있으면 끄고, 아니면 다 켠다. 비활성 잎은 그대로
  static func toggled(_ node: TTreeNode, checked: Set<String>) -> Set<String> {
    var set = checked
    let ls = leaves(node).filter { !$0.disabled }
    let allOn = !ls.isEmpty && ls.allSatisfy { set.contains($0.id) }
    for l in ls {
      if allOn { set.remove(l.id) } else { set.insert(l.id) }
    }
    return set
  }
}
