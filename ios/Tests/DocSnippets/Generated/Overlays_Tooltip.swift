// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/overlays/Tooltip.page.tsx:36
struct DocSnippet_Overlays_Tooltip_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TIconButton("천천히 듣기", icon: .snail) { }
      .tTooltip("천천히 듣기")
  }
}

// site/src/pages/overlays/Tooltip.page.tsx:54
struct DocSnippet_Overlays_Tooltip_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TIconButton("아래에 이름표", icon: .snail) { }
      .tTooltip("아래에 이름표", placement: .bottom)
  }
}
