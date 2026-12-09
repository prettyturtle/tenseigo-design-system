import SwiftUI
import TenseigoUI

/// 슬라이더 — 값 글자 · 숨김 · 비활성
struct SliderPage: View {
  @State private var speed = 1.0
  @State private var volume = 60.0
  @State private var brightness = 30.0
  @State private var hidden = 50.0
  @State private var mic = 40.0

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "재생 속도", note: "끌거나 길 아무 곳이나 누르면 그 값으로 갑니다. 한 칸 넘어갈 때마다 가볍게 진동합니다. 손잡이는 누르는 동안 커집니다.") {
        TSlider("재생 속도", value: $speed, min: 0.6, max: 1.4, step: 0.1, format: { $0.formatted(.number.precision(.fractionLength(1)).locale(Locale(identifier: "en_US_POSIX"))) + "×" })
      }
      CatalogSection(title: "기본", note: "오른쪽에 값을 보입니다.") {
        TSlider("소리 크기", value: $volume, format: { "\(Int($0))%" })
      }
      CatalogSection(title: "값 숨김", note: "hideValue — 값 글자를 숨깁니다.") {
        TSlider("밝기", value: $brightness, hideValue: true)
      }
      CatalogSection(title: "라벨 숨김", note: "hideLabel · hideValue — 눈에서만 숨기고 읽어 주는 이름은 그대로입니다.") {
        TSlider("미리 듣기 위치", value: $hidden, hideLabel: true, hideValue: true)
      }
      CatalogSection(title: "비활성", note: "누를 수 없고 흐리게 그립니다.") {
        TSlider("마이크 감도", value: $mic)
          .disabled(true)
      }
    }
  }
}
