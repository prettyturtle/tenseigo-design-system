// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/learning/FeedbackSheet.page.tsx:102
struct DocSnippet_Learning_FeedbackSheet_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    EmptyView()
    .tFeedbackSheet(
      isPresented: <#$open#>,
      result: .wrong,
      answer: "お{疲|つか}れ{様|さま}です！",
      explanation: "「ご苦労様です」는 윗사람이 아랫사람을 격려할 때 쓰는 말이라…",
      onRequestClose: { _ in <#retry()#> },
      onContinue: { <#retry()#> },
      onReplay: { <#replayLine()#> }
    )
  }
}

// site/src/pages/learning/FeedbackSheet.page.tsx:138
struct DocSnippet_Learning_FeedbackSheet_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    EmptyView()
    .tFeedbackSheet(
      isPresented: <#$open#>,
      result: .partial,
      answer: "お{疲|つか}れ{様|さま}です！",
      myAnswer: "おつかれさまです！",
      onRequestClose: { _ in <#next()#> },
      onContinue: { <#next()#> }
    )
  }
}
