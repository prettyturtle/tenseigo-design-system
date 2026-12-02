import SwiftUI
import Testing
@testable import TenseigoUI

@Suite struct KbdTests {
  @Test func sizesAreTwentyAndTwentyFour() {
    #expect(TKbd.metrics(.sm) == (20, TenseigoSpace.s1))
    #expect(TKbd.metrics(.md) == (24, TenseigoSpace.s2))
  }
}
