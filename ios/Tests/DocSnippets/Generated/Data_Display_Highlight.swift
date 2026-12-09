// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/data-display/Highlight.page.tsx:44
struct DocSnippet_Data_Display_Highlight_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    THighlight("今日は学校に行きます。", query: <#T##q##String#>)
  }
}

// site/src/pages/data-display/Highlight.page.tsx:56
struct DocSnippet_Data_Display_Highlight_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    THighlight("🍣を食べに行きます。", query: ["食べ", "行き"], tone: .correct)
    THighlight("🍣を食べに行きます。", ranges: [0..<1])
  }
}
