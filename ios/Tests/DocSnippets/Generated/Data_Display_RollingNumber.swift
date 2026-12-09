// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/data-display/RollingNumber.page.tsx:77
struct DocSnippet_Data_Display_RollingNumber_2: View {
  @Environment(\.tenseigo) private var ts
  @State var shown = 0
  var body: some View {
    Text(shown, format: .number).monospacedDigit().contentTransition(.numericText(value: Double(shown)))
      .onAppear { withAnimation(ts.reduceMotion ? nil : TenseigoEase.standard(TenseigoDuration.deliberate)) { shown = <#earned#> } }
  }
}
