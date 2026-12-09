// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/feedback/EmptyState.page.tsx:31
struct DocSnippet_Feedback_EmptyState_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TEmptyState(
      icon: TIcon.bookOpen,
      title: "아직 모은 단어가 없어요",
      description: "대사에서 모르는 단어를 누르면 여기에 모여요.",
      action: { TButton("오늘 장면 보러 가기") { } }
    )
  }
}

// site/src/pages/feedback/EmptyState.page.tsx:71
struct DocSnippet_Feedback_EmptyState_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TEmptyState(icon: TIcon.circleCheck, title: "오늘 복습을 모두 끝냈어요", tone: .success, headingLevel: 2)
    TEmptyState(icon: TIcon.lock, title: "이 노트는 볼 수 없어요", size: .sm, tone: .neutral)
  }
}
