import SwiftUI
import Testing
@testable import TenseigoUI

@Suite struct BadgeTests {
  @Test func countTextCapsAtMaxLikeTheWeb() {
    #expect(TBadge.countText(3, max: 99) == "3")
    #expect(TBadge.countText(99, max: 99) == "99")
    #expect(TBadge.countText(100, max: 99) == "99+")
    #expect(TBadge.countText(12, max: 9) == "9+")
    #expect(TBadge.countText(-2, max: 99) == "0")
  }

  @Test func tonesPickSolidOrSoftPairs() {
    let c = TenseigoColors.resolve(.dark, .autumn, .app)
    let pairs = TBadge.Tone.allCases.map { TBadge.colors($0, in: c) }
    let expected: [(Color, Color)] = [
      (c.accentStrong, c.onAccent), (c.accentSoft, c.accentStrong), (c.surface2, c.textMuted),
      (c.successSoft, c.success), (c.warningSoft, c.warning), (c.danger, c.onDanger),
    ]
    #expect(pairs.count == expected.count)
    for (got, want) in zip(pairs, expected) { #expect(got.bg == want.0 && got.fg == want.1) }
  }

  @Test func sizesAreTwentyAndTwentyFour() {
    #expect(TBadge.metrics(.sm, numeric: false) == (TenseigoSpace.s5, TenseigoSpace.s2))
    #expect(TBadge.metrics(.md, numeric: false) == (TenseigoSpace.s6, TenseigoSpace.s3))
    // 숫자는 좁게 — 한 자리면 원
    #expect(TBadge.metrics(.sm, numeric: true) == (20, TenseigoSpace.s1))
    #expect(TBadge.metrics(.md, numeric: true) == (24, TenseigoSpace.s2))
  }

  @Test func popKicksFromScaleOrFadeWhenReduced() {
    #expect(PopPhase.rest.effect(from: 1.25, reduceMotion: false) == .init())
    #expect(PopPhase.kick.effect(from: 1.25, reduceMotion: false) == .init(scale: 1.25))
    // 동작 줄이기: 크기 대신 투명도 0.4 에서
    #expect(PopPhase.kick.effect(from: 1.25, reduceMotion: true) == .init(opacity: 0.4))
    #expect(TBadgeMotion.countScale == 1.25)
  }
}
