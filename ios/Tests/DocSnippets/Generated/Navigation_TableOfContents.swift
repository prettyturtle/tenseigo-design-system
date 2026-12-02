// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/navigation/TableOfContents.page.tsx:62
struct DocSnippet_Navigation_TableOfContents_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    ScrollViewReader { proxy in
      HStack(alignment: .top) {
        ScrollView { <#T##article##EmptyView#> }            // 제목마다 .id("greet")
        TTableOfContents(items: <#items#>, current: <#current#>) { id in
          withAnimation(<#reduceMotion#> ? nil : ts.springs.gentle) { proxy.scrollTo(id, anchor: .top) }
        }
      }
    }
  }
}
