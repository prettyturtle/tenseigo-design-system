// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/learning/LevelUp.page.tsx:67
struct DocSnippet_Learning_LevelUp_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TLevelUp(
      level: 5, from: 4,
      ja: "レベルアップ！",
      subtitle: "여름 학기 장면이 열렸어요",
      action: { TButton("계속", size: .lg, block: true) { } }
    )
  }
}
