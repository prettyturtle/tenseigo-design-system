import SwiftUI
import TenseigoUI

/// 범위 슬라이더 — 최소 간격 · 값 숨김 · 비활성
struct RangeSliderPage: View {
  @State private var minutes: ClosedRange<Double> = 10...30
  @State private var rate: ClosedRange<Double> = 40...80
  @State private var grade: ClosedRange<Double> = 2...4
  @State private var price: ClosedRange<Double> = 20...60

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "학습 시간", note: "두 손잡이 사이는 5분 이상 벌어져 있습니다. 길 아무 곳이나 누르면 가까운 손잡이가 그리로 갑니다.") {
        TRangeSlider("학습 시간", value: $minutes, min: 0, max: 60, step: 5, minDistance: 5, format: { "\(Int($0))분" })
      }
      CatalogSection(title: "기본", note: "최소 간격이 0 이면 두 손잡이가 겹칠 수 있습니다. 겹치면 누른 쪽 방향의 손잡이가 움직입니다.") {
        TRangeSlider("정답률", value: $rate, format: { "\(Int($0))%" })
      }
      CatalogSection(title: "값 숨김", note: "hideValue — 값 글자를 숨깁니다.") {
        TRangeSlider("학년", value: $grade, min: 1, max: 6, hideValue: true)
      }
      CatalogSection(title: "비활성", note: "누를 수 없고 흐리게 그립니다.") {
        TRangeSlider("가격", value: $price)
          .disabled(true)
      }
    }
  }
}
