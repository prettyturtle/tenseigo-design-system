import SwiftUI
import Testing
@testable import TenseigoUI

@Suite struct SpinnerTests {
  @Test func sizesAreSixteenTwentyFourForty() {
    #expect(TSpinner.Size.allCases.map { TSpinner.metrics($0).side } == [16, 24, 40])
    // 선 굵기는 웹 Spinner 와 같고, 상자 안에 그린다(굵기가 상자 반을 넘지 않는다)
    #expect(TSpinner.Size.allCases.map { TSpinner.metrics($0).stroke } == [2, 2.5, 3.5])
    for size in TSpinner.Size.allCases { #expect(TSpinner.metrics(size).stroke < TSpinner.metrics(size).side / 2) }
  }

  @Test func toneColorsComeFromTheMode() {
    let c = TenseigoColors.resolve(.light, .spring, .app)
    #expect(TSpinner.color(.accent, in: c) == c.accentStrong)
    #expect(TSpinner.color(.muted, in: c) == c.textMuted)
    // current 는 둘레 글자색 — 따로 칠하지 않는다
    #expect(TSpinner.color(.current, in: c) == nil)
  }

  @Test func arcAndTrackMatchTheWeb() {
    #expect(TSpinner.arcLength == 0.28)
    #expect(TSpinner.trackOpacity == 0.18)
    #expect(TSpinner.reducedFloor == 0.35)
  }
}
