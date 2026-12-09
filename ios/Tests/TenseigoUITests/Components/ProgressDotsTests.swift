import SwiftUI
import Testing
@testable import TenseigoUI

@Suite struct ProgressDotsTests {
  @Test func widthNeverChangesAndDotsSlidePastThePill() {
    // 점 10 · 간격 6 · 알약 28 — 6문제면 16 × 5 + 28
    #expect(TProgressDots.width(total: 6) == 108)
    #expect(TProgressDots.position(0, current: 2) == 0)
    #expect(TProgressDots.position(2, current: 2) == 32)
    // 지금 점 뒤는 알약 폭만큼(28 − 10) 밀린다
    let shifted = TProgressDots.position(3, current: 2)
    #expect(shifted == 66, "\(shifted)")
  }

  @Test func valueTextCountsFirstTries() {
    let learn = TenseigoMessages.builtin(.ko).learn
    let text = TProgressDots.valueText(total: 6, current: 3, results: [.correct, .wrong, .partial], learn: learn)
    #expect(text.contains(TenseigoMessages.fill(learn.progressOf, ["total": 6, "now": 4])))
    #expect(text.contains(TenseigoMessages.fill(learn.progressPartial, ["n": 1])))
    // 채점 안 함이 없으면 그 조각은 읽지 않는다
    #expect(!text.contains(TenseigoMessages.fill(learn.progressNeutral, ["n": 0])))
    #expect(TProgressDots.fillRatio == 0.6)
  }
}
