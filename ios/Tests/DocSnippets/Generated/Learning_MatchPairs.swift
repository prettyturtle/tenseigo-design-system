// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/learning/MatchPairs.page.tsx:73
struct DocSnippet_Learning_MatchPairs_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TMatchPairs(
      pairs: [TMatchPair(id: "neko", word: "{猫|ねこ}", pron: "네코", meaning: "고양이"), <#…#>],
      seed: <#round#>,
      onComplete: { stats in <#save(stats.attempts, stats.mistakes)#> }
    )
  }
}

// site/src/pages/learning/MatchPairs.page.tsx:92
struct DocSnippet_Learning_MatchPairs_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TMatchPairs(pairs: <#pairs#>, matched: .constant(["inu", "hana"]))
  }
}

// site/src/pages/learning/MatchPairs.page.tsx:107
struct DocSnippet_Learning_MatchPairs_3: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TMatchPairs(pairs: [TMatchPair(id: "konnichiwa", word: "こんにちは", pron: "곤니치와", meaning: "안녕하세요"), <#…#>])
      .frame(maxWidth: 300)
  }
}
