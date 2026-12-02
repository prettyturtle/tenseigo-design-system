import SwiftUI
import Testing
@testable import TenseigoUI

@Suite struct AppScreenTests {
  @Test func contentPaddingLikeTheWeb() {
    #expect(TAppScreenRules.contentInsets(padded: true) == EdgeInsets(top: TenseigoSpace.s4, leading: TenseigoSpace.s5, bottom: TenseigoSpace.s8, trailing: TenseigoSpace.s5))
    #expect(TAppScreenRules.contentInsets(padded: false) == EdgeInsets())
  }

  @Test func scrolledOnlyWhenContentPassesUnderTheBar() {
    // 맨 위(위 막대 높이만큼 음수 자리) · 끌어 내려 튕김은 아직 아님
    #expect(!TAppScreenRules.isScrolled(offset: -56, topInset: 56))
    #expect(!TAppScreenRules.isScrolled(offset: -80, topInset: 56))
    #expect(TAppScreenRules.isScrolled(offset: -40, topInset: 56))
  }
}
