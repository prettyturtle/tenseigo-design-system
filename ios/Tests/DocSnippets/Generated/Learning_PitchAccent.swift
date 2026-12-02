// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/learning/PitchAccent.page.tsx:34
struct DocSnippet_Learning_PitchAccent_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TPitchAccent(kana: "はし", accent: 1) // 가나는 jp 글꼴 · ts.type.jaLine(style: 로 바꾼다)
  }
}

// site/src/pages/learning/PitchAccent.page.tsx:49
struct DocSnippet_Learning_PitchAccent_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TPitchAccent(kana: "きょうしつ", levels: [.low, .high, .high, .low])
  }
}
