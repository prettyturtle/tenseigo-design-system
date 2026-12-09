import SwiftUI
import Testing
@testable import TenseigoUI

@Suite struct InlineAlertTests {
  @Test func cuesWhenOpenedOrPulsedButNotWhenAlreadyOpen() {
    // 닫혀 있다가 열림
    #expect(TInlineAlert.shouldCue(wasOpen: false, isOpen: true, oldPulse: nil, newPulse: nil))
    // 열린 채 pulseKey 바뀜
    #expect(TInlineAlert.shouldCue(wasOpen: true, isOpen: true, oldPulse: "1", newPulse: "2"))
    // 그대로 열려 있음 · 닫힘 · 닫힌 채 pulseKey 바뀜은 조용히
    #expect(!TInlineAlert.shouldCue(wasOpen: true, isOpen: true, oldPulse: "1", newPulse: "1"))
    #expect(!TInlineAlert.shouldCue(wasOpen: true, isOpen: false, oldPulse: nil, newPulse: nil))
    #expect(!TInlineAlert.shouldCue(wasOpen: false, isOpen: false, oldPulse: "1", newPulse: "2"))
  }

  @Test func palettesMatchTheWebTones() {
    let c = TenseigoColors.resolve(.light, .spring, .app)
    let looks = AlertPalette.allCases.map { $0.look(in: c) }
    #expect(looks.map(\.box) == [c.surface2, c.accentSoft, c.successSoft, c.warningSoft, c.dangerSoft])
    #expect(looks.map(\.accent) == [c.accentStrong, c.accentStrong, c.success, c.warning, c.danger])
    #expect(looks.map(\.glyph) == [.info, .sparkles, .circleCheck, .triangleAlert, .circleAlert])
    #expect(AlertPalette.allCases.map(\.haptic) == [nil, nil, .success, nil, .error])
  }

  @Test func iconCueFollowsTheTone() {
    #expect(AlertCue.frames(.danger).map(\.x) == [0, -5, 5, -3, 3, 0])
    #expect(AlertCue.frames(.warning).map(\.angle) == [0, -14, 12, -8, 5, 0])
    #expect(AlertCue.frames(.success).map(\.scale) == [0.5, 1.2, 1])
    #expect(AlertCue.frames(.info).map(\.scale) == [0.7, 1.1, 1])
    #expect(TAlertMotion.boxFrom == 0.94)
  }
}
