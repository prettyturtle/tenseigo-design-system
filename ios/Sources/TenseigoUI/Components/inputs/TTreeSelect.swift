import SwiftUI

/// 마디는 TTree 와 같은 TTreeNode 를 쓴다.
/// 나무 고르기 — 입력칸 모양 버튼을 누르면 아래 시트에 나무가 열린다(급 → 단원 → 장면). 하나 고르기는 잎을 누르면 닫히고,
/// 여럿 고르기는 체크 상자로 잎을 켜고 끈다(부모는 잎에서 계산 — 모두 · 일부 · 없음). 찾기 칸을 두면 이름으로 좁히고 맞는 길을 펼친다.
public struct TTreeSelect: View {
  private enum Selection {
    case single(Binding<String>, selectableParents: Bool)
    case multiple(Binding<[String]>)
  }

  private let label: String
  private let nodes: [TTreeNode]
  private let selection: Selection
  private let searchable: Bool
  private let placeholder: String?
  private let emptyText: String?
  private let help: String?
  private let reserveHelp: Bool
  private let status: TFieldStatus
  private let hideLabel: Bool
  private let defaultExpanded: [String]
  @State private var open = false
  /// 읽기 초점이 칸 단추에 있다 — 고르고 닫힌 뒤 세운 오류도 읽어 준다(열려 있을 때만 알리면 놓친다)
  @AccessibilityFocusState private var triggerFocused: Bool
  @State private var query = ""
  @State private var expanded: Set<String>
  @State private var picks = 0
  /// 연 때의 갈래(시트인가) — 열린 동안 지킨다
  @State private var frozenSheet: Bool?
  @State private var panelHeight: CGFloat = 0
  @Environment(\.tenseigo) private var ts
  @Environment(\.isEnabled) private var isEnabled
  @Environment(\.horizontalSizeClass) private var sizeClass

  /// 하나 고르기 — `value` 는 고른 마디 id(빈 글은 안 고름). `selectableParents` 면 자식이 있는 마디도 고른다(기본은 누르면 펼치기만)
  public init(_ label: String, nodes: [TTreeNode], value: Binding<String>, selectableParents: Bool = false, searchable: Bool = false, defaultExpanded: [String] = [], placeholder: String? = nil, emptyText: String? = nil, help: String? = nil, reserveHelp: Bool = true, status: TFieldStatus = .default, hideLabel: Bool = false) {
    self.init(label, nodes: nodes, selection: .single(value, selectableParents: selectableParents), searchable: searchable, defaultExpanded: defaultExpanded, placeholder: placeholder, emptyText: emptyText, help: help, reserveHelp: reserveHelp, status: status, hideLabel: hideLabel)
  }

  /// 여럿 고르기 — `value` 는 체크한 잎 id
  public init(_ label: String, nodes: [TTreeNode], multiple: Bool, value: Binding<[String]>, searchable: Bool = false, defaultExpanded: [String] = [], placeholder: String? = nil, emptyText: String? = nil, help: String? = nil, reserveHelp: Bool = true, status: TFieldStatus = .default, hideLabel: Bool = false) {
    let single = Binding<String>(get: { value.wrappedValue.first ?? "" }, set: { value.wrappedValue = $0.isEmpty ? [] : [$0] })
    self.init(label, nodes: nodes, selection: multiple ? .multiple(value) : .single(single, selectableParents: false), searchable: searchable, defaultExpanded: defaultExpanded, placeholder: placeholder, emptyText: emptyText, help: help, reserveHelp: reserveHelp, status: status, hideLabel: hideLabel)
  }

  private init(_ label: String, nodes: [TTreeNode], selection: Selection, searchable: Bool, defaultExpanded: [String], placeholder: String?, emptyText: String?, help: String?, reserveHelp: Bool, status: TFieldStatus, hideLabel: Bool) {
    self.label = label
    self.nodes = nodes
    self.selection = selection
    self.searchable = searchable
    self.placeholder = placeholder
    self.emptyText = emptyText
    self.help = help
    self.reserveHelp = reserveHelp
    self.status = status
    self.hideLabel = hideLabel
    self.defaultExpanded = defaultExpanded
    _expanded = State(initialValue: Set(defaultExpanded))
  }

  public var body: some View {
    let t = ts.messages.ui
    // 넓은 화면(아이패드 · 맥)은 칸에 붙는 팝오버, 좁으면 아래 시트(HIG)
    let sheet = TSelectPresentation.auto.usesSheet(compact: sizeClass == .compact, frozen: frozenSheet)
    TFieldFrame(label, hideLabel: hideLabel, status: status, result: nil, help: help, aside: nil, reserveHelp: reserveHelp, disabled: !isEnabled, describesItself: true, content:
      Group {
        if sheet {
          FieldTrigger(label: label, value: shown(t), placeholder: placeholder ?? t.select, icon: .chevronDown, status: status, open: open, help: help) { open = true }
            .accessibilityFocused($triggerFocused)
            .tSheet(isPresented: $open, title: label) { panel }
        } else {
          TPopover(label: label, isPresented: $open) { _ in
            ScrollView {
              panel.onGeometryChange(for: CGFloat.self) { $0.size.height } action: { panelHeight = $0 }
            }
            .scrollBounceBehavior(.basedOnSize)
            .frame(minHeight: 0, idealHeight: panelHeight, maxHeight: panelHeight)
          } trigger: { toggle, _ in
            FieldTrigger(label: label, value: shown(t), placeholder: placeholder ?? t.select, icon: .chevronDown, status: status, open: open, help: help, action: toggle)
              .accessibilityFocused($triggerFocused)
          }
          .attachedToField()
        }
      }, announces: open || triggerFocused
    )
    .onChange(of: open) { _, now in frozenSheet = now ? sheet : nil }
    .tenseigoHaptic(.selection, trigger: picks)
    // 열 때 고른 마디까지 펼친다. 지난번에 찾았으면 찾느라 펼친 마디는 처음 펼침으로 되돌린다(웹 TreeSelect 와 같다)
    .onChange(of: open) { _, now in
      guard now else { return }
      let searched = !query.trimmingCharacters(in: .whitespaces).isEmpty
      query = ""
      expanded = Self.reopened(expanded, defaultExpanded: defaultExpanded, searched: searched, chosen: chosen, nodes: nodes)
    }
    // 찾는 말이 바뀌면 맞는 길을 다 펼친다 — 그 뒤 펼치기 · 접기는 그대로 듣는다(웹 TreeSelect 와 같다)
    .onChange(of: query) { _, now in
      if !now.trimmingCharacters(in: .whitespaces).isEmpty { expanded = Set(Self.branchIds(Self.filter(nodes, now))) }
    }
  }

  private var chosen: [String] {
    switch selection {
    case .single(let b, _): b.wrappedValue.isEmpty ? [] : [b.wrappedValue]
    case .multiple(let b): b.wrappedValue
    }
  }

  private func shown(_ t: TenseigoMessages.UI) -> String? {
    switch selection {
    case .single(let b, _):
      return Self.find(nodes, b.wrappedValue)?.label
    case .multiple(let b):
      let labels = b.wrappedValue.compactMap { Self.find(nodes, $0)?.label }
      return labels.isEmpty ? nil : Self.summary(labels, t.treeSelectSummary)
    }
  }

  @ViewBuilder
  private var panel: some View {
    let t = ts.messages.ui
    let shownNodes = Self.filter(nodes, query)
    let open = expanded
    // 부모 체크 상태를 셀 잎을 한 번에 — 원래 나무로 센다(좁힌 나무는 일부 잎만 있다)
    let index = TTreeRules.countedLeafIndex(nodes)
    VStack(alignment: .leading, spacing: TenseigoSpace.s2) {
      if searchable {
        let search = TenseigoMessages.fill(t.treeSelectSearch, ["label": label])
        TTextField(search, variant: .search, value: $query, placeholder: search, reserveHelp: false)
      }
      if shownNodes.isEmpty {
        Text(emptyText ?? t.noMatch).tenseigoText(ts.type.body).foregroundStyle(ts.colors.textMuted)
          .padding(.vertical, TenseigoSpace.s4)
      }
      ForEach(TTreeRules.visible(shownNodes, expanded: open), id: \.node.id) { item in
        row(item.node, level: item.level, isOpen: open.contains(item.node.id), index: index)
      }
      if case .multiple(let b) = selection {
        // 여럿 고르기는 시트가 닫히지 않는다 — 모두 풀기 · 닫기를 아래에
        HStack(spacing: TenseigoSpace.s2) {
          TButton(t.treeSelectClear, variant: .ghost, size: .sm) { b.wrappedValue = [] }
            .disabled(b.wrappedValue.isEmpty)
          Spacer(minLength: 0)
          TButton(t.close, variant: .secondary, size: .sm) { self.open = false }
        }
        .padding(.top, TenseigoSpace.s2)
      }
    }
    // 찾는 중에 펼치기 꺾쇠 · 줄을 눌러도 키보드가 그대로
    .tenseigoKeepsKeyboard()
  }

  private func row(_ node: TTreeNode, level: Int, isOpen: Bool, index: [String: [TTreeNode]]) -> some View {
    let t = ts.messages.ui
    return HStack(spacing: TenseigoSpace.s1) {
      if !node.children.isEmpty {
        // 이름은 「<마디> 펼치기 · 접기」 — TTree · TJsonViewer 와 같은 키
        TIconButton("\(node.label) \(TTreeRules.expandName(open: isOpen, t))", icon: isOpen ? .chevronDown : .chevronRight, size: .sm) { toggle(node.id) }
          .accessibilityValue(isOpen ? t.accordionExpanded : t.accordionCollapsed)
      } else {
        Color.clear.frame(width: TenseigoComponent.IconButton.sizeSm, height: TenseigoComponent.IconButton.sizeSm)
      }
      switch selection {
      case .single(let b, let parents):
        let picked = b.wrappedValue == node.id
        Button {
          if !node.children.isEmpty && !parents { toggle(node.id) } else {
            b.wrappedValue = node.id
            picks += 1
            open = false
          }
        } label: {
          HStack {
            Text(node.label).tenseigoText(ts.type.body, weight: picked ? .semibold : nil)
              .foregroundStyle(picked ? ts.colors.accentStrong : ts.colors.text)
              .frame(maxWidth: .infinity, alignment: .leading)
            if picked { TIcon(.check, size: .md).foregroundStyle(ts.colors.accentStrong) }
          }
          .padding(.horizontal, TenseigoSpace.s2)
          .frame(minHeight: TenseigoSize.touch)
          .background(picked ? ts.colors.accentSoft : .clear, in: RoundedRectangle(cornerRadius: TenseigoRadius.md))
          .contentShape(Rectangle())
        }
        // 목록 줄은 줄어들지 않고 바탕이 옅게 깔린다(TActionSheet · TSelect 줄과 같다)
        .buttonStyle(MenuRowStyle())
        .disabled(node.disabled)
        .accessibilityAddTraits(picked ? .isSelected : [])
      case .multiple(let b):
        let state = TTreeRules.checkState(node, checked: Set(b.wrappedValue), index: index)
        // 진동은 체크 상자 줄이 낸다 — 여기서 또 울리면 두 번
        CheckboxControl(
          label: Text(node.label),
          checked: Binding(get: { state == .checked }, set: { _ in
            b.wrappedValue = Self.toggle(node, b.wrappedValue)
          }),
          indeterminate: state == .mixed
        )
        .disabled(node.disabled)
      }
    }
    .padding(.leading, TenseigoSpace.s5 * CGFloat(level))
    .opacity(node.disabled ? TenseigoState.disabled : 1)
  }

  private func toggle(_ id: String) {
    if expanded.contains(id) { expanded.remove(id) } else { expanded.insert(id) }
  }

  // MARK: 규칙 — 웹 TreeSelect · Tree 와 같다(보이는 줄 · 잎 · 체크 상태는 TTreeRules 를 같이 쓴다)

  nonisolated static func find(_ nodes: [TTreeNode], _ id: String) -> TTreeNode? {
    for n in nodes {
      if n.id == id { return n }
      if let hit = find(n.children, id) { return hit }
    }
    return nil
  }

  /// 찾는 말로 좁힌 나무 — 이름이 맞는 마디는 아래를 통째로, 맞는 자손이 있는 마디는 그 길만
  nonisolated static func filter(_ nodes: [TTreeNode], _ query: String) -> [TTreeNode] {
    if query.trimmingCharacters(in: .whitespaces).isEmpty { return nodes }
    return nodes.compactMap { n in
      if TextMatch.matches(query, [n.label]) { return n }
      let sub = filter(n.children, query)
      return sub.isEmpty ? nil : TTreeNode(id: n.id, label: n.label, children: sub, disabled: n.disabled, trailing: n.trailing, language: n.language)
    }
  }

  /// 마디까지 가는 길(조상 id, 위에서부터) — 없으면 nil
  nonisolated static func path(_ nodes: [TTreeNode], to id: String, trail: [String] = []) -> [String]? {
    for n in nodes {
      if n.id == id { return trail }
      if let hit = path(n.children, to: id, trail: trail + [n.id]) { return hit }
    }
    return nil
  }

  /// 다시 열 때 펼칠 마디 — 찾았었으면 처음 펼침, 아니면 지금 펼침에 고른 마디까지의 길을 더한다
  nonisolated static func reopened(_ expanded: Set<String>, defaultExpanded: [String], searched: Bool, chosen: [String], nodes: [TTreeNode]) -> Set<String> {
    let opened = chosen.flatMap { path(nodes, to: $0) ?? [] }
    guard !opened.isEmpty || searched else { return expanded }
    return (searched ? Set(defaultExpanded) : expanded).union(opened)
  }

  /// 자식이 있는 마디 id 전부 — 찾는 중에는 좁힌 나무를 다 펼친다
  nonisolated static func branchIds(_ nodes: [TTreeNode]) -> [String] {
    nodes.flatMap { !$0.children.isEmpty ? [$0.id] + branchIds($0.children) : [] }
  }

  /// 줄 하나를 눌렀을 때 — 계산은 TTreeRules.toggled, 고른 순서는 지키고 새로 켠 잎은 나무 차례대로 뒤에 붙인다
  nonisolated static func toggle(_ n: TTreeNode, _ checked: [String]) -> [String] {
    let next = TTreeRules.toggled(n, checked: Set(checked))
    let kept = checked.filter(next.contains)
    let added = TTreeRules.leaves(n).map(\.id).filter { next.contains($0) && !checked.contains($0) }
    return kept + added
  }

  /// 여럿 고른 칸 글자 — 하나면 그 이름, 여럿이면 「첫 이름 외 n개」
  nonisolated static func summary(_ labels: [String], _ template: String) -> String {
    guard labels.count > 1 else { return labels.first ?? "" }
    return TenseigoMessages.fill(template, ["first": labels[0], "n": labels.count - 1])
  }
}
