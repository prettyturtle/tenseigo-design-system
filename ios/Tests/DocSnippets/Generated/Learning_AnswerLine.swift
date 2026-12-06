// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/learning/AnswerLine.page.tsx:69
struct DocSnippet_Learning_AnswerLine_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TAnswerLine(tiles: <#tiles#>, value: <#$value#>, result: .correct, disabled: true)
    TAnswerLine(tiles: <#tiles#>, value: <#$value#>, result: .partial, disabled: true)
    TAnswerLine(tiles: <#tiles#>, value: <#$value#>, result: .wrong)
  }
}

// site/src/pages/learning/AnswerLine.page.tsx:114
struct DocSnippet_Learning_AnswerLine_2: View {
  @Environment(\.tenseigo) private var ts
  let tiles = ["breakfast", "I", "school", "with", "eat", "before", "my", "going", "family", "to"]
  var body: some View {
    EmptyView()
      .map { TAnswerTile(id: $0, text: $0) }

    TAnswerLine(tiles: tiles, value: <#$value#>)
    TAnswerLine(tiles: tiles, value: <#$value#>, size: .sm)
  }
}

// site/src/pages/learning/AnswerLine.page.tsx:145
struct DocSnippet_Learning_AnswerLine_3: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TAnswerLine(
      tiles: [
        TAnswerTile(id: "gakkou", text: "{学校|がっこう}に"),
        TAnswerTile(id: "itsumo", text: "いつも"),
        // …
      ],
      value: <#$value#>,
      size: .sm
    )
  }
}
