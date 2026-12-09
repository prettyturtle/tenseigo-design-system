// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/data-display/CodeBlock.page.tsx:75
struct DocSnippet_Data_Display_CodeBlock_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TCodeBlock(code: <#source#>, lang: "tsx", tokens: <#serverTokens#>)
  }
}

// site/src/pages/data-display/CodeBlock.page.tsx:90
struct DocSnippet_Data_Display_CodeBlock_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TCodeBlock(code: <#source#>, lang: "tsx", lineNumbers: true, wrapToggle: true)
  }
}

// site/src/pages/data-display/CodeBlock.page.tsx:106
struct DocSnippet_Data_Display_CodeBlock_3: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TCodeBlock(code: "pnpm --filter @tenseigo/web dev", lang: "sh")
  }
}

// site/src/pages/data-display/CodeBlock.page.tsx:127
struct DocSnippet_Data_Display_CodeBlock_4: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TCodeBlock(code: <#log#>, lineNumbers: true, follow: true, lineLevel: { line, _ in
      line.contains("ERROR") ? .error : line.contains("WARN") ? .warning : line.contains("DEBUG") ? .debug : .info
    })
    .frame(maxHeight: 240)
  }
}
