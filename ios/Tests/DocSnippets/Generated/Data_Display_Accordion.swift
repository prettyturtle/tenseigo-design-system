// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/data-display/Accordion.page.tsx:52
struct DocSnippet_Data_Display_Accordion_1: View {
  @Environment(\.tenseigo) private var ts
  @State private var open = ["kana"]
  var body: some View {

    TAccordion(items: <#faq#>, value: <#$open#>)
  }
}

// site/src/pages/data-display/Accordion.page.tsx:79
struct DocSnippet_Data_Display_Accordion_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TCard(padding: .none) {
      TAccordion(items: <#stages#>, value: <#$open#>, variant: .flush)
    }
  }
}

// site/src/pages/data-display/Accordion.page.tsx:117
struct DocSnippet_Data_Display_Accordion_3: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TButton(<#open#> ? "접기" : "보기", variant: .ghost, size: .sm) { withAnimation(ts.springs.gentle) { <#open.toggle()#> } }
    if <#open#> { Text("…").transition(.opacity) }   // 높이는 부모 VStack 이 자란다
  }
}
