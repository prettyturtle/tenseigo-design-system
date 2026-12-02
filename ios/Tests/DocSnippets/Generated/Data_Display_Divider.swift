// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/data-display/Divider.page.tsx:37
struct DocSnippet_Data_Display_Divider_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TButton("이메일로 계속", block: true) { }
    TDivider(label: "또는")
    TButton("Apple 로 계속", variant: .secondary, block: true) { }
  }
}
