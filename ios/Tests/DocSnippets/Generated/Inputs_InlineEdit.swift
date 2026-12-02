// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/inputs/InlineEdit.page.tsx:46
struct DocSnippet_Inputs_InlineEdit_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TInlineEdit("장면 제목", text: <#$title#>) { next in
      try await <#api.renameScene(id, next)#>
    }
  }
}

// site/src/pages/inputs/InlineEdit.page.tsx:64
struct DocSnippet_Inputs_InlineEdit_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TInlineEdit("메모", text: <#$memo#>) { _ in throw <#SaveError.offline#> }
  }
}
