// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/data-display/JsonViewer.page.tsx:40
struct DocSnippet_Data_Display_JsonViewer_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TJsonViewer("장면 원본", value: <#scene#>, expandDepth: 2)
  }
}

// site/src/pages/data-display/JsonViewer.page.tsx:52
struct DocSnippet_Data_Display_JsonViewer_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TJsonViewer("어휘 목록", value: ["words": <#words#>], expandDepth: 2, pageSize: 50)
  }
}

// site/src/pages/data-display/JsonViewer.page.tsx:65
struct DocSnippet_Data_Display_JsonViewer_3: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TJsonViewer("응답", value: <#response#>, expandDepth: 0, copyable: false)
  }
}
