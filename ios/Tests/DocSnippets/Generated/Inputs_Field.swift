// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/inputs/Field.page.tsx:106
struct DocSnippet_Inputs_Field_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TFieldFrame(
      "관심 주제",
      status: <#picked.isEmpty#> ? .error : .default,
      help: <#picked.isEmpty#> ? "하나 이상 선택해 주세요" : "고른 주제의 장면이 먼저 나와요",
      aside: "\(<#T##picked.count##String#>)/4"
    ) {
      TFlowLayout { ForEach(<#T##topics##[String]#>, id: \.self) { TChip($0, selected: <#…#>) } }
    }
  }
}
