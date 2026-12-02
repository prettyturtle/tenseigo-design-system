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
