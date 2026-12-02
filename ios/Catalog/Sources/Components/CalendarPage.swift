import SwiftUI
import TenseigoUI

/// Calendar — 펼친 달력, 점 찍힌 날 · 고를 수 없는 날 · 범위
struct CalendarPage: View {
  @State private var date = "2026-11-18"
  @State private var shownMonth = "2026-11"
  private let studied = ["2026-11-02", "2026-11-03", "2026-11-09", "2026-11-17", "2026-11-18"]

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "학습 일정", note: "점은 공부한 날입니다. 오늘은 테두리, 고른 날은 채운 동그라미입니다. 칸 폭은 화면에 맞춰 줄고 높이 44 는 지킵니다.") {
        TCalendar("학습 일정", value: $date, marked: studied, today: "2026-11-20", onMonthChange: { shownMonth = $0 })
        TokenLabel(name: "value", value: date)
        TokenLabel(name: "onMonthChange", value: shownMonth)
      }
      CatalogSection(title: "고를 수 없는 날", note: "범위 밖과 쉬는 날은 흐리게 보이고 누를 수 없습니다.") {
        TCalendar("예약", defaultValue: "2026-11-12", min: "2026-11-05", max: "2026-11-25", disabledDates: ["2026-11-15", "2026-11-22"], today: "2026-11-10")
      }
      CatalogSection(title: "오늘을 주지 않을 때", note: "화면이 뜬 뒤 기기 날짜로 오늘을 표시합니다.") {
        TCalendar("이번 달")
      }
    }
  }
}
