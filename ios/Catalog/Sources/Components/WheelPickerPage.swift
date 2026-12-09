import SwiftUI
import TenseigoUI

/// WheelPicker — 한 열 · 두 열, 고를 수 없는 줄, 3줄
struct WheelPickerPage: View {
  @State private var minutes = "15"
  @State private var day = "mon"
  @State private var count = "10"
  @State private var compact = "10"

  private var minuteOptions: [TWheelPicker.Option] {
    [5, 10, 15, 20, 30, 45, 60].map { .init(value: String($0), label: "\($0)분") }
  }

  private var days: [TWheelPicker.Option] {
    [("mon", "월"), ("tue", "화"), ("wed", "수"), ("thu", "목"), ("fri", "금"), ("sat", "토"), ("sun", "일")].map { .init(value: $0.0, label: $0.1, disabled: $0.0 == "sun") }
  }

  private var counts: [TWheelPicker.Option] {
    [5, 10, 20, 30].map { .init(value: String($0), label: "\($0)개") }
  }

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "한 열", note: "가운데 줄이 고른 값입니다. 화면 읽기는 위 · 아래로 쓸어 값을 바꿉니다.") {
        TWheelPicker("하루 학습 목표", columns: [.init(id: "min", label: "학습 시간", options: minuteOptions)], value: [$minutes])
        TokenLabel(name: "value", value: minutes)
      }
      CatalogSection(title: "두 열 · 고를 수 없는 줄", note: "일요일은 고를 수 없어 가까운 요일로 되돌립니다.") {
        TWheelPicker("복습 일정", columns: [.init(id: "day", label: "요일", options: days), .init(id: "count", label: "단어 수", options: counts)], value: [$day, $count])
      }
      CatalogSection(title: "3줄", note: "자리가 좁으면 보이는 줄을 셋으로 줄입니다.") {
        TWheelPicker("단어 수", columns: [.init(id: "count", label: "단어 수", options: counts)], value: [$compact], rows: 3)
      }
    }
  }
}
