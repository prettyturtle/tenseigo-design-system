// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/inputs/Slider.page.tsx:31
struct DocSnippet_Inputs_Slider_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TSlider("재생 속도", value: <#$speed#>, min: 0.6, max: 1.4, step: 0.1, format: { String(format: "%.1f×", $0) })
  }
}
