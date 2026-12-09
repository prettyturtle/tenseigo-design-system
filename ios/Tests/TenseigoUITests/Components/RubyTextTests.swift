import Testing
@testable import TenseigoUI

/// RubyText 줄바꿈 금칙 — 웹 line-break: strict 와 같다
@Suite struct RubyTextKinsoku {
  @Test func smallKanaAndBracketsGlueToTheirNeighbour() {
    #expect(Ruby.glued("ょ", after: "し"))
    #expect(Ruby.glued("。", after: "す"))
    #expect(Ruby.glued("あ", after: "「"))
    #expect(!Ruby.glued("し", after: "ま"))
    #expect(!Ruby.glued("ょ", after: nil))
  }
}
