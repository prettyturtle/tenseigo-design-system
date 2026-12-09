import SwiftUI
import Testing
@testable import TenseigoUI

@Suite struct RangeSlider {
  let minutes = SliderMath.Bounds(min: 0, max: 60, step: 5)

  @Test func thumbsNeverCrossAndKeepTheMinimumDistance() {
    // 작은 손잡이는 큰 손잡이 − 간격을 넘지 않는다
    #expect(TRangeSlider.moveThumb(lower: 10, upper: 30, which: 0, to: 40, minutes, minDistance: 5) == 25...30)
    // 큰 손잡이는 작은 손잡이 + 간격 아래로 가지 않는다
    #expect(TRangeSlider.moveThumb(lower: 10, upper: 30, which: 1, to: 0, minutes, minDistance: 5) == 10...15)
    // 간격 0 이면 겹칠 수 있다
    #expect(TRangeSlider.moveThumb(lower: 10, upper: 30, which: 0, to: 33, minutes, minDistance: 0) == 30...30)
    // 칸에 맞추고 범위 안으로
    #expect(TRangeSlider.moveThumb(lower: 10, upper: 30, which: 0, to: 12.4, minutes, minDistance: 0) == 10...30)
    #expect(TRangeSlider.moveThumb(lower: 10, upper: 30, which: 1, to: 99, minutes, minDistance: 0) == 10...60)
    #expect(TRangeSlider.moveThumb(lower: 10, upper: 30, which: 0, to: -5, minutes, minDistance: 0) == 0...30)
  }

  @Test func nearestThumbAndOverlapGoesTheWayYouPressed() {
    #expect(TRangeSlider.nearestThumb(12, lower: 10, upper: 30, minutes) == 0)
    #expect(TRangeSlider.nearestThumb(25, lower: 10, upper: 30, minutes) == 1)
    // 가운데는 작은 쪽
    #expect(TRangeSlider.nearestThumb(20, lower: 10, upper: 30, minutes) == 0)
    // 겹쳐 있으면 누른 쪽 방향
    #expect(TRangeSlider.nearestThumb(5, lower: 20, upper: 20, minutes) == 0)
    #expect(TRangeSlider.nearestThumb(25, lower: 20, upper: 20, minutes) == 1)
  }

  /// 끝에서 겹치면 움직일 수 있는 손잡이 — 최댓값에선 작은 쪽, 최솟값에선 큰 쪽(아니면 손잡이가 끝에 갇힌다)
  @Test func overlapAtTheEndsPicksTheMovableThumb() {
    let b = SliderMath.Bounds(min: 0, max: 100, step: 1)
    #expect(TRangeSlider.nearestThumb(100, lower: 100, upper: 100, b) == 0)
    #expect(TRangeSlider.nearestThumb(0, lower: 0, upper: 0, b) == 1)
    #expect(TRangeSlider.nearestThumb(70, lower: 50, upper: 50, b) == 1)
  }

  @Test func thumbsReadAsMinAndMax() {
    let ko = TenseigoMessages.builtin(.ko).ui
    #expect(TenseigoMessages.fill(ko.rangeSliderMin, ["label": "학습 시간"]) == "학습 시간 최소")
    #expect(TenseigoMessages.fill(ko.rangeSliderMax, ["label": "학습 시간"]) == "학습 시간 최대")
    #expect(TenseigoMessages.fill(ko.rangeSliderValue, ["from": "10분", "to": "30분"]) == "10분 ~ 30분")
  }

  /// 실제로 그려 보면 — 누르는 줄은 44
  @MainActor @Test func touchRowIsFortyFour() {
    let host = UIHostingController(rootView: TRangeSlider("학년", value: .constant(2...4), min: 1, max: 6, hideLabel: true, hideValue: true))
    #expect(host.sizeThatFits(in: CGSize(width: 300, height: 500)).height == TenseigoSize.touch)
  }
}
