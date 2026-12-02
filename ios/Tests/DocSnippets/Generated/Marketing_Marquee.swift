// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/marketing/Marquee.page.tsx:37
struct DocSnippet_Marketing_Marquee_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TMarquee(label: "오늘 배울 인사") {
      ForEach(<#T##words##[String]#>, id: \.self) { TTag($0, tone: .accent).environment(\.locale, Locale(identifier: "ja")) }
    }
  }
}
