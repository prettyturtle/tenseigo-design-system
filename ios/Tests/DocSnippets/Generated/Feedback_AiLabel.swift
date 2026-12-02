// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/feedback/AiLabel.page.tsx:33
struct DocSnippet_Feedback_AiLabel_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    HStack(spacing: TenseigoSpace.s2) {
      Text("오늘의 문법 메모")
      TAiLabel()            // 문구는 사전의 「AI 생성」
    }
  }
}

// site/src/pages/feedback/AiLabel.page.tsx:58
struct DocSnippet_Feedback_AiLabel_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TCard {
      TAiLabel(variant: .block, help: "AI가 대화를 보고 쓴 피드백이에요. 틀린 곳이 있을 수 있어요.")
      Text("…")
    }
  }
}
