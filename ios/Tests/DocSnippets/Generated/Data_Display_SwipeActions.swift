// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/data-display/SwipeActions.page.tsx:81
struct DocSnippet_Data_Display_SwipeActions_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    List(<#T##words##[DocItem]#>) { w in
      <#T##WordRow(word: w)##EmptyView#>
        .swipeActions(edge: .trailing, allowsFullSwipe: true) {
          Button("삭제", systemImage: "trash", role: .destructive) { <#remove(w)#> }
          Button("보관", systemImage: "archivebox") { <#archive(w)#> }
        }
        .swipeActions(edge: .leading) { Button("고정", systemImage: "pin") { <#pin(w)#> }.tint(ts.colors.accentStrong) }
        .contextMenu { Button("삭제", role: .destructive) { <#remove(w)#> }; Button("보관") { <#archive(w)#> }; Button("고정") { <#pin(w)#> } }
    }
  }
}
