// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/inputs/PhotoAttach.page.tsx:43
struct DocSnippet_Inputs_PhotoAttach_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TPhotoAttach("리뷰 사진", value: <#$photos#>, max: 5)   // PhotosPicker + LazyVGrid
  }
}
