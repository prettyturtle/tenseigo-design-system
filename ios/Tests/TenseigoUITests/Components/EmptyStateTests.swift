import SwiftUI
import Testing
@testable import TenseigoUI

@Suite struct EmptyState {
  @Test func circleAndWidthFromTheWeb() {
    #expect(TEmptyState.circle(.md) == 64 && TEmptyState.circle(.sm) == 48)
    #expect(TEmptyState.maxWidth == 384)
  }

  @Test func toneColorsPairSoftBackgroundWithStrongIcon() {
    let c = TenseigoColors.resolve(.light, .spring, .app)
    #expect(TEmptyState.toneColors(.accent, c) == (c.accentSoft, c.accentStrong))
    #expect(TEmptyState.toneColors(.success, c) == (c.successSoft, c.success))
    #expect(TEmptyState.toneColors(.danger, c) == (c.dangerSoft, c.danger))
    #expect(TEmptyState.toneColors(.neutral, c) == (c.surface2, c.textMuted))
  }

  @Test func headingLevels() {
    #expect([1, 2, 3, 4, 7].map(TEmptyState.headingLevel) == [.h1, .h2, .h3, .h4, .unspecified])
  }
}
