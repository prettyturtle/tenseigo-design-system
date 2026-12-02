// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/data-display/Countdown.page.tsx:43
struct DocSnippet_Data_Display_Countdown_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TCountdown(target: <#startedAt.addingTimeInterval(30)#>, label: "남은 시간") { <#showToast("시간이 끝났어요")#> }
  }
}

// site/src/pages/data-display/Countdown.page.tsx:54
struct DocSnippet_Data_Display_Countdown_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TCountdown(target: <#eventEnd#>, format: .long)
  }
}
