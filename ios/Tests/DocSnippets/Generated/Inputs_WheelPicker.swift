// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/inputs/WheelPicker.page.tsx:97
struct DocSnippet_Inputs_WheelPicker_1: View {
  @Environment(\.tenseigo) private var ts
  @State private var goal = "15"
  var body: some View {

    TWheelPicker("하루 학습 목표", columns: [.init(id: "min", label: "학습 시간", options: <#minutes#>)], value: [<#$goal#>])
  }
}

// site/src/pages/inputs/WheelPicker.page.tsx:112
struct DocSnippet_Inputs_WheelPicker_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TWheelPicker("복습 일정", columns: [.init(id: "day", label: "요일", options: <#days#>), .init(id: "count", label: "단어 수", options: <#counts#>)], value: [<#$day#>, <#$count#>])
  }
}
