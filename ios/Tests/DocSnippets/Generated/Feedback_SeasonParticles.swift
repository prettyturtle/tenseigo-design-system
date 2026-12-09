// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/feedback/SeasonParticles.page.tsx:69
struct DocSnippet_Feedback_SeasonParticles_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    ZStack {
      <#T##Hero(…)##EmptyView#>
      TSeasonParticles(density: .normal).allowsHitTesting(false)
    }
  }
}
