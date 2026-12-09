// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/stamps/NameSeal.page.tsx:56
struct DocSnippet_Stamps_NameSeal_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TNameSeal(name: "さくら")
    TNameSeal(name: "山田太郎", shape: .square, size: 120)

    // 다시 찍기: id 를 바꾼다
    TNameSeal(name: <#name#>).id(<#T##round##Int#>)
  }
}
