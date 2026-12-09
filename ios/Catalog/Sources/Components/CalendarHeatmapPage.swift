import SwiftUI
import TenseigoUI

/// 학습 기록 달력 — 한 달 · 최근 몇 주 · 보건실 쉬는 날
struct CalendarHeatmapPage: View {
  @Environment(\.tenseigo) private var ts
  @State private var selected = "2026-11-05"

  private let records: [(date: String, value: Double)] = [
    ("2026-10-20", 10), ("2026-10-22", 35), ("2026-10-27", 20), ("2026-10-29", 5), ("2026-11-01", 40), ("2026-11-02", 0),
    ("2026-11-03", 12), ("2026-11-04", 22), ("2026-11-05", 25),
  ]

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "한 달", note: "공부한 양만큼 계절 포인트 색이 진해집니다. 날짜를 누르면 고르고, 오늘 뒤 날짜는 선만 그립니다. 6주 높이로 고정했습니다.") {
        TCalendarHeatmap(data: records, month: "2026-11", today: "2026-11-05", selected: $selected, fixedWeeks: true)
        Text("고른 날: \(selected)").tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted)
      }
      CatalogSection(title: "최근 몇 주", note: "작은 칸으로 보이는 읽기 전용 요약입니다. 읽기 프로그램은 한 문장으로 읽습니다.") {
        TCalendarHeatmap(data: records, layout: .weeks, weeks: 12, today: "2026-11-05")
      }
      CatalogSection(title: "보건실 쉬는 날", note: "쉬는 날은 한 달 달력에는 반창고, 몇 주 요약에는 가운데 점으로 표시하고 범례에도 한 칸이 붙습니다.") {
        TCalendarHeatmap(data: records, month: "2026-11", today: "2026-11-05", restDays: ["2026-11-02"])
        TCalendarHeatmap(data: records, layout: .weeks, weeks: 8, today: "2026-11-05", restDays: ["2026-11-02", "2026-10-21"])
      }
    }
  }
}
