// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/data-display/Tree.page.tsx:84
struct DocSnippet_Data_Display_Tree_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TTree("교육 과정", nodes: <#curriculum#>, expanded: <#$expanded#>, selection: <#$selected#>)
  }
}

// site/src/pages/data-display/Tree.page.tsx:95
struct DocSnippet_Data_Display_Tree_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TTree("배포할 장면", nodes: <#curriculum#>, expanded: <#$expanded#>, checked: <#$checked#>)
  }
}
