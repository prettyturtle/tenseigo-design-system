import SwiftUI
import TenseigoUI

/// DailySchedule — 칸 채우기(済 도장), 다 채움(よくできました), 칸 누르기
struct DailySchedulePage: View {
  @Environment(\.tenseigo) private var ts
  @State private var done: Set<String> = ["morning"]
  @State private var latest: String?

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "오늘의 일과", note: "칸을 누르면 그 일을 마친 것으로 흉내 내 済 도장이 찍힙니다. 세 칸을 다 채우면 머리에 よくできました 도장과 「참 잘했어요」가 나타납니다.") {
        TDailySchedule(slots: [
          TScheduleSlot(id: "morning", done: done.contains("morning")),
          TScheduleSlot(id: "class", done: done.contains("class"), hint: "새 장면 1/2"),
          TScheduleSlot(id: "after", done: done.contains("after")),
        ], latest: latest) { id in
          if done.contains(id) { done.remove(id); latest = nil } else { done.insert(id); latest = id }
        }
      }
    }
  }
}
