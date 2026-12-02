// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/data-display/Tag.page.tsx:68
struct DocSnippet_Data_Display_Tag_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TTag("계절 이벤트", tone: .accent, icon: TIcon.sparkles)
    TTag("문형")
    TTag("배포됨", tone: .success)
    TTag("가을", variant: .outline, icon: TIcon.leaf)
  }
}

// site/src/pages/data-display/Tag.page.tsx:92
struct DocSnippet_Data_Display_Tag_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    ForEach(<#T##tags##[String]#>, id: \.self) { t in
      TTag(t, onRemove: { <#remove(t)#> })
    }
  }
}
