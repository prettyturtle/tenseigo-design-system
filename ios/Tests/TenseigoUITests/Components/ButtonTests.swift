import SwiftUI
import Testing
@testable import TenseigoUI

@Suite struct ButtonTests {
  @Test func sizesMatchTheContract() {
    let type = TenseigoTypeScale.resolve(.app)
    let all = TButton.Size.allCases.map { TButton.metrics($0, type: type) }
    #expect(all.map(\.height) == [32, 40, 52])
    #expect(all.map(\.paddingX) == [TenseigoSpace.s3, TenseigoSpace.s4, TenseigoSpace.s6])
    #expect(all.map(\.radius) == [TenseigoRadius.sm, TenseigoRadius.md, TenseigoRadius.lg])
    // sm 은 caption 600, md 는 label 그대로, lg 는 body 600
    #expect(all.map(\.text.size) == [type.caption.size, type.label.size, type.body.size])
    #expect(all.map(\.weight) == [.semibold, type.label.weight, .semibold])
    #expect(TButton.Size.allCases.map(TButton.iconSize) == [.sm, .md, .md])
  }

  @Test func variantColorsAreButtonTokens() {
    let c = TenseigoColors.resolve(.light, .summer, .app)
    let primary = TButton.colors(.primary, in: c)
    #expect(primary.bg == c.buttonPrimaryBg && primary.fg == c.buttonPrimaryFg && primary.border == nil)
    let secondary = TButton.colors(.secondary, in: c)
    #expect(secondary.bg == c.buttonSecondaryBg && secondary.fg == c.buttonSecondaryFg && secondary.border == c.buttonSecondaryBorder)
    // 투명은 바탕 · 테두리 없이 글자만
    let ghost = TButton.colors(.ghost, in: c)
    #expect(ghost.bg == nil && ghost.fg == c.buttonGhostFg && ghost.border == nil)
    let danger = TButton.colors(.danger, in: c)
    #expect(danger.bg == c.buttonDangerBg && danger.fg == c.buttonDangerFg && danger.border == nil)
  }

  @Test func cornersAreAllRoundOutsideAGroup() {
    let r = RoundedCorners().radii(TenseigoRadius.md)
    #expect(r == RectangleCornerRadii(topLeading: TenseigoRadius.md, bottomLeading: TenseigoRadius.md, bottomTrailing: TenseigoRadius.md, topTrailing: TenseigoRadius.md))
  }
}
