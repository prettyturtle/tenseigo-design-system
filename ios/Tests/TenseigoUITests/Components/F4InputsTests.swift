import SwiftUI
import Testing
@testable import TenseigoUI

// 기대값은 웹 TagInput · mention · TreeSelect · Tree · Cascader 도우미가 같은 입력에서 내는 값이다(Node 에서 돌려 얻음)
@Suite struct TagInput {
  @Test func splitAndAddLikeTheWeb() {
    #expect(TTagInput.split(" 봄, 여름，가을、겨울\n,, 눈 ") == ["봄", "여름", "가을", "겨울", "눈"])
    #expect(TTagInput.add(["봄", "ABC"], ["abc", "ＡＢＣ", "여름", "봄 ", "가을"], max: 4) == ["봄", "ABC", "여름", "봄 "])
    #expect(TTagInput.add([], ["a", "b", "c"], max: 2) == ["a", "b"])
  }

  @Test func suggestionsSkipTakenAndFollowTheQuery() {
    #expect(TTagInput.matches(["봄", "여름", "가을", "겨울"], taken: ["봄"], query: "") == ["여름", "가을", "겨울"])
    #expect(TTagInput.matches(["Spring", "Summer"], taken: [], query: "ｓｕ") == ["Summer"])
  }
}

@Suite struct InlineEdit {
  typealias M = TInlineEdit.Machine

  @Test func readEditPendingCycle() {
    var m = M().reduce(.start("제목"))
    #expect(m == M(mode: .edit, draft: "제목", failed: false))
    m = m.reduce(.type("새 제목")).reduce(.save)
    #expect(m.mode == .pending)
    // 저장 중에는 글자 · 취소 · 다시 시작을 받지 않는다
    #expect(m.reduce(.type("x")) == m && m.reduce(.cancel) == m && m.reduce(.start("y")) == m)
    #expect(m.reduce(.reject) == M(mode: .read, draft: "새 제목", failed: true))
    #expect(m.reduce(.resolve) == M(mode: .read, draft: "새 제목", failed: false))
    // 다시 편집을 시작하면 실패 표시를 지운다
    #expect(m.reduce(.reject).reduce(.start("새")).failed == false)
  }
}

@Suite struct MentionInput {
  let markup = "hi @[하루](u1) and \\@[x](y) @[サクラ](u2)! @[하루](u1)"

  @Test func parseAndSerializeRoundTrip() {
    let p = TMention.parse(markup)
    #expect(p.text == "hi @하루 and @[x](y) @サクラ! @하루")
    #expect(p.mentions == [.init(start: 3, end: 6, id: "u1", label: "하루"), .init(start: 19, end: 23, id: "u2", label: "サクラ"), .init(start: 25, end: 28, id: "u1", label: "하루")])
    #expect(TMention.serialize(p.text, p.mentions) == "hi @[하루](u1) and @\\[x](y) @[サクラ](u2)! @[하루](u1)")
    #expect(TMention.ids(in: markup) == ["u1", "u2"])
    #expect(TMention.serialize("a\\b @[c", []) == "a\\\\b @\\[c")
  }

  @Test func shiftQueryAndInsertLikeTheWeb() {
    let shifted = TMention.shift("@하루 안녕 @사쿠라", "@하루 반가워 @사쿠라", [.init(start: 0, end: 3, id: "a", label: "하루"), .init(start: 7, end: 11, id: "b", label: "사쿠라")], caret: 7)
    #expect(shifted == [.init(start: 0, end: 3, id: "a", label: "하루"), .init(start: 8, end: 12, id: "b", label: "사쿠라")])
    #expect(TMention.queryAt("안녕 @하", caret: 5, mentions: [])?.query == "하")
    #expect(TMention.queryAt("메일@하", caret: 4, mentions: []) == nil)
    #expect(TMention.queryAt("(@사", caret: 3, mentions: [])?.start == 1)
    #expect(TMention.queryAt("@a b", caret: 4, mentions: []) == nil)
    let r = TMention.insert("안녕 @하 반가워", [], start: 3, end: 5, who: .init(id: "u1", label: "하루"))
    #expect(r.text == "안녕 @하루  반가워" && r.mentions == [.init(start: 3, end: 6, id: "u1", label: "하루")] && r.caret == 7)
  }

  @Test func backspaceAtTheEndRemovesTheWholeMention() {
    let ms: [TMention.Range] = [.init(start: 3, end: 6, id: "u1", label: "하루")]
    let r = TMention.removeWhole(prev: "안녕 @하루 반가워", next: "안녕 @하 반가워", mentions: ms)
    #expect(r?.text == "안녕  반가워" && r?.mentions == [] && r?.caret == 3)
    // 멘션 밖의 글자를 지운 것은 그대로
    #expect(TMention.removeWhole(prev: "안녕 @하루 반가워", next: "안 @하루 반가워", mentions: ms) == nil)
  }
}

@Suite struct TreeSelect {
  let tree = [TTreeNode(id: "n5", label: "N5", children: [
    TTreeNode(id: "u1", label: "인사", children: [TTreeNode(id: "s1", label: "아침 인사"), TTreeNode(id: "s2", label: "저녁 인사", disabled: true)]),
    TTreeNode(id: "u2", label: "학교", children: [TTreeNode(id: "s3", label: "교실")]),
  ])]

  @Test func filterKeepsMatchingPaths() {
    let f = TTreeSelect.filter(tree, "교실")
    #expect(f.count == 1 && f[0].children.map(\.id) == ["u2"] && f[0].children[0].children.map(\.id) == ["s3"])
    #expect(TTreeSelect.branchIds(tree) == ["n5", "u1", "u2"])
  }

  @Test func checkStatesCountEnabledLeaves() {
    let n5 = tree[0], u1 = tree[0].children[0]
    #expect(TTreeRules.checkState(n5, checked: ["s1"]) == .mixed && TTreeRules.checkState(n5, checked: ["s1", "s3"]) == .checked)
    #expect(TTreeRules.checkState(u1, checked: ["s1"]) == .checked)
    // 미리 센 잎으로도 같은 답
    let index = TTreeRules.countedLeafIndex(tree)
    #expect(TTreeRules.checkState(n5, checked: ["s1"], index: index) == .mixed && TTreeRules.checkState(u1, checked: ["s1"], index: index) == .checked)
    #expect(index["n5"]?.map(\.id) == ["s1", "s3"])
    #expect(TTreeSelect.toggle(n5, []) == ["s1", "s3"])
    #expect(TTreeSelect.toggle(n5, ["s1", "s3"]) == [])
    #expect(TTreeSelect.toggle(u1, ["s3"]) == ["s3", "s1"])
  }

  /// 다시 열 때 — 고른 마디까지 펼치고, 지난번에 찾았으면 찾느라 펼친 것은 처음 펼침으로(웹 TreeSelect 열기)
  @Test func reopenExpandsToTheChoice() {
    #expect(TTreeSelect.path(tree, to: "s3") == ["n5", "u2"])
    #expect(TTreeSelect.path(tree, to: "없음") == nil)
    #expect(TTreeSelect.reopened(["u1"], defaultExpanded: [], searched: false, chosen: ["s3"], nodes: tree) == ["u1", "n5", "u2"])
    #expect(TTreeSelect.reopened(["n5", "u1", "u2"], defaultExpanded: ["n5"], searched: true, chosen: ["s1"], nodes: tree) == ["n5", "u1"])
    #expect(TTreeSelect.reopened(["n5", "u1", "u2"], defaultExpanded: ["n5"], searched: true, chosen: [], nodes: tree) == ["n5"])
    // 고른 것도 찾은 것도 없으면 그대로
    #expect(TTreeSelect.reopened(["u1"], defaultExpanded: ["n5"], searched: false, chosen: [], nodes: tree) == ["u1"])
  }

  @Test func summaryLikeTheWeb() {
    let t = TenseigoMessages.builtin(.ko).ui.treeSelectSummary
    #expect(TTreeSelect.summary(["a"], t) == "a" && TTreeSelect.summary(["a", "b", "c"], t) == "a 외 2개")
  }
}

@Suite struct Cascader {
  let options = [TCascaderOption(value: "n5", label: "N5", children: [
    TCascaderOption(value: "u1", label: "인사", children: [TCascaderOption(value: "s1", label: "아침 인사"), TCascaderOption(value: "s2", label: "저녁", disabled: true)], keywords: ["greeting"]),
    TCascaderOption(value: "u2", label: "학교", children: [TCascaderOption(value: "s3", label: "교실 인사")]),
  ])]

  @Test func searchLikeTheWeb() {
    #expect(TCascader.search(options, "인사").map { $0.map(\.value) } == [["n5", "u1", "s1"], ["n5", "u2", "s3"]])
    #expect(TCascader.search(options, "greeting").map { $0.map(\.value) } == [["n5", "u1", "s1"]])
    #expect(TCascader.search(options, "인사", changeOnSelect: true).map { $0.map(\.value) } == [["n5", "u1"], ["n5", "u1", "s1"], ["n5", "u2", "s3"]])
  }

  @Test func pathsAndColumns() {
    #expect(TCascader.pathOptions(options, ["n5", "u2", "zz"]).map(\.value) == ["n5", "u2"])
    #expect(TCascader.pathIndexes(options, ["n5", "u2", "s3"]) == [0, 1, 0])
    #expect(TCascader.values(options, [0, 1, 0]) == ["n5", "u2", "s3"])
    #expect(TCascader.columns(options, [0, 0]).map { $0.map(\.value) } == [["n5"], ["u1", "u2"], ["s1", "s2"]])
  }
}

@Suite struct MentionSafety {
  /// 닫히지 않은 「@[」 가 16만 자 이어져도 한 번 훑기로 빠르게 글로 남긴다
  @Test func unclosedTokensParseQuickly() {
    let evil = String(repeating: "@[", count: 20_000)
    let clock = ContinuousClock()
    let took = clock.measure { _ = TMention.parse(evil) }
    #expect(took < .milliseconds(500))
    #expect(TMention.parse(evil) == (evil, []))
    // 상한을 넘으면 멘션을 찾지 않고 글 그대로
    let huge = String(repeating: "@[", count: 80_000)
    #expect(TMention.parse(huge).mentions.isEmpty && TMention.parse(huge).text == huge)
  }

  /// 정상 markup 은 그대로 — 막은 글자 · 끝의 「\」 · 닫히지 않은 괄호(웹 parseMentions 와 같은 값)
  @Test func normalMarkupIsUnchanged() {
    let p = TMention.parse("a\\@[b](c) @[하루](u1)\\")
    #expect(p.text == "a@[b](c) @하루\\")
    #expect(p.mentions == [TMention.Range(start: 9, end: 12, id: "u1", label: "하루")])
    #expect(TMention.parse("@[이름]( 없음").mentions.isEmpty)
    #expect(TMention.serialize(TMention.parse("안녕 @[하루](u1)!").text, TMention.parse("안녕 @[하루](u1)!").mentions) == "안녕 @[하루](u1)!")
  }

  /// 글이 비워진 뒤의 옛 선택 자리로 커서를 재도 앱이 죽지 않는다
  @Test func staleSelectionFallsBackToTheEnd() {
    let long = "안녕 @하루 반가워"
    let stale = TextSelection(insertionPoint: long.index(long.startIndex, offsetBy: 8))
    #expect(TMention.caret("", stale) == 0)
    #expect(TMention.caret("ab", stale) == 2)
    #expect(TMention.caret(long, stale) == long.utf16.distance(from: long.startIndex, to: long.index(long.startIndex, offsetBy: 8)))
  }

  /// 같은 글자가 이어져도 지운 자리는 커서로 정한다
  @Test func removeWholeUsesTheCaret() {
    // 「@하루루」 끝 「루」 를 지움 — 앞에서 세면 첫 「루」 자리로 잘못 본다
    let ms = [TMention.Range(start: 0, end: 3, id: "u1", label: "하루")]
    let r = TMention.removeWhole(prev: "@하루루", next: "@하루", mentions: ms, caret: 3)
    #expect(r == nil)
    let r2 = TMention.removeWhole(prev: "@하루루", next: "@하루", mentions: ms, caret: 2)
    #expect(r2?.text == "루" && r2?.caret == 0)
  }
}

@Suite struct TagInputKeys {
  /// 빈 칸에서 지우기는 마지막 태그를, 글자가 있으면 글자를 지운다
  @Test func backspaceOnEmptyRemovesTheLastTag() {
    #expect(TTagInput.afterBackspace(draft: "", tags: ["봄", "여름"]) == ["봄"])
    #expect(TTagInput.afterBackspace(draft: "가", tags: ["봄"]) == nil)
    #expect(TTagInput.afterBackspace(draft: "", tags: []) == nil)
  }

  #if os(iOS)
  /// 화면 키보드 — 태그가 있으면 칸 맨 앞에 표식을 두고, 표식만 있던 칸이 비면 빈 칸 지우기로 본다
  @Test func softKeyboardBackspaceUsesTheMark() {
    #expect(TTagInput.fieldText("", hasTags: true) == TTagInput.mark)
    #expect(TTagInput.fieldText("가", hasTags: false) == "가")
    #expect(TTagInput.typed(TTagInput.mark + "여름") == "여름")
    #expect(TTagInput.deletedOnEmpty(old: TTagInput.mark, now: ""))
    #expect(!TTagInput.deletedOnEmpty(old: TTagInput.mark + "가", now: TTagInput.mark))
    #expect(!TTagInput.deletedOnEmpty(old: "", now: ""))
    let field = TTagInput.mark
    #expect(TTagInput.caretPastMark(field, TextSelection(insertionPoint: field.startIndex)) == TextSelection(insertionPoint: field.endIndex))
    #expect(TTagInput.caretPastMark(field, TextSelection(insertionPoint: field.endIndex)) == nil)
  }

  /// 표식이 사라지면 되살린다 — 맨 앞에 끼워 친 「x」를 다 지운 칸(""), 전체 선택 지우기(""), 표식 뒤로 밀린 칸
  @Test func markComesBackAfterItWasErased() {
    let m = TTagInput.mark
    // 맨 앞 「x」 + 표식 + 「a」 → 끝에서부터 지워 표식까지 사라진 칸
    #expect(TTagInput.restoredMark(now: "", hasTags: true) == m)
    // 「x」 하나 남은 칸은 친 글자가 있으니 그대로
    #expect(TTagInput.restoredMark(now: "x", hasTags: true) == nil)
    // 표식이 둘이 된 칸
    #expect(TTagInput.restoredMark(now: m + m, hasTags: true) == m)
    // 이미 표식 하나 · 태그 없음이면 손대지 않는다
    #expect(TTagInput.restoredMark(now: m, hasTags: true) == nil)
    #expect(TTagInput.restoredMark(now: "", hasTags: false) == nil)
  }
  #endif

  /// 같은 태그가 두 번 들어오면 처음 것만 — 대소문자 · 전각반각도 같은 태그
  @Test func duplicatesAreFilteredOnTheWayIn() {
    #expect(TTagInput.add([], ["봄", "ABC", "abc", "봄"], max: nil) == ["봄", "ABC"])
  }
}
