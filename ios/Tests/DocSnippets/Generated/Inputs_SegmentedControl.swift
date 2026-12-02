// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/inputs/SegmentedControl.page.tsx:97
struct DocSnippet_Inputs_SegmentedControl_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TSegmentedControl(
      "글자 표시",
      options: [TSegmentOption(value: "hira", label: "히라가나"), TSegmentOption(value: "kata", label: "가타카나"), TSegmentOption(value: "kanji", label: "한자+후리가나")],
      value: <#$script#>,
      size: .lg
    )
  }
}

// site/src/pages/inputs/SegmentedControl.page.tsx:118
struct DocSnippet_Inputs_SegmentedControl_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TSegmentedControl("결제 주기", options: [TSegmentOption(value: "m", label: "월간"), TSegmentOption(value: "y", label: "연간 · 36% 할인")])
  }
}

// site/src/pages/inputs/SegmentedControl.page.tsx:162
struct DocSnippet_Inputs_SegmentedControl_3: View {
  @Environment(\.tenseigo) private var ts
  let scores = (0...10).map(String.init)
  var body: some View {
    ViewThatFits(in: .horizontal) {
      TSegmentedControl(<#question#>, options: scores.map { TSegmentOption(value: $0, label: $0) }, value: <#$score#>, block: true)
      TRadioGroup(<#question#>, variant: .card, options: scores.map { TRadioOption(value: $0, label: $0) }, value: <#$score#>)
    }
  }
}

// site/src/pages/inputs/SegmentedControl.page.tsx:188
struct DocSnippet_Inputs_SegmentedControl_4: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TSegmentedControl("상담 만족도", options: [TSegmentOption(value: "1", label: "매우 불만", icon: .angry), <#…#>], value: <#$csat#>, size: .lg, block: true)
  }
}
