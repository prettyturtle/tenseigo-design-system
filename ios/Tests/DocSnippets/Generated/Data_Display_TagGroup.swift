// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/data-display/TagGroup.page.tsx:41
struct DocSnippet_Data_Display_TagGroup_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TTagGroup(tags: [TTagItem("계절 이벤트", tone: .accent, icon: TIcon.sparkles), "문형", "경어", "배구부"])
  }
}

// site/src/pages/data-display/TagGroup.page.tsx:52
struct DocSnippet_Data_Display_TagGroup_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TTagGroup(tags: <#T##tags##[String]#>, lines: 2, size: .sm, variant: .outline)
  }
}
