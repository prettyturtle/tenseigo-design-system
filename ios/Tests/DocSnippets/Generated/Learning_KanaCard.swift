// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/learning/KanaCard.page.tsx:52
struct DocSnippet_Learning_KanaCard_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TKanaCard(kana: "か", index: 1, state: <#state#>) { <#pick()#> }
  }
}
