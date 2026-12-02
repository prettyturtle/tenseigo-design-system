// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/inputs/MentionInput.page.tsx:56
struct DocSnippet_Inputs_MentionInput_1: View {
  @Environment(\.tenseigo) private var ts
  let notify = TMention.ids(in: <#markup#>)
  var body: some View {
    TMentionInput("댓글", options: <#people#>, value: <#$markup#>)   // 같은 토큰 「@[이름](id)」
  }
}
