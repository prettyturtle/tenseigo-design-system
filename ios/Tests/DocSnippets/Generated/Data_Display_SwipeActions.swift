// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/data-display/SwipeActions.page.tsx:115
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

// site/src/pages/data-display/SwipeActions.page.tsx:164
struct DocSnippet_Data_Display_SwipeActions_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    // 고른 줄은 TListItem 이 행 전체(밀면 함께 밀림)에 고른 바탕을 깔고 「선택됨」으로 읽힌다 — 줄마다 같은 꼴
    List {
      TListItem("편의점에서 길 묻기", selected: <#current#> == "c1") { <#open("c1")#> }
        .swipeActions(edge: .trailing) {
          Button("삭제", systemImage: "trash", role: .destructive) { <#remove("c1")#> }
          Button("이름 수정", systemImage: "pencil") { <#rename("c1")#> }
        }
        .contextMenu { Button("삭제", role: .destructive) { <#remove("c1")#> }; Button("이름 수정") { <#rename("c1")#> } }
    }
    .listStyle(.plain)
  }
}
