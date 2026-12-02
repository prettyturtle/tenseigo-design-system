// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/feedback/Skeleton.page.tsx:76
struct DocSnippet_Feedback_Skeleton_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    // 불러오는 동안 감싸는 영역이 "불러오는 중" 을 알린다
    VStack {
      HStack {
        TSkeleton(shape: .circle, width: 40)
        VStack(alignment: .leading) {
          TSkeleton(type: .label)
          TSkeleton(type: .caption)
            .containerRelativeFrame(.horizontal, count: 5, span: 3, spacing: 0)
        }
      }
    }
    .accessibilityElement(children: .ignore)
    .accessibilityLabel("불러오는 중")
  }
}
