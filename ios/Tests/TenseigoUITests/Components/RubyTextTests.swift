import CoreGraphics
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

/// 후리가나 최소 크기 — 본문 20 이상이면 0.5배 그대로, 작으면 rubyMinSize(웹 furi-r, 0.15.1)
@Suite struct RubyTextMinSize {
  @Test func readingNeverShrinksBelowTheFloor() {
    let t = TenseigoTypeScale.resolve(.app)
    let floor = t.rubyMinSize
    let ja = RubyLine.rubySize(textSize: t.jaLine.size, scale: t.rubyScale, floor: floor)
    #expect(ja == t.jaLine.size * t.rubyScale, "\(ja) \(t.jaLine.size) \(t.rubyScale) \(floor)")
    #expect(RubyLine.rubySize(textSize: t.body.size, scale: t.rubyScale, floor: floor) == floor)
    #expect(RubyLine.rubySize(textSize: floor / t.rubyScale, scale: t.rubyScale, floor: floor) == floor)
  }

  @Test func floorFollowsDynamicType() {
    let floor = TenseigoTypeScale.resolve(.app).rubyMinSize
    #expect(TenseigoTextMetrics.scaled(floor, dynamicTypeSize: .large) == floor)
    #expect(TenseigoTextMetrics.scaled(floor, dynamicTypeSize: .accessibility3) > floor)
  }

  /// 읽기가 넘치는 폭은 후리가나 크기와 글자 크기로 pt 를 낸다
  @Test func overhangInPointsUsesTheReadingSize() {
    #expect(RubyLine.readingOverhang(Ruby.parse("{承|うけたまわ}"), rubySize: 10, em: 17) == CGFloat(50 - 17) / 2)
    #expect(RubyLine.readingOverhang(Ruby.parse("{今日|きょう}"), rubySize: 10, em: 17) == 0)
  }
}
