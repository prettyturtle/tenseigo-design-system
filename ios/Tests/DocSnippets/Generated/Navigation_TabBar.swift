// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/navigation/TabBar.page.tsx:122
struct DocSnippet_Navigation_TabBar_1: View {
  @Environment(\.tenseigo) private var ts
  @State private var tab = "home"
  var body: some View {

    TTabBar(
      items: [
        TTabBarItem(id: "home", label: "홈", icon: TIcon.home),
        TTabBarItem(id: "lesson", label: "수업", icon: TIcon.bookOpen),
        TTabBarItem(id: "diary", label: "일기", icon: TIcon.notebookPen, badge: true),
        TTabBarItem(id: "me", label: "나", icon: TIcon.user),
      ],
      value: <#$tab#>,
      onReselect: { <#scrollProxy.scrollTo(topID, anchor: .top)#> }
    )
  }
}

// site/src/pages/navigation/TabBar.page.tsx:168
struct DocSnippet_Navigation_TabBar_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TTabBar(
      items: [
        TTabBarItem(id: "home", label: "홈", icon: TIcon.home),
        TTabBarItem(id: "search", label: "찾기", icon: TIcon.search),
        TTabBarItem(id: "lesson", label: "수업", icon: TIcon.bookOpen, prominent: true),
        TTabBarItem(id: "diary", label: "일기", icon: TIcon.notebookPen, badge: true),
        TTabBarItem(id: "me", label: "나", icon: TIcon.user),
      ],
      value: <#$tab#>
    )
    // 원이 솟은 만큼 화면 쪽 목록 끝을 더 띄운다
  }
}

// site/src/pages/navigation/TabBar.page.tsx:209
struct DocSnippet_Navigation_TabBar_3: View {
  @Environment(\.tenseigo) private var ts
  @State private var composing = false
  var body: some View {

    TTabBar(
      items: [
        TTabBarItem(id: "home", label: "홈", icon: TIcon.home),
        TTabBarItem(id: "lesson", label: "수업", icon: TIcon.bookOpen),
        TTabBarItem(id: "write", label: "일기 쓰기", icon: TIcon.penLine, prominent: true, action: { composing = true }),
        TTabBarItem(id: "diary", label: "일기", icon: TIcon.notebookPen),
        TTabBarItem(id: "me", label: "나", icon: TIcon.user),
      ],
      value: <#$tab#>
    )
  }
}
