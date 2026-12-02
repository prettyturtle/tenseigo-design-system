// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/data-display/LoadMore.page.tsx:70
struct DocSnippet_Data_Display_LoadMore_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    LazyVStack {
      ForEach(<#T##items##[DocItem]#>) { _ in <#T##…##EmptyView#> }
      TLoadMore(status: <#status#>, count: <#items.count#>) { await <#fetchNext()#> }
    }
  }
}

// site/src/pages/data-display/LoadMore.page.tsx:87
struct DocSnippet_Data_Display_LoadMore_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TLoadMore(mode: .manual, status: <#status#>, count: <#items.count#>) { await <#fetchNext()#> }
  }
}
