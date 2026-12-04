// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/learning/MicButton.page.tsx:81
struct DocSnippet_Learning_MicButton_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TMicButton(listening: <#$listening#>, level: <#level#>, size: .md) // level: 마이크 입력 세기 0–1
  }
}
