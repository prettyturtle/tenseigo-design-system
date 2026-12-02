// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/stamps/Stamps.page.tsx:56
struct DocSnippet_Stamps_Stamps_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TSchoolStamp(kind: .yokudekimashita, size: 96)
    TSealStamp(kind: .goukaku, size: 96, delay: 140)

    // 다시 찍기: id 를 바꾼다
    TSchoolStamp(kind: .yokudekimashita, size: 96).id(<#T##round##Int#>)
  }
}
