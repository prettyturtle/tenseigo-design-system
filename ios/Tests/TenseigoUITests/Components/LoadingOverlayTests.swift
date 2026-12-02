import Testing
@testable import TenseigoUI

@Suite struct LoadingOverlayRules {
  @Test func showsAtOnceOnlyWithoutDelay() {
    #expect(LoadingOverlayModifier.showsAtOnce(loading: true, delay: .zero))
    #expect(!LoadingOverlayModifier.showsAtOnce(loading: true, delay: .milliseconds(400)))
    #expect(!LoadingOverlayModifier.showsAtOnce(loading: false, delay: .zero))
  }
}
