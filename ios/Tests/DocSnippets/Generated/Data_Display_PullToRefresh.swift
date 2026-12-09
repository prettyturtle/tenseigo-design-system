// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/data-display/PullToRefresh.page.tsx:53
struct DocSnippet_Data_Display_PullToRefresh_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    List { <#T##…##EmptyView#> }
      .refreshable { await <#refetch()#> }
      .toolbar { TIconButton("새로고침", icon: .rotateCw) { Task { await <#refetch()#> } } }
  }
}

// site/src/pages/data-display/PullToRefresh.page.tsx:68
struct DocSnippet_Data_Display_PullToRefresh_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    List { <#T##…##EmptyView#> }
      .refreshable { await <#refetch()#> }
      .toolbar { TButton("새로고침", variant: .ghost, size: .sm, leadingIcon: TIcon.rotateCw) { Task { await <#refetch()#> } } }
  }
}
