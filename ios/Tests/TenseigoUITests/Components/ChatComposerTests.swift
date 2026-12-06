import SwiftUI
import Testing
@testable import TenseigoUI

// 개선 요청 #33 — 답변 예시 줄. 감는 줄에서 줄보다 긴 칩은 줄 폭에 맞춰 한 줄 말줄임(웹은 묶음 전체를 옆으로 민다 — 계약 platform.swiftui)
@MainActor @Suite struct ChatComposerSuggestions {
  private let long = "えっと、ちょっと考えさせて…でも本当に楽しかったから、また一緒に行きたいな"

  private func fit(_ v: some View, width: CGFloat) -> CGSize {
    UIHostingController(rootView: v).sizeThatFits(in: CGSize(width: width, height: 1000))
  }

  @Test func chipLabelShrinksOnlyWhenWrappingOrTruncating() {
    #expect(TChip.holdsLabelWidth(wraps: false, truncates: false))
    #expect(!TChip.holdsLabelWidth(wraps: false, truncates: true))
    #expect(!TChip.holdsLabelWidth(wraps: true, truncates: false))
  }

  /// 기본 칩은 좁은 폭을 받아도 제 폭 그대로 — 옆으로 미는 줄 · 다른 화면의 칩 모양이 바뀌지 않는다
  @Test func defaultChipKeepsItsFullWidth() {
    let ideal = fit(TChip(long, toggle: false), width: 2000)
    #expect(ideal.width > 200)
    #expect(fit(TChip(long, toggle: false), width: 200).width == ideal.width)
  }

  /// 감는 줄의 긴 칩은 줄 폭에 맞추고 한 줄 높이 그대로
  @Test func overwideChipIsClampedToTheRowInOneLine() {
    let row = fit(TFlowLayout(spacing: TenseigoSpace.s2) { TChip(long, toggle: false) }.environment(\.tenseigoChipTruncates, true), width: 200)
    #expect(row.width <= 200)
    #expect(row.height == TChip.metrics(size: .md, variant: .choice).height)
  }

  @Test func wrappedComposerStaysInsideTheScreen() {
    let composer = TChatComposer(text: .constant(""), suggestions: ["楽しかった！", long], wrapSuggestions: true, onSend: { _ in })
    #expect(fit(composer, width: 300).width <= 300)
  }
}
