import SwiftUI
import Testing
@testable import TenseigoUI

@Suite struct LevelUpTests {
  @Test func fourteenBitsAlwaysTheSame() {
    #expect(TLevelUp.bits.count == 14)
    // 첫 조각 — 각도 −0.12, 거리 78
    #expect(abs(TLevelUp.bits[0].x - 78 * cos(-0.12)) < 0.001)
    #expect(TLevelUp.bits.map(\.tone) == (0..<14).map { $0 % 3 })
  }

  @Test func petalsAreTheHanamaruSecondStrokeDrawnAtOnce() {
    let p = TLevelUp.petals
    #expect(p.strokes.count == 1 && p.strokes[0].d == TStampDefinition.hanamaru.strokes[1].d && p.strokes[0].delay == 0)
  }
}

@Suite struct LevelUpSafety {
  /// 도장 자료를 못 읽어 획이 모자라면 앱이 죽지 않고 그대로(빈 도장)
  @Test func emptyDefinitionDoesNotTrap() {
    let empty = TStampDefinition(id: "x", label: "빈 도장", strokes: [])
    #expect(TLevelUp.petals(from: empty).strokes.isEmpty)
    let one = TStampDefinition(id: "y", label: "한 획", strokes: [.init(d: "M0 0 L10 10")])
    #expect(TLevelUp.petals(from: one).strokes.count == 1)
  }

  /// 조각은 차례대로 instant/8 씩 늦게 출발한다
  @Test func bitsStaggerByAnEighthOfInstant() {
    #expect(TLevelUpStyle.stagger(0) == 0)
    #expect(TLevelUpStyle.stagger(8) == TenseigoDuration.instant)
  }
}
