// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/data-display/EventCalendar.page.tsx:91
struct DocSnippet_Data_Display_EventCalendar_1: View {
  @Environment(\.tenseigo) private var ts
  @State private var events = <#initial#>
  var body: some View {

    TEventCalendar(
      label: "12월 작업 일정",
      events: <#$events#>,           // TCalendarEvent(id:title:start:end:tone:)
      today: "2026-11-27",
      timeZone: "Asia/Seoul",
      onEventSelect: { id in <#openEvent(id)#> }
    )
  }
}

// site/src/pages/data-display/EventCalendar.page.tsx:128
struct DocSnippet_Data_Display_EventCalendar_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TEventCalendar(
      label: "이번 주 일정",
      events: <#$events#>,
      view: .week,
      today: "2026-11-27",
      scrollToHour: 9,
      snapMinutes: 15,           // 끌기 · 조절 동작이 이 눈금으로 옮긴다
      editable: true             // 기본은 꺼짐 — 켜야 끌어 옮긴다
    )
  }
}

// site/src/pages/data-display/EventCalendar.page.tsx:155
struct DocSnippet_Data_Display_EventCalendar_3: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TEventCalendar(label: "11월 일정", events: <#$events#>, date: "2026-11-01", today: "2026-11-27", weekStartsOn: .monday, maxEventsPerDay: 2, showsToolbar: false)
  }
}
