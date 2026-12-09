// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/inputs/Switch.page.tsx:36
struct DocSnippet_Inputs_Switch_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TSwitch("후리가나 표시", checked: <#$furi#>, block: true)
    TSwitch("대사 자동 재생", block: true)
    TSwitch("AI 자유 대화 (Plus AI)", block: true, disabled: true)
  }
}
