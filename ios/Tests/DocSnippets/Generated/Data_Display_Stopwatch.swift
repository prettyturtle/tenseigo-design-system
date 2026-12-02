// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/data-display/Stopwatch.page.tsx:45
struct DocSnippet_Data_Display_Stopwatch_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TStopwatch().tenseigoText(ts.type.title)
  }
}

// site/src/pages/data-display/Stopwatch.page.tsx:58
struct DocSnippet_Data_Display_Stopwatch_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TStopwatch(running: <#$speaking#>, format: .tenths, controls: false, label: "말한 시간")
  }
}
