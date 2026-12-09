// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/feedback/Gauge.page.tsx:42
struct DocSnippet_Feedback_Gauge_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TGauge(value: <#score#>, in: 0...100, label: "말하기 점수", valueText: "\(<#T##score##String#>)점", thresholds: [80],
           tone: <#score#> >= 80 ? .success : .accent)
  }
}
