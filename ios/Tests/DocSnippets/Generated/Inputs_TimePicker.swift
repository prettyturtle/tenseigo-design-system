// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/inputs/TimePicker.page.tsx:36
struct DocSnippet_Inputs_TimePicker_1: View {
  @Environment(\.tenseigo) private var ts
  @State private var time = "19:30"
  var body: some View {

    TTimePicker("매일 학습 알림", value: <#$time#>, minuteStep: 5)
  }
}

// site/src/pages/inputs/TimePicker.page.tsx:50
struct DocSnippet_Inputs_TimePicker_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TTimePicker("점검 시작", value: <#$time#>, hourCycle: .h24, minuteStep: 10)
  }
}
