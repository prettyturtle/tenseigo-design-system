import SwiftUI
import Testing
@testable import TenseigoUI

@Suite struct JsonViewerTests {
  typealias V = TJsonViewer.Value
  let scene: V = ["id": "sc-1", "title": "첫 인사", "lines": [["ja": "先輩"], ["ja": "よろしく"]], "level": 3, "draft": true, "note": nil, "my key": 1.5]

  @Test func pathsUseDotsForIdentifiersAndBracketsOtherwise() {
    #expect(TJsonViewer.path([]) == "$")
    #expect(TJsonViewer.path([.name("lines"), .index(0), .name("ja")]) == "$.lines[0].ja")
    #expect(TJsonViewer.path([.name("my key")]) == "$[\"my key\"]")
  }

  @Test func rowsShowOnlyExpandedBranchesInOrder() {
    let open = TJsonViewer.expandedToDepth(scene, depth: 1)
    #expect(open == ["$"])
    let rows = TJsonViewer.rows(scene, expanded: open)
    #expect(rows.map(\.id) == ["$", "$.id", "$.title", "$.lines", "$.level", "$.draft", "$.note", "$[\"my key\"]"])
    #expect(rows.map(\.level) == [1, 2, 2, 2, 2, 2, 2, 2])
    // 깊이 2 면 lines 까지 펼친다
    #expect(TJsonViewer.expandedToDepth(scene, depth: 2) == ["$", "$.lines"])
    #expect(TJsonViewer.expandedToDepth(scene, depth: 0).isEmpty)
  }

  @Test func bigArraysShowAPageThenMore() {
    let big = V.array((0..<250).map { V.number(Double($0)) })
    let rows = TJsonViewer.rows(big, expanded: ["$"], pageSize: 100)
    #expect(rows.count == 1 + 100 + 1)
    #expect(rows.last?.more == 150 && rows.last?.id == "$#more")
    let more = TJsonViewer.rows(big, expanded: ["$"], shown: ["$": 200], pageSize: 100)
    #expect(more.last?.more == 50)
  }

  @Test func literalsAndCopyText() {
    #expect(V.string("a\"b").literal == "\"a\\\"b\"")
    #expect(V.number(3).literal == "3" && V.number(1.5).literal == "1.5")
    #expect(V.bool(false).literal == "false" && V.null.literal == "null")
    // 글자는 따옴표 없이, 묶음은 두 칸 들여 쓴 JSON
    #expect(V.string("첫 인사").copyText == "첫 인사")
    #expect((["a": 1, "b": [true]] as V).copyText == "{\n  \"a\": 1,\n  \"b\": [\n    true\n  ]\n}")
    // 값 안의 HTML 은 글자 그대로
    #expect(V.string("<b>x</b>").literal == "\"<b>x</b>\"")
  }

  @Test func readsJsonData() throws {
    let v = try V(data: Data(#"{"b": 2, "a": [true, null, "x"]}"#.utf8))
    #expect(v == ["a": [true, nil, "x"], "b": 2])
  }
}

@Suite struct JsonViewerCounts {
  /// 칸 수는 자식 배열을 만들지 않고 센다 — children 과 같은 수
  @Test func childCountMatchesChildren() {
    let v: TJsonViewer.Value = ["a": [1, 2, 3], "b": "x"]
    #expect(v.childCount == v.children.count && v.childCount == 2)
    let arr: TJsonViewer.Value = [1, 2, 3]
    #expect(arr.childCount == 3)
    #expect(TJsonViewer.Value.string("x").childCount == 0)
  }
}
