// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/learning/DailySchedule.page.tsx:58
struct DocSnippet_Learning_DailySchedule_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TDailySchedule(
      slots: [
        .init(id: "morning", done: true),
        .init(id: "class", done: false, hint: "새 장면 1/2"),
        .init(id: "after", done: false),
      ],
      latest: "morning"
    ) { id in <#goTo(id)#> }
  }
}
