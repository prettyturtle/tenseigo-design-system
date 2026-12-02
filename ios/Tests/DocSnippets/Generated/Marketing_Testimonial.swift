// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/marketing/Testimonial.page.tsx:32
struct DocSnippet_Marketing_Testimonial_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TTestimonial(
      quote: "출퇴근길에 한 장면씩 들었더니 …",
      name: "지은",
      meta: "직장인 · 학습 94일째",
      avatar: "지",
      stamp: .hanamaru
    )
  }
}
