// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/inputs/ImageCropper.page.tsx:51
struct DocSnippet_Inputs_ImageCropper_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TImageCropper(image: <#picked#>, aspect: 1, shape: .round, crop: <#$crop#>) { result in
      <#upload(result.data, result.rect)#>
    }
  }
}

// site/src/pages/inputs/ImageCropper.page.tsx:71
struct DocSnippet_Inputs_ImageCropper_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TImageCropper(image: <#picked#>, aspect: 16 / 9, crop: <#$crop#>)
  }
}
