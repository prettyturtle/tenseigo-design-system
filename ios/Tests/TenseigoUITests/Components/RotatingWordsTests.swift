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

  // 넓어지면 자리 폭 먼저(새 낱말이 잘리지 않게), 좁아지거나 아직 못 쟀으면 낱말 먼저(앞 낱말이 잘리지 않게)(계약 slotWidth current)
  @Test func widerWordsResizeFirst() {
    #expect(TRotatingWords.widensFirst(from: 40, to: 80))
    #expect(!TRotatingWords.widensFirst(from: 80, to: 40))
    #expect(!TRotatingWords.widensFirst(from: 40, to: 40))
    #expect(!TRotatingWords.widensFirst(from: nil, to: 80))
    #expect(!TRotatingWords.widensFirst(from: 40, to: nil))
  }

  // 둘레의 줄 맞춤을 흘린 줄 맞춤으로 — 가운데 맞춘 제목은 접힌 줄도 가운데
  @Test func rowAlignmentFollowsTheText() {
    #expect(TRotatingWords.rowAlignment(.center) == .center)
    #expect(TRotatingWords.rowAlignment(.trailing) == .end)
    #expect(TRotatingWords.rowAlignment(.leading) == .start)
  }

  // 뒤 글 앞 빈칸은 따로 — 다음 줄로 가도 들여 쓰지 않게
  @Test func afterSplitsItsLeadingSpace() {
    #expect(TRotatingWords.splitLeadingSpace(" 하기") == (" ", "하기"))
    #expect(TRotatingWords.splitLeadingSpace("에도 매일") == ("", "에도 매일"))
    #expect(TRotatingWords.splitLeadingSpace("  ") == ("  ", ""))
    #expect(TRotatingWords.splitLeadingSpace("") == ("", ""))
  }
}
