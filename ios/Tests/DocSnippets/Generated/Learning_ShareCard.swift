// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/learning/ShareCard.page.tsx:52
struct DocSnippet_Learning_ShareCard_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TShareCard(
      variant: .certificate,
      recipient: "하루",
      titleJa: "表彰状",
      body: "한 학기 동안 하루도 빠지지 않고 등교했으므로 이 상장을 줍니다.",
      date: <#awardedAt.formatted(date: .long, time: .omitted)#>,
      issuer: "하루노 중학교"
    )
  }
}
