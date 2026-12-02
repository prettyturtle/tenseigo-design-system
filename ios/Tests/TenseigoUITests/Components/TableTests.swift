import SwiftUI
import Testing
@testable import TenseigoUI

@Suite struct TableTests {
  @Test func cellsGroupIntoRowsByTop() {
    // 머리 줄 두 칸, 몸통 두 줄 — 같은 위쪽은 같은 줄, 줄 높이는 가장 긴 칸
    let cells: [(CGRect, Bool)] = [
      (CGRect(x: 0, y: 0, width: 80, height: 32), true), (CGRect(x: 80, y: 0, width: 60, height: 32), true),
      (CGRect(x: 0, y: 32, width: 80, height: 50), false), (CGRect(x: 80, y: 32, width: 60, height: 44), false),
      (CGRect(x: 0, y: 82, width: 80, height: 44), false),
    ]
    #expect(TTableRules.rows(cells) == [.init(minY: 0, maxY: 32, header: true), .init(minY: 32, maxY: 82, header: false), .init(minY: 82, maxY: 126, header: false)])
  }

  /// 굴림 칸보다 좁은 표는 칸 폭까지 늘고(머리 칸이 나눠 가짐), 넓으면 제 폭 그대로 민다
  @Test func tableFillsTheViewportOrScrolls() {
    #expect(TTableRules.fillWidth(ideal: 240, viewport: 350) == 350)
    #expect(TTableRules.fillWidth(ideal: 600, viewport: 350) == 600)
  }

  /// 이름을 주지 않은 표 · 타임라인은 기본 이름으로 읽는다(이름 없는 묶음이 되지 않게)
  @Test func unnamedTableAndTimelineHaveDefaultNames() {
    #expect(TenseigoMessages.builtin(.ko).ui.tableLabel == "표" && TenseigoMessages.builtin(.ja).ui.tableLabel == "表")
    #expect(TenseigoMessages.builtin(.ko).ui.timelineLabel == "타임라인" && TenseigoMessages.builtin(.ja).ui.timelineLabel == "タイムライン")
  }

  @Test func zebraStripesEvenBodyRows() {
    // 0 = 머리 줄, 1 = 몸통 첫째, 2 = 몸통 둘째(줄무늬)
    #expect(!TTableRules.isStriped(row: 0, header: true))
    #expect(!TTableRules.isStriped(row: 1, header: false))
    #expect(TTableRules.isStriped(row: 2, header: false))
    #expect(!TTableRules.isStriped(row: 3, header: false))
  }

  @MainActor @Test func textCellsRowType() {
    #expect(TTableRow(header: "ます형", cells: ["128"]) is TTableRow<TTableTextCells>)
    #expect(TTableColumn("사용 대사 수", numeric: true).numeric)
  }
}

@Suite struct TableNumeric {
  /// 숫자 열만 고정폭 숫자 — 줄 머리가 있으면 한 칸 밀어 센다, 넘치는 열은 아니다
  @Test func numericColumnsAreLookedUpSafely() {
    let numeric = [false, true, false]
    #expect(TTableRules.isNumeric(column: 1, numeric))
    #expect(!TTableRules.isNumeric(column: 0, numeric))
    #expect(!TTableRules.isNumeric(column: 7, numeric))
    #expect(!TTableRules.isNumeric(column: -1, numeric))
  }

  /// 위쪽이 반 pt 안으로 같으면 같은 줄
  @Test func rowsGroupByHalfPointTops() {
    let rows = TTableRules.rows([(CGRect(x: 0, y: 10, width: 5, height: 20), false), (CGRect(x: 5, y: 10.1, width: 5, height: 40), false), (CGRect(x: 0, y: 50, width: 5, height: 20), false)])
    #expect(rows.count == 2 && rows[0].maxY == 50.1)
  }
}
