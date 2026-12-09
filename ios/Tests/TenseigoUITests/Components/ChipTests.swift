import SwiftUI
import Testing
@testable import TenseigoUI

@Suite struct Chip {
  @Test func shiftFitsInsideTheLeftPaddingSoWidthStays() {
    // md: 여백 21, 체크 자리 space.3 + 16 = 28 → 글자가 7 옮겨 간다
    #expect(TChip.metrics(size: .md, variant: .choice) == .init(height: 34, paddingX: 21, shift: 7))
    #expect(TChip.metrics(size: .md, variant: .filter) == .init(height: 34, paddingX: 21, shift: 0))
    // sm: 높이 28, 선택 칩 여백 18(고르면 글자 오른쪽에 8 이 남는다) · 필터 칩 여백 10
    #expect(TChip.metrics(size: .sm, variant: .choice) == .init(height: 28, paddingX: 18, shift: 10))
    #expect(TChip.metrics(size: .sm, variant: .filter) == .init(height: 28, paddingX: 10, shift: 0))
  }

  @Test func onlyChoiceChipsShiftAndIconsStartShifted() {
    #expect(TChip.isShifted(variant: .choice, selected: true, hasIcon: false))
    #expect(!TChip.isShifted(variant: .choice, selected: false, hasIcon: false))
    #expect(TChip.isShifted(variant: .choice, selected: false, hasIcon: true))
    #expect(!TChip.isShifted(variant: .filter, selected: true, hasIcon: true))
  }

  @Test func paletteFollowsTheContract() {
    let c = TenseigoColors.resolve(.light, .spring, .app)
    #expect(TChip.palette(variant: .choice, selected: false, colors: c) == .init(bg: .clear, fg: c.text, ring: c.borderInput))
    #expect(TChip.palette(variant: .choice, selected: true, colors: c) == .init(bg: c.accentSoft, fg: c.accentStrong, ring: c.accentStrong.opacity(0.4)))
    #expect(TChip.palette(variant: .filter, selected: true, colors: c) == .init(bg: c.text, fg: c.bg, ring: c.text))
    #expect(TChip.palette(variant: .filter, selected: false, colors: c) == .init(bg: .clear, fg: c.text, ring: c.borderInput))
  }

  @Test func checkGrowsInOrFadesWithReducedMotion() {
    #expect(TChip.checkMark(selected: false, reduceMotion: false) == .init(scale: 0.5, opacity: 0))
    #expect(TChip.checkMark(selected: true, reduceMotion: false) == .init(scale: 1, opacity: 1))
    #expect(TChip.checkMark(selected: false, reduceMotion: true) == .init(scale: 1, opacity: 0))
  }

  @Test func readsLabelAndCount() {
    #expect(TChip.accessibilityText(label: "게시됨", count: "31") == "게시됨 31")
    #expect(TChip.accessibilityText(label: "존댓말", count: nil) == "존댓말")
  }

  /// 실제로 그려 보면 — 골라도 바깥 크기가 같고, 높이는 토큰 높이
  @MainActor @Test func selectingKeepsTheOuterSize() {
    func fit(_ v: some View) -> CGSize { UIHostingController(rootView: v).sizeThatFits(in: CGSize(width: 500, height: 500)) }
    for size in [TChip.Size.md, .sm] {
      for variant in [TChip.Variant.choice, .filter] {
        let off = fit(TChip("존댓말", variant: variant, size: size, selected: .constant(false), count: 31))
        let on = fit(TChip("존댓말", variant: variant, size: size, selected: .constant(true), count: 31))
        #expect(off == on, "\(size) \(variant)")
        #expect(off.height == TChip.metrics(size: size, variant: variant).height)
      }
    }
    #expect(fit(TChip("듣기", icon: .headphones, defaultSelected: false)) == fit(TChip("듣기", icon: .headphones, defaultSelected: true)))
  }
}

@Suite struct ChipTraits {
  /// 고르는 칩은 늘 토글 단추로, 골랐으면 선택됨도. 행동 칩은 특성을 더하지 않는다
  @Test func toggleChipsReadAsToggles() {
    #expect(TChip.traits(toggle: true, selected: false) == .isToggle)
    #expect(TChip.traits(toggle: true, selected: true) == [.isToggle, .isSelected])
    #expect(TChip.traits(toggle: false, selected: true) == [])
  }
}
