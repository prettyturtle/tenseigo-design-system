// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/learning/WordEntry.page.tsx:80
struct DocSnippet_Learning_WordEntry_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TWordEntry(word: "{一緒|いっしょ}", meaning: "함께", pron: "[잇쇼]",
      playing: Binding(get: { <#speech.state(of: id)#> }, set: { (<#speech.play(id, "いっしょ", $0)#>, $0).0 }),
      badge: { TBadge("새 어휘", tone: .accent) },
      footer: { Text("친구에게 같이 가자고 할 때 써요.") })
  }
}

// site/src/pages/learning/WordEntry.page.tsx:100
struct DocSnippet_Learning_WordEntry_3: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    HStack(spacing: 0) {
      TWordPopover(<#today#>); Text("から"); TWordPopover(<#together#>); Text("に"); TWordPopover(<#go#>); Text("こう。")
    }
  }
}
