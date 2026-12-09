// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/data-display/Prose.page.tsx:91
struct DocSnippet_Data_Display_Prose_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TProse(markdown: """
    # 서비스 이용약관
    이 약관은 <#…#> **유료 구독**은 <#…#>
    ## 제2조 구독과 해지
    1. <#…#>
    """)
  }
}

// site/src/pages/data-display/Prose.page.tsx:138
struct DocSnippet_Data_Display_Prose_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    // SwiftUI Text 의 기본 줄바꿈(standard 전략 — hangulWordPriority 포함)이 한국어는 어절 단위로, 일본어는 금칙 처리해 꺾는다
    TProse(markdown: <#koMarkdown#>)
    Text(<#T##jaLine##String#>).environment(\.locale, Locale(identifier: "ja"))
  }
}
