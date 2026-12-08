// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/learning/MatchPairs.page.tsx:101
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

// site/src/pages/learning/MatchPairs.page.tsx:120
struct DocSnippet_Learning_MatchPairs_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TMatchPairs(pairs: <#pairs#>, matched: .constant(["inu", "hana"]))
  }
}

// site/src/pages/learning/MatchPairs.page.tsx:135
struct DocSnippet_Learning_MatchPairs_3: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TMatchPairs(pairs: [TMatchPair(id: "konnichiwa", word: "こんにちは", pron: "곤니치와", meaning: "안녕하세요"), <#…#>])
      .frame(maxWidth: 300)
  }
}

// site/src/pages/learning/MatchPairs.page.tsx:168
struct DocSnippet_Learning_MatchPairs_4: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TMatchPairs(pairs: [
      TMatchPair(id: "hajimemashite", word: "はじめまして", pron: "하지메마시테", meaning: "처음 뵙겠습니다"),
      TMatchPair(id: "issho", word: "{一緒|いっしょ}に{行|い}きましょう", pron: "잇쇼니이키마쇼", meaning: "같이 가요"),
      TMatchPair(id: "isshoukenmei", word: "{一生懸命|いっしょうけんめい}に{頑張|がんば}ります", meaning: "열심히 하겠습니다"),
      TMatchPair(id: "pen", word: "This is a pen.", meaning: "이것은 펜입니다"),
      <#…#>
    ])
  }
}

// site/src/pages/learning/MatchPairs.page.tsx:212
struct DocSnippet_Learning_MatchPairs_5: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TMatchPairs(
      pairs: [
        TMatchPair(id: "pronunciation", word: "pronunciation", pron: "프러넌시에이션", meaning: "발음"),
        TMatchPair(id: "consonant", word: "consonant", meaning: "자음"),
        <#…#>
      ],
      wordLang: "en"
    )
  }
}
