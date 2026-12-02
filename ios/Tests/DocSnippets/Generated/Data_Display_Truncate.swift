// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/data-display/Truncate.page.tsx:47
struct DocSnippet_Data_Display_Truncate_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TTruncate(<#scene.summary#>, lines: 3)
  }
}
