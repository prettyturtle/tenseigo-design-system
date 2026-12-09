// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/feedback/LoadingOverlay.page.tsx:91
struct DocSnippet_Feedback_LoadingOverlay_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    <#T##ProfileForm()##EmptyView#>
      .tLoadingOverlay(<#saving#>, label: "저장 중")
  }
}

// site/src/pages/feedback/LoadingOverlay.page.tsx:108
struct DocSnippet_Feedback_LoadingOverlay_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    <#T##WordList()##EmptyView#>
      .tLoadingOverlay(<#fetching#>, delay: .milliseconds(400))
  }
}

// site/src/pages/feedback/LoadingOverlay.page.tsx:123
struct DocSnippet_Feedback_LoadingOverlay_3: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    <#T##RootView()##EmptyView#>
      .tLoadingOverlay(<#uploading#>, label: "업로드 중", fullScreen: true)
  }
}
