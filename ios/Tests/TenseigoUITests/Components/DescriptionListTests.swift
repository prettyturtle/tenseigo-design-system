import SwiftUI
import Testing
@testable import TenseigoUI

@Suite struct DescriptionListTests {
  @Test func columnsFollowTheContainerWidth() {
    #expect(TDescriptionList.columns(requested: 3, width: 400) == 1)
    #expect(TDescriptionList.columns(requested: 3, width: 600) == 2)
    #expect(TDescriptionList.columns(requested: 3, width: 800) == 3)
    #expect(TDescriptionList.columns(requested: 2, width: 800) == 2)
    #expect(TDescriptionList.columns(requested: 1, width: 800) == 1)
    #expect(TDescriptionList.columns(requested: 0, width: 800) == 1)
  }

  @MainActor @Test func fullPairsTakeTheirOwnRow() {
    let items = [TDescriptionItem("가입일", value: "2026-11-02"), TDescriptionItem("요금제", value: "Plus"), TDescriptionItem("자기소개", value: "…", full: true), TDescriptionItem("연속", value: "12일")]
    #expect(TDescriptionList.rows(items: items, columns: 3).map { $0.map(\.label) } == [["가입일", "요금제"], ["자기소개"], ["연속"]])
    #expect(TDescriptionList.rows(items: items, columns: 1).count == 4)
  }

  @Test func emptyValuesAndLabelWidth() {
    #expect(TDescriptionListRules.shown(nil) == nil && TDescriptionListRules.shown("  ") == nil && TDescriptionListRules.shown("Plus") == "Plus")
    #expect(TDescriptionListRules.labelWidth(cellWidth: 360, compact: false, labelWidth: 88) == 120)
    #expect(TDescriptionListRules.labelWidth(cellWidth: 360, compact: true, labelWidth: 88) == 88)
    let ui = TenseigoMessages.builtin(.ko).ui
    #expect(ui.descEmpty == "—" && ui.descEmptyLabel == "없음")
  }
}

@Suite struct DescriptionListReading {
  /// 이름표 · 값 · 설명을 한 번에 읽고, 빈 값은 빈 값 이름으로
  @Test func pairReadsLabelValueAndDescription() {
    #expect(TDescriptionListRules.spoken(TDescriptionItem("이메일", value: "haru@tenseigo.app", description: "로그인에 써요"), empty: "없음") == "이메일, haru@tenseigo.app, 로그인에 써요")
    #expect(TDescriptionListRules.spoken(TDescriptionItem("전화", value: " "), empty: "없음") == "전화, 없음")
  }
}
