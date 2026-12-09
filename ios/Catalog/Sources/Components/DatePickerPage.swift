import SwiftUI
import TenseigoUI

/// DatePicker — 날 · 주 · 월 · 연, 범위, 상태
struct DatePickerPage: View {
  @State private var birthday = ""
  @State private var week = ""
  @State private var month = "2026-11"
  @State private var year = ""
  @State private var day = ""
  @State private var time = "19:30"
  @State private var publish = ""

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "날", note: "칸을 누르면 달력이 칸에 붙어 열립니다. 고르면 닫힙니다.") {
        TDatePicker("생일", value: $birthday, min: "2005-01-01", max: "2020-12-31", help: "2005~2020년 사이에서 고를 수 있어요")
      }
      CatalogSection(title: "주 · 월 · 연", note: "주는 날을 누르면 그 주를 띠로 칠하고, 월 · 연은 3열 격자입니다.") {
        TDatePicker("주간 보고", granularity: .week, value: $week)
        TDatePicker("정산 월", granularity: .month, value: $month, max: "2026-12")
        TDatePicker("졸업 연도", granularity: .year, value: $year, min: "1990", max: "2030")
      }
      CatalogSection(title: "날짜와 시각", note: "넓으면 나란히, 좁으면 위아래로 둡니다.") {
        ViewThatFits(in: .horizontal) {
          HStack(alignment: .top, spacing: TenseigoSpace.s3) { pickers }
          VStack { pickers }
        }
      }
      CatalogSection(title: "상태", note: "오류 · 비활성입니다.") {
        TDatePicker("공개일", value: $publish, help: publish.isEmpty ? "공개일을 골라 주세요" : nil, status: publish.isEmpty ? .error : .default)
        TDatePicker("마감일", defaultValue: "2026-11-30").disabled(true)
      }
    }
  }

  @ViewBuilder private var pickers: some View {
    TDatePicker("예약 날짜", value: $day)
    TTimePicker("예약 시각", value: $time, minuteStep: 10)
  }
}
