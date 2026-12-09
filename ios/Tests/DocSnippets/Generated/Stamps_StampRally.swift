// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/stamps/StampRally.page.tsx:82
struct DocSnippet_Stamps_StampRally_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TStampRally(
      title: "一年スタンプラリー",
      description: "다 모으면 하나마루",
      slots: [TStampRallySlot(stamp: .sakura, label: "봄 · お花見", collected: true), <#…#>],
      latest: <#justCollected#>
    )
  }
}

// site/src/pages/stamps/StampRally.page.tsx:103
struct DocSnippet_Stamps_StampRally_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TStamp(stamp: .fuji)
    TStamp(stamp: .torii)
  }
}
