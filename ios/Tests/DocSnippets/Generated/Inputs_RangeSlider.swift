// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/inputs/RangeSlider.page.tsx:33
struct DocSnippet_Inputs_RangeSlider_1: View {
  @Environment(\.tenseigo) private var ts
  @State private var minutes: ClosedRange<Double> = 10...30
  var body: some View {

    TRangeSlider("학습 시간", value: <#$minutes#>, min: 0, max: 60, step: 5, minDistance: 5, format: { "\(Int($0))분" })
  }
}
