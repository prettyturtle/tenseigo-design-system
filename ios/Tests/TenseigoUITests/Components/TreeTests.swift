import Testing
@testable import TenseigoUI

@Suite struct TreeTests {
  let tree = [
    TTreeNode(id: "m", label: "중학교", children: [
      TTreeNode(id: "m1", label: "1학기", children: [TTreeNode(id: "a", label: "첫 등교"), TTreeNode(id: "b", label: "부활동"), TTreeNode(id: "c", label: "잠김", disabled: true)]),
      TTreeNode(id: "m2", label: "2학기"),
    ]),
    TTreeNode(id: "k", label: "유치원"),
  ]

  @Test func visibleRowsFollowExpansion() {
    #expect(TTreeRules.visible(tree, expanded: []).map(\.node.id) == ["m", "k"])
    #expect(TTreeRules.visible(tree, expanded: ["m"]).map(\.node.id) == ["m", "m1", "m2", "k"])
    #expect(TTreeRules.visible(tree, expanded: ["m", "m1"]).map(\.level) == [0, 1, 2, 2, 2, 1, 0])
    // 닫힌 부모 안의 펼침은 보이지 않는다
    #expect(TTreeRules.visible(tree, expanded: ["m1"]).map(\.node.id) == ["m", "k"])
  }

  /// 하드웨어 키보드 — 웹 Tree 의 화살표 규칙과 같다
  @Test func arrowKeysFollowTheTreePattern() {
    let open: Set<String> = ["m", "m1"]
    let rows = TTreeRules.visible(tree, expanded: open)
    #expect(TTreeRules.step(.down, from: "m", visible: rows, expanded: open) == .focus("m1"))
    #expect(TTreeRules.step(.up, from: "m", visible: rows, expanded: open) == nil)
    #expect(TTreeRules.step(.end, from: "m", visible: rows, expanded: open) == .focus("k"))
    #expect(TTreeRules.step(.home, from: "b", visible: rows, expanded: open) == .focus("m"))
    // → 펼친 부모는 첫 자식, 닫힌 부모는 펼친다, 잎은 그대로
    #expect(TTreeRules.step(.right, from: "m1", visible: rows, expanded: open) == .focus("a"))
    #expect(TTreeRules.step(.right, from: "m2", visible: rows, expanded: open) == nil)
    let closed = TTreeRules.visible(tree, expanded: [])
    #expect(TTreeRules.step(.right, from: "m", visible: closed, expanded: []) == .toggle("m"))
    // ← 펼친 부모는 접고, 그 밖에는 부모로(맨 위 줄은 그대로)
    #expect(TTreeRules.step(.left, from: "m1", visible: rows, expanded: open) == .toggle("m1"))
    #expect(TTreeRules.step(.left, from: "b", visible: rows, expanded: open) == .focus("m1"))
    #expect(TTreeRules.step(.left, from: "k", visible: rows, expanded: open) == nil)
  }

  /// Tab 으로 들어오면 지난 포커스 줄 → 고른 줄 → 첫 줄(보이는 줄 중에서)
  @Test func keyboardCursorFallsBackToSelectionThenFirst() {
    let rows = TTreeRules.visible(tree, expanded: [])
    #expect(TTreeRules.cursor("k", selected: "m", visible: rows) == "k")
    #expect(TTreeRules.cursor("a", selected: "k", visible: rows) == "k")
    #expect(TTreeRules.cursor(nil, selected: nil, visible: rows) == "m")
  }

  /// 체크 상자 줄은 일부 체크 · 펼침 상태를 값으로 읽는다(힌트가 아니라)
  @Test func checkRowReadsExpandStateAsValue() {
    let ui = TenseigoMessages.builtin(.ko).ui
    #expect(TTreeRules.checkValue(mixed: true, expandState: ui.accordionExpanded, ui) == "\(ui.checkboxMixed), \(ui.accordionExpanded)")
    #expect(TTreeRules.checkValue(mixed: false, expandState: ui.accordionCollapsed, ui) == ui.accordionCollapsed)
    #expect(TTreeRules.checkValue(mixed: false, expandState: "", ui).isEmpty)
  }

  @Test func parentStateComesFromLeaves() {
    let m1 = tree[0].children[0]
    #expect(TTreeRules.checkState(m1, checked: []) == .unchecked)
    #expect(TTreeRules.checkState(m1, checked: ["a"]) == .mixed)
    // 비활성 잎은 세지 않는다
    #expect(TTreeRules.checkState(m1, checked: ["a", "b"]) == .checked)
    #expect(TTreeRules.checkState(tree[0], checked: ["a", "b"]) == .mixed)
  }

  @Test func toggleTurnsAllOnOrOffSkippingDisabled() {
    let m1 = tree[0].children[0]
    #expect(TTreeRules.toggled(m1, checked: ["a"]) == ["a", "b"])
    #expect(TTreeRules.toggled(m1, checked: ["a", "b"]) == [])
    #expect(TTreeRules.toggled(tree[0].children[1], checked: []) == ["m2"])
    // 비활성 잎의 체크는 그대로
    #expect(TTreeRules.toggled(m1, checked: ["a", "b", "c"]) == ["c"])
  }
}
