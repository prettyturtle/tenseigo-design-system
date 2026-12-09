// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/feedback/Result.page.tsx:36
struct DocSnippet_Feedback_Result_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TResult(
      variant: .success,
      art: { TStamp(stamp: .hanamaru, size: 96) },
      title: "오늘 장면을 모두 풀었어요",
      description: "내일 아침 조회에서 오늘 배운 말을 다시 만나요.",
      primary: .init("통지표 보기") { <#openReport()#> },
      secondary: .init("시간표로 돌아가기") { <#goTimeline()#> }
    )
  }
}
