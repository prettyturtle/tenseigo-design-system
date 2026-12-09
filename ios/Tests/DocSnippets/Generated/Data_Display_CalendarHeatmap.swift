// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/data-display/CalendarHeatmap.page.tsx:87
struct DocSnippet_Data_Display_CalendarHeatmap_1: View {
  @Environment(\.tenseigo) private var ts
  @State private var selected = <#today#>
  var body: some View {

    TCalendarHeatmap(
      data: <#records#>,            // [(date: "2026-11-05", value: 25), …]
      month: "2026-11",
      today: "2026-11-05",
      selected: <#$selected#>,      // 바인딩을 주면 날짜를 누를 수 있음
      thresholds: [15, 30],
      unit: "분",
      fixedWeeks: true
    )
  }
}

// site/src/pages/data-display/CalendarHeatmap.page.tsx:119
struct DocSnippet_Data_Display_CalendarHeatmap_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TCalendarHeatmap(data: <#records#>, layout: .weeks, weeks: 20, today: "2026-11-05")
  }
}

// site/src/pages/data-display/CalendarHeatmap.page.tsx:131
struct DocSnippet_Data_Display_CalendarHeatmap_3: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TCalendarHeatmap(data: <#records#>, month: "2026-11", today: "2026-11-05", restDays: ["2026-11-02"])
    TCalendarHeatmap(data: <#records#>, layout: .weeks, weeks: 8, today: "2026-11-05", restDays: ["2026-11-02", "2026-10-19"])
  }
}
