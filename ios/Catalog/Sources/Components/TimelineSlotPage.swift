import SwiftUI
import TenseigoUI

/// TimelineSlot — 끝냄 · 열림(오늘, 고리) · 잠김, 첫 · 끝 칸 선, 표시
struct TimelineSlotPage: View {
  @Environment(\.tenseigo) private var ts
  @State private var entered = ""

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "시간표", note: "날짜 · 세로 선의 마디 · 장면 카드입니다. 끝낸 칸과 오늘 칸을 누르면 장면으로 들어갑니다. 열린 칸(오늘)은 마디 고리가 퍼지고 카드가 강조됩니다. 잠긴 칸은 누를 수 없지만 이유를 읽습니다.") {
        VStack(spacing: 0) {
          TTimelineSlot(state: .done, month: "4月", day: 7, weekday: "火", title: "入学式", subtitle: "입학식 · 완료", position: .first) { entered = "入学式 — 다시 보기" }
          TTimelineSlot(state: .open, month: "4月", day: 14, weekday: "火", title: "先輩にあいさつ", subtitle: "선배에게 인사하기 · 오늘") { entered = "先輩にあいさつ — 장면 시작" }
          TTimelineSlot(state: .locked, month: "4月", day: 20, weekday: "月", title: "お花見", subtitle: "꽃구경 · 4월 20일에 열려요", position: .last, badge: TBadge("계절 이벤트", tone: .soft))
        }
        if !entered.isEmpty { Text(entered).tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted) }
      }
    }
  }
}
