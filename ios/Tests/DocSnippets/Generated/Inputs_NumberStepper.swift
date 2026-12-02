// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/inputs/NumberStepper.page.tsx:58
struct DocSnippet_Inputs_NumberStepper_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TNumberStepper("하루 새 단어", value: <#$n#>, min: 1, max: 30, unit: "개")
  }
}

// site/src/pages/inputs/NumberStepper.page.tsx:77
struct DocSnippet_Inputs_NumberStepper_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TNumberStepper("말차 라테 수량", value: <#$qty#>, min: 1, max: 10, loading: <#saving#>, onRemove: { <#removeLine(id)#> })
  }
}
