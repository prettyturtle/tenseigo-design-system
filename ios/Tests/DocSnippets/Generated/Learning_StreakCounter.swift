// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/learning/StreakCounter.page.tsx:72
struct DocSnippet_Learning_StreakCounter_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TStreakCounter(days: <#days#>, todayDone: <#done#>)
    TStreakCounter(days: <#days#>, todayDone: <#done#>, variant: .card, week: <#week#>, today: 2)
  }
}

// site/src/pages/learning/StreakCounter.page.tsx:87
struct DocSnippet_Learning_StreakCounter_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TStreakCounter(days: 8, todayDone: true, variant: .card, week: [.done, .rest, .done, .done, .pending, .pending, .pending], today: 3)
  }
}
