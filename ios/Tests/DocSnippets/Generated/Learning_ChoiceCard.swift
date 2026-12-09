// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/learning/ChoiceCard.page.tsx:124
struct DocSnippet_Learning_ChoiceCard_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TChoiceCard(index: 1, meaning: "수고하셨습니다", state: .selected)
    TChoiceCard(index: 2, meaning: "잘 먹겠습니다")
  }
}
