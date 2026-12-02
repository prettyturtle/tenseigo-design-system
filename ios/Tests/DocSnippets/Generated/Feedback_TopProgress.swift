// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/feedback/TopProgress.page.tsx:55
struct DocSnippet_Feedback_TopProgress_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    // 앱에는 웹 같은 주소 이동이 없어 쓰지 않는다.
    // 화면 안에서 기다릴 때는 ProgressView · TSkeleton 을 쓴다
    ProgressView()
      .progressViewStyle(.linear)
      .tint(ts.colors.accentStrong)
  }
}
