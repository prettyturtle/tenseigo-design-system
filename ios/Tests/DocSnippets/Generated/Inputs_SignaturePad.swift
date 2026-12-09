// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/inputs/SignaturePad.page.tsx:88
struct DocSnippet_Inputs_SignaturePad_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TSignaturePad("서명", value: <#$sign#>) { png in _ = png }   // sign: TSignaturePad.Value — 모드 · 획 · 친 이름
  }
}
