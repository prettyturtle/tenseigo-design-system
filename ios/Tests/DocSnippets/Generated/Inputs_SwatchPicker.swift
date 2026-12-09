// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/inputs/SwatchPicker.page.tsx:50
struct DocSnippet_Inputs_SwatchPicker_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TSwatchPicker(label: "머리색", options: <#hairColors.map { .init(value: $0.id, label: $0.name, color: $0.color) }#>, selection: <#$hair#>)
  }
}
