// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/inputs/Cascader.page.tsx:73
struct DocSnippet_Inputs_Cascader_1: View {
  @Environment(\.tenseigo) private var ts
  @State private var path: [String] = []
  var body: some View {

    TCascader("장면", options: <#curriculum#>, levels: ["급", "단원", "장면"], path: <#$path#>)
  }
}

// site/src/pages/inputs/Cascader.page.tsx:94
struct DocSnippet_Inputs_Cascader_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TCascader("장면", options: <#curriculum#>, levels: <#levels#>, path: <#$path#>, searchable: true)
  }
}

// site/src/pages/inputs/Cascader.page.tsx:107
struct DocSnippet_Inputs_Cascader_3: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TCascader("범위", options: <#curriculum#>, levels: <#levels#>, path: <#$path#>, changeOnSelect: true)
  }
}
