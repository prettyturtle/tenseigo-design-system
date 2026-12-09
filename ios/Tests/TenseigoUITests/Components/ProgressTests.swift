import Foundation
import Testing
@testable import TenseigoUI

// 기대값은 웹 progressRatio · Progress 의 aria-valuetext 기본값과 같다
@Suite struct Progress {
  @Test func ratioIsClampedAndSafe() {
    #expect(TProgress.ratio(3, max: 8) == 0.375)
    #expect(TProgress.ratio(12, max: 8) == 1)
    #expect(TProgress.ratio(-2, max: 8) == 0)
    #expect(TProgress.ratio(5, max: 0) == 0)
    #expect(TProgress.ratio(.nan, max: 8) == 0)
  }

  @Test func defaultValueTextLikeTheWeb() {
    #expect(TProgress.defaultValueText(3, max: 8) == "3 / 8")
    // Math.round(2.5) = 3, 0~max 로 자른다
    #expect(TProgress.defaultValueText(2.5, max: 8) == "3 / 8")
    #expect(TProgress.defaultValueText(-1, max: 8) == "0 / 8")
    #expect(TProgress.defaultValueText(12, max: 8) == "8 / 8")
    #expect(TProgress.defaultValueText(3, max: 7.5) == "3 / 7.5")
  }

  @Test func sizesFollowTheWebTable() {
    #expect(TProgress.Size.allCases.map(TProgress.barHeight) == [4, 8, 12])
    #expect(TProgress.Size.allCases.map { TProgress.ringMetrics($0).side } == [24, 48, 72])
    #expect(TProgress.Size.allCases.map { TProgress.ringMetrics($0).stroke } == [3, 5, 6])
  }

  @Test func indeterminateSegmentRunsFromOffLeftToOffRight() {
    // 조각 폭 40% — 웹 x: -100% → 250%(조각 폭 기준)
    #expect(abs(TProgress.segmentStart(phase: 0) - -0.4) < 1e-9)
    #expect(abs(TProgress.segmentStart(phase: 1) - 1.0) < 1e-9)
  }
}

@Suite struct ProgressMarks {
  /// 같은 기준 눈금은 하나로 — ForEach id 가 겹치지 않게
  @Test func duplicateThresholdsCollapse() {
    #expect(TProgress.marks([50, 25, 50, 200, -1], max: 100) == [0.25, 0.5])
    #expect(TGauge.ticks([80, 20, 80, 120], in: 0...100) == [20, 80])
  }
}
