// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/navigation/SkipLink.page.tsx:27
struct DocSnippet_Navigation_SkipLink_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    // 앱은 건너뛰기 링크 대신 제목 표시로 — VoiceOver 로터가 제목으로 바로 간다
    Text("오늘의 장면")
      .tenseigoText(ts.type.title)
      .accessibilityAddTraits(.isHeader)
  }
}
