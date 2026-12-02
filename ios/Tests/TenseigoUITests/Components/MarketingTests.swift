import SwiftUI
import Testing
@testable import TenseigoUI

@Suite struct MarketingTests {
  @Test func heroSplitsAt768AndGrowsTitleAt576() {
    #expect(THero.layout(width: 390) == (false, false))
    #expect(THero.layout(width: 600) == (false, true))
    #expect(THero.layout(width: 768) == (true, true))
  }

  @Test func ctaBandIsOneRowFrom672() {
    #expect(!TCTABand.isRow(width: 671) && TCTABand.isRow(width: 672))
  }

  @Test func revealRisesEighteenOrOnlyFades() {
    #expect(RevealState.at(shown: false, reduceMotion: false) == RevealState(opacity: 0, offsetY: 18))
    #expect(RevealState.at(shown: false, reduceMotion: true) == RevealState(opacity: 0, offsetY: 0))
    #expect(RevealState.at(shown: true, reduceMotion: false) == RevealState(opacity: 1, offsetY: 0))
  }
}
