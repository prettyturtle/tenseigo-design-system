import SwiftUI
import Testing
@testable import TenseigoUI

@Suite struct IconButtonTests {
  @Test func sizesAreThirtyTwoFortyFortyEight() {
    #expect(TIconButton.Size.allCases.map { TIconButton.metrics($0).side } == [32, 40, 48])
    #expect(TIconButton.Size.allCases.map { TIconButton.metrics($0).icon } == [.sm, .md, .lg])
  }

  @Test func pressedGhostAndOutlineTurnAccentSoft() {
    let c = TenseigoColors.resolve(.light, .winter, .app)
    let ghost = TIconButton.colors(.ghost, pressed: false, in: c)
    #expect(ghost.bg == nil && ghost.fg == c.text && ghost.border == nil)
    let ghostOn = TIconButton.colors(.ghost, pressed: true, in: c)
    #expect(ghostOn.bg == c.accentSoft && ghostOn.fg == c.accentStrong && ghostOn.border == nil)
    let outline = TIconButton.colors(.outline, pressed: false, in: c)
    #expect(outline.bg == nil && outline.fg == c.text && outline.border == c.borderStrong)
    // 켜진 outline 은 테두리도 강조색
    let outlineOn = TIconButton.colors(.outline, pressed: true, in: c)
    #expect(outlineOn.bg == c.accentSoft && outlineOn.fg == c.accentStrong && outlineOn.border == c.accentStrong)
    // filled · tonal 은 켜져도 그대로
    for pressed in [false, true] {
      let filled = TIconButton.colors(.filled, pressed: pressed, in: c)
      #expect(filled.bg == c.primary && filled.fg == c.onPrimary && filled.border == nil)
      let tonal = TIconButton.colors(.tonal, pressed: pressed, in: c)
      #expect(tonal.bg == c.accentSoft && tonal.fg == c.accentStrong && tonal.border == nil)
    }
  }

  @Test func popsOnlyWhenTurningOn() {
    #expect(TIconButton.shouldPop(pop: true, from: false, to: true))
    #expect(!TIconButton.shouldPop(pop: true, from: true, to: false))
    #expect(!TIconButton.shouldPop(pop: false, from: false, to: true))
    #expect(TIconButton.popScale == 0.6)
    #expect(PopPhase.kick.effect(from: TIconButton.popScale, reduceMotion: false) == .init(scale: 0.6))
    #expect(PopPhase.kick.effect(from: TIconButton.popScale, reduceMotion: true) == .init(opacity: 0.4))
  }
}

@Suite struct IconButtonToggle {
  /// 누를 때만 진동 — 꺼짐 → 켜짐만 울리고, 토글이 아니면 아무것도 바뀌지 않는다
  @Test func tapTogglesAndBuzzesOnlyWhenTurningOn() {
    #expect(TIconButton.tapped(nil) == nil)
    #expect(TIconButton.tapped(false)! == (next: true, haptic: true))
    #expect(TIconButton.tapped(true)! == (next: false, haptic: false))
  }

  /// 토글은 늘 토글 단추로 읽고, 켜지면 선택됨도
  @Test func toggleTraits() {
    #expect(TIconButton.traits(nil) == [])
    #expect(TIconButton.traits(false) == .isToggle)
    #expect(TIconButton.traits(true) == [.isToggle, .isSelected])
  }
}
