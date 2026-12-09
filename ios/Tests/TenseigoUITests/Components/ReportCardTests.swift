import SwiftUI
import Testing
@testable import TenseigoUI

@Suite struct ReportCardTests {
  @Test func pickTheNearestSegment() {
    #expect(TReportCard.grade(at: 0) == 1)
    #expect(TReportCard.grade(at: 0.21) == 2)
    #expect(TReportCard.grade(at: 0.6) == 3)
    #expect(TReportCard.grade(at: 1.4) == 5)
    #expect(TReportCard.clamp(0) == 1 && TReportCard.clamp(9) == 5)
  }

  @Test func fillsSegmentByRowInOrder() {
    let step = TenseigoDuration.fast / 2
    #expect(TReportCard.delay(segment: 0, row: 0) == 0)
    #expect(TReportCard.delay(segment: 2, row: 1) == 2 * step + 2 * step)
    #expect(TReportCard.gradeWords[5] == "たいへんよい" && TReportCard.gradeWords[1] == "がんばろう")
  }
}

@Suite struct ReportCardKeys {
  /// ← → 는 한 단계씩, 1 · 5 끝에서는 그대로
  @Test func arrowKeysStepWithinOneToFive() {
    #expect(TReportCard.keyGrade(.rightArrow, grade: 3) == 4)
    #expect(TReportCard.keyGrade(.leftArrow, grade: 3) == 2)
    #expect(TReportCard.keyGrade(.rightArrow, grade: 5) == nil)
    #expect(TReportCard.keyGrade(.leftArrow, grade: 1) == nil)
  }
}
