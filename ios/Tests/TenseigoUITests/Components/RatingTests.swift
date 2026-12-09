import SwiftUI
import Testing
@testable import TenseigoUI

@Suite struct Rating {
  @Test func starFillRoundsToTheNearestHalf() {
    #expect((0..<5).map { TRating.starFill(3.5, index: $0) } == [1, 1, 1, 0.5, 0])
    #expect((0..<5).map { TRating.starFill(4.3, index: $0) } == [1, 1, 1, 1, 0.5])
    #expect((0..<5).map { TRating.starFill(4.2, index: $0) } == [1, 1, 1, 1, 0])
    #expect((0..<3).map { TRating.starFill(-2, index: $0) } == [0, 0, 0])
    #expect(TRating.starFill(.nan, index: 0) == 0)
  }

  @Test func shownAndCheckedStayInRange() {
    #expect(TRating.shown(4.3, max: 5) == 4.5 && TRating.shown(9, max: 5) == 5 && TRating.shown(-1, max: 5) == 0)
    #expect(TRating.checked(7, max: 5) == 5 && TRating.checked(-1, max: 5) == 0 && TRating.checked(3, max: 5) == 3)
  }

  @Test func keysMoveWithinOneToMaxAndNeverBackToZero() {
    // 안 골랐으면 어느 화살표든 첫 별
    #expect(TRating.keyTarget(.up, value: 0, max: 5) == 1)
    #expect(TRating.keyTarget(.down, value: 0, max: 5) == 1)
    #expect(TRating.keyTarget(.up, value: 3, max: 5) == 4)
    #expect(TRating.keyTarget(.down, value: 3, max: 5) == 2)
    // 끝에서 머문다 — 1 아래 · 만점 위로 가지 않는다
    #expect(TRating.keyTarget(.down, value: 1, max: 5) == 1)
    #expect(TRating.keyTarget(.up, value: 5, max: 5) == 5)
    #expect(TRating.keyTarget(.home, value: 3, max: 5) == 1 && TRating.keyTarget(.end, value: 3, max: 5) == 5)
    #expect(TRating.keyTarget(.pageUp, value: 3, max: 5) == nil)
    #expect(TRating.keyTarget(.up, value: 0, max: 0) == nil)
  }

  @Test func readOnlyReadsAsOnePicture() {
    #expect(TRating.readOnlyLabel(template: TenseigoMessages.builtin(.ko).ui.ratingOf, label: "평균 평가", value: 3.5, max: 5) == "평균 평가 — 5점 만점에 3.5점")
    #expect(TRating.readOnlyLabel(template: TenseigoMessages.builtin(.ko).ui.ratingOf, label: "평균 평가", value: 4.1, max: 5) == "평균 평가 — 5점 만점에 4점")
    #expect(TRating.readOnlyLabel(template: TenseigoMessages.builtin(.ja).ui.ratingOf, label: "平均評価", value: 2.5, max: 5) == "平均評価 — 5点中2.5点")
  }

  /// 실제로 그려 보면 — 고르는 별은 별마다 44 칸, 읽기 전용은 그림 크기 그대로
  @MainActor @Test func selectableStarsAreFortyFourEach() {
    func fit(_ v: some View) -> CGSize { UIHostingController(rootView: v).sizeThatFits(in: CGSize(width: 500, height: 500)) }
    #expect(fit(TRating("평가", value: .constant(3), size: .sm)) == CGSize(width: TenseigoSize.touch * 5, height: TenseigoSize.touch))
    #expect(fit(TRating("평균 평가", value: 3.5, size: .sm)).height == TenseigoIcon.sizeSm)
    #expect(fit(TRating("평균 평가", value: 3.5)).width == TenseigoIcon.sizeLg * 5 + TenseigoSpace.s1 * 4)
  }
}
