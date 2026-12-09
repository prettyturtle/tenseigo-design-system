// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/data-display/Price.page.tsx:24
struct DocSnippet_Data_Display_Price_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TPrice(amount: 9900, original: 12900)
  }
}

// site/src/pages/data-display/Price.page.tsx:36
struct DocSnippet_Data_Display_Price_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TPrice(amount: 9900, from: true)
    TPrice(amount: 12900, unit: .init(amount: 1290, per: "100g"))
  }
}
