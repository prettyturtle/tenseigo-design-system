// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/learning/KanaKeypad.page.tsx:37
struct DocSnippet_Learning_KanaKeypad_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TTextField("친 글자", variant: .ja, value: <#$value#>, readOnly: true)
    TKanaKeypad(value: <#$value#>)
  }
}

// site/src/pages/learning/KanaKeypad.page.tsx:50
struct DocSnippet_Learning_KanaKeypad_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TKanaKeypad(value: <#$value#>, defaultScript: .katakana)
  }
}
