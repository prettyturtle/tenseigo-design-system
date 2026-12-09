// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/feedback/Spinner.page.tsx:25
struct DocSnippet_Feedback_Spinner_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TSpinner()
    HStack(spacing: TenseigoSpace.s2) {
      TSpinner(size: .sm, tone: .muted, decorative: true)
      Text("음성을 만드는 중…")
    }
  }
}
