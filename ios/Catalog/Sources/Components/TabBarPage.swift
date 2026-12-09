import SwiftUI
import TenseigoUI

/// 아래 탭 막대 — 고름 · 알약 미끄러짐 · 아이콘 톡, 다시 누름, 점 · 숫자 배지
struct TabBarPage: View {
  var body: some View {
    TabBarDemo().tToaster()
  }
}

private struct TabBarDemo: View {
  @Environment(\.tenseigo) private var ts
  @Environment(\.toast) private var toast
  @State private var tab = "home"
  @State private var unread = 3

  private var items: [TTabBarItem] {
    [
      TTabBarItem(id: "home", label: "홈", icon: .home),
      TTabBarItem(id: "lesson", label: "수업", icon: .bookOpen),
      TTabBarItem(id: "diary", label: "일기", icon: .notebookPen, badge: true),
      TTabBarItem(id: "me", label: "나", icon: .user, badge: .count(unread)),
    ]
  }

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "탭 막대", note: "고른 탭의 아이콘 뒤 알약이 미끄러지고 아이콘이 톡 튑니다. 동작 줄이기면 알약은 제자리에서 투명도로 바뀝니다. 탭을 바꾸거나 다시 누르면 선택 진동이 울립니다.") {
        TTabBar(items: items, value: $tab, safeArea: false, onReselect: { toast.show("맨 위로", id: "reselect") })
        Text("지금 탭: \(tab)").tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted)
      }
      CatalogSection(title: "배지", note: "새 소식은 점, 개수는 숫자 배지입니다(99 넘으면 99+). 탭 이름 뒤에 「새 소식 N개」를 함께 읽어 줍니다.") {
        StepperRow(value: $unread)
      }
      CatalogSection(title: "화면 아래에 붙이기", note: "앱에서는 TAppScreen 의 bottom 이나 .safeAreaInset(edge: .bottom) 에 둡니다. 바탕을 홈 표시줄까지 칠합니다. 큰 글자에서 라벨은 한 줄 줄임표이고 막대는 함께 높아집니다.") {
        // 아주 큰 글자를 하한으로만 — 한 크기로 묶으면 기기 글자를 더 키워도 따라 커지지 않는다
        TTabBar(items: items, defaultValue: "lesson", safeArea: false)
          .dynamicTypeSize(.accessibility1...)
      }
    }
  }
}

/// 배지 수 바꾸기 — 0 이면 배지가 사라진다
private struct StepperRow: View {
  @Binding var value: Int
  var body: some View {
    HStack(spacing: TenseigoSpace.s2) {
      TButton("하나 줄이기", variant: .secondary, size: .sm) { value = max(0, value - 1) }
      TButton("하나 늘리기", variant: .secondary, size: .sm) { value += 1 }
      TButton("120개로", variant: .ghost, size: .sm) { value = 120 }
    }
  }
}
