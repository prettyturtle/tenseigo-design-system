import SwiftUI
import Testing
@testable import TenseigoUI

@Suite struct BottomCTATests {
  @Test func bottomPaddingTopsUpTheSafeAreaToSpace5() {
    // 홈 버튼 기기(안전 영역 0) — space.5
    #expect(TBottomCTA.bottomPadding(safeBottom: 0, aboveTabs: false) == TenseigoSpace.s5)
    // 홈 표시줄 34 — 안전 영역이 이미 더 크므로 더하지 않는다(웹 max(space.5, 안전 영역))
    #expect(TBottomCTA.bottomPadding(safeBottom: 34, aboveTabs: false) == 0)
    #expect(TBottomCTA.bottomPadding(safeBottom: 12, aboveTabs: false) == TenseigoSpace.s5 - 12)
    // 탭 막대 위 — space.3
    #expect(TBottomCTA.bottomPadding(safeBottom: 34, aboveTabs: true) == TenseigoSpace.s3)
  }
}
