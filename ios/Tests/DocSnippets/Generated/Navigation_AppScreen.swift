// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/navigation/AppScreen.page.tsx:54
struct DocSnippet_Navigation_AppScreen_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    NavigationStack {
      ScrollView { <#T##Lines()##EmptyView#> }
        .navigationTitle("오늘 배운 말")
        .navigationBarTitleDisplayMode(.large)
        .safeAreaInset(edge: .bottom) {
          TBottomCTA(primary: .init("복습 시작", action: <#start#>))
        }
    }
  }
}

// site/src/pages/navigation/AppScreen.page.tsx:140
struct DocSnippet_Navigation_AppScreen_3: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    // 틀 폭이 breakpoint.lg 이상이면 오른쪽 칸, 좁으면 본문 아래 — 창 크기를 바꿔도 패널 상태가 그대로 남는다
    TAppScreen(top: { TTopBar(title: "오늘 배운 말") }, aside: { <#T##WeekCard()##EmptyView#> }) {
      <#T##Lines()##EmptyView#>
    }
  }
}
