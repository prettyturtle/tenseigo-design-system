import SwiftUI
import TenseigoUI

/// StreakCounter — badge · card, 오늘 달성, 일수 +1(불꽃 톡 · 숫자 넘어감 · 성공 진동), 보건실 쉬는 날
struct StreakCounterPage: View {
  @Environment(\.tenseigo) private var ts
  @State private var days = 9
  @State private var done = false

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "알약", note: "머리 막대에 둡니다. 오늘 목표를 채우면 불꽃이 켜집니다. 일수가 늘면 불꽃이 톡 튀고 숫자가 넘어가며, 9 → 10 에서도 폭이 그대로입니다.") {
        HStack(spacing: TenseigoSpace.s3) {
          TStreakCounter(days: days, todayDone: done)
          TButton("오늘 달성 · +1", variant: .secondary, size: .sm) { done = true; days += 1 }
          TButton("되돌리기", variant: .ghost, size: .sm) { done = false; days = 9 }
        }
      }
      CatalogSection(title: "카드", note: "홈 · 결과 화면에 이번 주 요일 칸과 함께 둡니다. 보건실 쉬는 날은 옅은 칸에 반창고로 나타내고 범례를 붙입니다.") {
        TStreakCounter(days: 8, todayDone: true, variant: .card, week: [.done, .rest, .done, .done, .pending, .pending, .pending], today: 3)
        TStreakCounter(days: days, todayDone: done, variant: .card, week: [.done, .missed, .done, .pending, .pending, .pending, .pending], today: 3)
      }
    }
  }
}
