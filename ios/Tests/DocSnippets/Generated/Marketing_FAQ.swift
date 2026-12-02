// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/marketing/FAQ.page.tsx:36
struct DocSnippet_Marketing_FAQ_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TFAQ(
      items: [TFAQItem(id: "kana", question: "히라가나를 몰라도 시작할 수 있나요?", answer: "…"), <#…#>],
      defaultValue: ["kana"],
      footer: { HStack(spacing: 0) { Text("더 궁금한 점은 "); TLink("문의하기", href: "#") } }
    )
  }
}
