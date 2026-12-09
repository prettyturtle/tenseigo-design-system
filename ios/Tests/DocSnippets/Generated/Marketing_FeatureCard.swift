// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/marketing/FeatureCard.page.tsx:91
struct DocSnippet_Marketing_FeatureCard_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TFeatureCard(
      icon: TIcon.stamp,
      title: "일본 학교식으로 채점해요",
      description: "맞으면 빨간 ○, 틀리면 조용한 ✓ …",
      art: {
        HStack {
          TStamp(stamp: .maru, size: 44)
          TStamp(stamp: .check, size: 44)
          TStamp(stamp: .hanamaru, size: 44)
        }
      },
      index: 1
    )
  }
}
