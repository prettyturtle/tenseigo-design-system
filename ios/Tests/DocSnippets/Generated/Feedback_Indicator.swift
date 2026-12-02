// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/feedback/Indicator.page.tsx:50
struct DocSnippet_Feedback_Indicator_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TIconButton("알림, 읽지 않음 \(<#T##n##String#>)개", icon: TIcon.bell) { }
      .tIndicator(count: <#n#>, tone: .danger, shape: .square, label: "읽지 않은 알림 \(<#T##n##String#>)개")
  }
}
