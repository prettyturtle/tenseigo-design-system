import SwiftUI
import Testing
@testable import TenseigoUI

@Suite struct RotatingWordsTests {
  @Test func stopsOnTheFirstWordAfterTheRounds() {
    #expect(TRotatingWords.steps(rounds: 1, count: 4) == 4)
    #expect(TRotatingWords.steps(rounds: 2, count: 3) == 6)
    #expect(TRotatingWords.steps(rounds: 0, count: 4) == nil)
    #expect(TRotatingWords.defaultInterval == 2.4)
  }

  @Test func dwellNeverDropsToZero() {
    // 0 이하 머묾 + 계속 돌기면 쉼 없이 상태를 바꾸는 고리가 된다 — 적어도 base 만큼 머문다
    #expect(TRotatingWords.dwell(0) == TenseigoDuration.base)
    #expect(TRotatingWords.dwell(-1) == TenseigoDuration.base)
    #expect(TRotatingWords.dwell(2.4) == 2.4)
  }

  @Test func incomingRisesFromBelowOutgoingLeavesUpward() {
    #expect(TRotatingWords.pose(index: 1, current: 1, previous: 0) == (1, 0))
    #expect(TRotatingWords.pose(index: 0, current: 1, previous: 0) == (0, -TenseigoSpace.s2))
    #expect(TRotatingWords.pose(index: 2, current: 1, previous: 0) == (0, TenseigoSpace.s2))
  }
}
