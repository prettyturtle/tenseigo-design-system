// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/data-display/ScrollFog.page.tsx:43
struct DocSnippet_Data_Display_ScrollFog_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TScrollFog {
      HStack(spacing: TenseigoSpace.s2) {
        ForEach(<#T##topics##[String]#>, id: \.self) { TChip($0, variant: .filter) }
      }
    }
  }
}

// site/src/pages/data-display/ScrollFog.page.tsx:71
struct DocSnippet_Data_Display_ScrollFog_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TScrollFog(fade: .lg) {
      HStack(spacing: TenseigoSpace.s2) {
        ForEach(<#T##topics##[String]#>, id: \.self) { TChip($0, variant: .filter) }
      }
    }
  }
}
