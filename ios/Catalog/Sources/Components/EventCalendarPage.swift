import SwiftUI
import TenseigoUI

/// 일정 달력 — 월 · 주 · 일 보기, 끌어 옮기기
struct EventCalendarPage: View {
  @Environment(\.tenseigo) private var ts
  @State private var events = [
    TCalendarEvent(id: "open", title: "중1 1학기 공개", start: "2026-11-27", end: "2026-11-27", tone: .success),
    TCalendarEvent(id: "camp", title: "겨울 장면 작업", start: "2026-11-24", end: "2026-11-28", tone: .neutral),
    TCalendarEvent(id: "review", title: "원어민 검수", start: "2026-11-27T10:00", end: "2026-11-27T11:30"),
    TCalendarEvent(id: "voice", title: "음성 녹음", start: "2026-11-27T10:30", end: "2026-11-27T12:00", tone: .warning),
    TCalendarEvent(id: "meet", title: "주간 회의", start: "2026-11-25T14:00", end: "2026-11-25T15:00"),
    TCalendarEvent(id: "deploy", title: "배포", start: "2026-11-27T16:00", end: "2026-11-27T16:30", tone: .danger),
    TCalendarEvent(id: "extra", title: "자료 정리", start: "2026-11-27T18:00", end: "2026-11-27T19:00", tone: .neutral),
  ]
  @State private var picked = ""

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "월 보기", note: "하루 종일 · 여러 날 일정은 막대로 잇고, 넘치면 「N개 더」입니다. 날짜를 누르면 그날의 일 보기로 갑니다.") {
        TEventCalendar(label: "11월 작업 일정", events: $events, date: "2026-11-27", today: "2026-11-27", now: "2026-11-27T11:10", onEventSelect: { picked = $0 })
        Text(picked.isEmpty ? "아직 고르지 않았습니다." : "고른 일정: \(picked)").tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted)
      }
      CatalogSection(title: "주 보기", note: "시각 일정을 시작 · 끝 높이로 놓고 겹치면 나란히 둡니다. editable 을 켜면 끌어서 옮기고 아래 끝을 끌어 끝 시각을 바꿉니다. 읽기 프로그램은 위아래로 쓸어 15분씩 옮깁니다.") {
        TEventCalendar(label: "이번 주 일정", events: $events, view: .week, date: "2026-11-27", today: "2026-11-27", now: "2026-11-27T11:10", weekStartsOn: .monday, scrollToHour: 9, editable: true)
      }
      CatalogSection(title: "도구 줄 없이 · 하루에 두 줄", note: "showsToolbar 를 끄면 달력만 그립니다.") {
        TEventCalendar(label: "11월 일정", events: $events, date: "2026-11-01", today: "2026-11-27", maxEventsPerDay: 2, showsToolbar: false)
      }
    }
  }
}
