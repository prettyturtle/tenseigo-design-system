// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/inputs/TreeSelect.page.tsx:63
struct DocSnippet_Inputs_TreeSelect_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TTreeSelect("장면", nodes: <#course#>, value: <#$scene#>, searchable: true, placeholder: "장면을 선택해 주세요")
  }
}

// site/src/pages/inputs/TreeSelect.page.tsx:74
struct DocSnippet_Inputs_TreeSelect_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TTreeSelect("복습할 장면", nodes: <#course#>, multiple: true, value: <#$ids#>, searchable: true)   // 잎 id
  }
}
