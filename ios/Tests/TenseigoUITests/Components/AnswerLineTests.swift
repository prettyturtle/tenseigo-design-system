import SwiftUI
import Testing
@testable import TenseigoUI

// 웹 AnswerLine size(이슈 #31)와 같은 규칙 — web/ui/test/wordTileSize.test.ts
@Suite struct AnswerLineSizeRules {
  let english = ["breakfast", "I", "school", "with", "eat"].map { TAnswerTile(id: $0, text: $0) }
  let mixed = [TAnswerTile(id: "gakkou", text: "{学校|がっこう}に"), TAnswerTile(id: "itsumo", text: "いつも")]

  @Test func lineMinHeightBySize() {
    #expect(TAnswerLine.lineMinHeight(.md) == TenseigoComponent.AnswerLine.minHeight)
    #expect(TAnswerLine.lineMinHeight(.sm) == TenseigoComponent.AnswerLine.smMinHeight)
    // sm 답 줄 = 조각 44 + 위 8 + 아래 12
    #expect(TAnswerLine.lineMinHeight(.sm) == TenseigoComponent.WordTile.smMinHeight + TenseigoSpace.s2 + TenseigoSpace.s3)
  }

  @Test func groupRubyWhenAnyTileHasReading() {
    #expect(!TAnswerLine.hasRuby(english))
    #expect(TAnswerLine.hasRuby(mixed))
    #expect(!TAnswerLine.hasRuby([]))
    // label 만 다른 후리가나 없는 조각은 읽기 자리를 부르지 않는다
    #expect(!TAnswerLine.hasRuby([TAnswerTile(id: "c", text: "です", label: "데스")]))
  }
}
