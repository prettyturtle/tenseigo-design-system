// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/feedback/Progress.page.tsx:55
struct DocSnippet_Feedback_Progress_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TProgress(label: "수업 진행", value: 3, max: 8, showLabel: true)
    TProgress(variant: .ring, label: "수업 진행", value: 3, max: 8)
    TProgress(variant: .ring, size: .lg, label: "오늘 목표", value: 3, max: 8) { Text("3 / 8") }
  }
}

// site/src/pages/feedback/Progress.page.tsx:71
struct DocSnippet_Feedback_Progress_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TProgress(label: "이번 주 수업", value: 4, max: 7, thresholds: [5], valueText: "4 / 7, 목표 5", showLabel: true)
    TProgress(variant: .ring, size: .lg, label: "오늘 목표", value: 3, max: 8, thresholds: [6], valueText: "3 / 8, 목표 6")
  }
}
