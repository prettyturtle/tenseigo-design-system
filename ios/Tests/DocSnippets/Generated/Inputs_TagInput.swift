// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/inputs/TagInput.page.tsx:35
struct DocSnippet_Inputs_TagInput_1: View {
  @Environment(\.tenseigo) private var ts
  @State private var tags = ["배구부", "봄"]
  var body: some View {

    TTagInput("장면 태그", tags: <#$tags#>)
  }
}

// site/src/pages/inputs/TagInput.page.tsx:50
struct DocSnippet_Inputs_TagInput_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TTagInput("계절 이벤트", tags: <#$events#>, suggestions: ["봄", "여름", "가을", "겨울"], max: 4)
  }
}
