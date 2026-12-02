import Foundation
import Testing
@testable import TenseigoUI

// 기대값은 웹 gaugeRatio · gaugePoint 와 같다
@Suite struct Gauge {
  @Test func ratioWithinRange() {
    #expect(TGauge.ratio(72, in: 0...100) == 0.72)
    #expect(TGauge.ratio(15, in: 10...20) == 0.5)
    #expect(TGauge.ratio(120, in: 0...100) == 1)
    #expect(TGauge.ratio(-5, in: 0...100) == 0)
    #expect(TGauge.ratio(5, in: 3...3) == 0)
    #expect(TGauge.ratio(.nan, in: 0...100) == 0)
  }

  @Test func pointsRunLeftOverTheTopToRight() {
    let left = TGauge.point(0, cx: 80, cy: 80, r: 74)
    let top = TGauge.point(0.5, cx: 80, cy: 80, r: 74)
    let right = TGauge.point(1, cx: 80, cy: 80, r: 74)
    #expect(abs(left.x - 6) < 1e-9 && abs(left.y - 80) < 1e-9)
    #expect(abs(top.x - 80) < 1e-9 && abs(top.y - 6) < 1e-9)
    #expect(abs(right.x - 154) < 1e-9 && abs(right.y - 80) < 1e-9)
  }

  @Test func sizesFollowTheWebTable() {
    #expect(TGauge.Size.allCases.map { TGauge.metrics($0).side } == [96, 160, 224])
    #expect(TGauge.Size.allCases.map { TGauge.metrics($0).stroke } == [8, 12, 16])
  }

  @Test func valueIsClampedForTheDefaultText() {
    #expect(TProgress.jsNumber(TGauge.clamped(130, in: 0...100)) == "100")
    #expect(TProgress.jsNumber(TGauge.clamped(72.5, in: 0...100)) == "72.5")
  }
}
