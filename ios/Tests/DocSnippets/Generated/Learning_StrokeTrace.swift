// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/learning/StrokeTrace.page.tsx:68
struct DocSnippet_Learning_StrokeTrace_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TStrokeTrace(
      char: "く",
      strokes: ["M72 16C58 30 44 44 34 55C44 66 58 80 72 94"],
      onStroke: { i, score in <#log(i, score.reason)#> },
      onComplete: { result in <#next(result.mistakes)#> }
    )
  }
}
