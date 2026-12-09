// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/marketing/RotatingWords.page.tsx:46
struct DocSnippet_Marketing_RotatingWords_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TRotatingWords(before: "일본어로 ", words: ["주문", "길 묻기", "자기소개", "인사"], after: " 하기")
      .tenseigoText(ts.type.display)
  }
}

// site/src/pages/marketing/RotatingWords.page.tsx:60
struct DocSnippet_Marketing_RotatingWords_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TRotatingWords(words: ["봄", "여름", "가을", "겨울"], after: "에도 매일 한 장면", interval: 1.6, rounds: 0)
  }
}

// site/src/pages/marketing/RotatingWords.page.tsx:76
struct DocSnippet_Marketing_RotatingWords_3: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TRotatingWords(before: "일본어로 ", words: ["주문", "길 묻기", "자기소개", "인사"], after: " 하기", slotWidth: .longest)
      .tenseigoText(ts.type.display)
      .frame(maxWidth: .infinity)
  }
}
