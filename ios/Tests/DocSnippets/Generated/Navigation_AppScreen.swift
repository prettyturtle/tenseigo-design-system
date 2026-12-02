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
  @Environment(\.horizontalSizeClass) private var size
  var body: some View {

    TAppScreen(top: { TTopBar(title: "오늘 배운 말") }) {
      if size == .regular {
        HStack(alignment: .top, spacing: TenseigoSpace.s8) { <#T##Lines()##EmptyView#>; <#T##WeekCard().frame(maxWidth: TenseigoComponent.Popover.maxWidth)##EmptyView#> }
      } else {
        VStack(spacing: TenseigoSpace.s6) { <#T##Lines()##EmptyView#>; <#T##WeekCard()##EmptyView#> }
      }
    }
  }
}
