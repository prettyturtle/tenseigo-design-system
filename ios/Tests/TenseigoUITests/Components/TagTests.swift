import SwiftUI
import Testing
@testable import TenseigoUI

@Suite struct TagTests {
  @Test func sizesFollowTheWebPill() {
    // 높이 24 · 32, 좌우 8 · 12, × 16 · 20
    #expect(TTag.metrics(size: .sm, removable: false) == .init(height: TenseigoSpace.s6, leading: TenseigoSpace.s2, trailing: TenseigoSpace.s2, removeSide: TenseigoSpace.s4))
    #expect(TTag.metrics(size: .md, removable: false) == .init(height: TenseigoSpace.s8, leading: TenseigoSpace.s3, trailing: TenseigoSpace.s3, removeSide: TenseigoSpace.s5))
    // 지울 수 있으면 오른쪽 여백이 space.1 로 줄어 × 가 끝에 붙는다
    #expect(TTag.metrics(size: .md, removable: true).trailing == TenseigoSpace.s1)
    #expect(TTag.metrics(size: .sm, removable: true).leading == TenseigoSpace.s2)
  }

  @Test func softAndOutlinePaletteMatchesPillTones() {
    let c = TenseigoColors.resolve(.dark, .winter, .app)
    let soft = TTag.Tone.allCases.map { TTag.palette(tone: $0, variant: .soft, colors: c) }
    #expect(soft.map(\.bg) == [c.surface2, c.accentSoft, c.successSoft, c.warningSoft, c.dangerSoft, c.wrongSoft])
    #expect(soft.map(\.fg) == [c.textMuted, c.accentStrong, c.success, c.warning, c.danger, c.wrong])
    #expect(soft.allSatisfy { $0.ring == .clear })
    let outline = TTag.Tone.allCases.map { TTag.palette(tone: $0, variant: .outline, colors: c) }
    #expect(outline.allSatisfy { $0.bg == .clear })
    #expect(outline.map(\.ring) == [c.borderStrong, c.accent, c.success, c.warning, c.danger, c.wrong])
    #expect(outline.map(\.fg) == soft.map(\.fg))
  }

  @Test func removeButtonReadsTheTagName() {
    #expect(TTag.removeText(template: TenseigoMessages.builtin(.ko).ui.removeTag, label: "배구부") == "배구부 지우기")
    #expect(TTag.removeText(template: TenseigoMessages.builtin(.ja).ui.removeTag, label: "部活") == "部活を削除")
  }
}
