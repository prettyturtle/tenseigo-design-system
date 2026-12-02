import SwiftUI
import TenseigoUI

/// TimePicker — 12시간 · 24시간, 분 간격, 빈 값, 상태
struct TimePickerPage: View {
  @State private var remind = "19:30"
  @State private var check = "09:00"
  @State private var empty = ""
  @State private var start = ""

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "12시간", note: "오전 · 오후 · 시 · 분 바퀴입니다. 굴리면 바로 값이 바뀌고 「확인」으로 닫습니다.") {
        TTimePicker("매일 학습 알림", value: $remind, minuteStep: 5)
        TokenLabel(name: "value", value: remind)
      }
      CatalogSection(title: "24시간", note: "시 · 분 바퀴입니다.") {
        TTimePicker("점검 시작", value: $check, hourCycle: .h24, minuteStep: 10)
      }
      CatalogSection(title: "빈 값", note: "바퀴를 건드리지 않고 「확인」을 누르면 보이던 시각(오전 12:00)으로 정합니다.") {
        TTimePicker("알림 시간", value: $empty)
      }
      CatalogSection(title: "상태", note: "오류 · 비활성입니다.") {
        TTimePicker("시작 시각", value: $start, help: start.isEmpty ? "시작 시각을 골라 주세요" : nil, status: start.isEmpty ? .error : .default)
        TTimePicker("종료 시각", defaultValue: "18:00").disabled(true)
      }
    }
  }
}
