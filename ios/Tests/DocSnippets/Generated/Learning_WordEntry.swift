// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/learning/WordEntry.page.tsx:116
struct DocSnippet_Learning_WordEntry_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TWordEntry(word: "{一緒|いっしょ}", meaning: "함께", pron: "[잇쇼]",
      playing: Binding(get: { <#speech.state(of: id)#> }, set: { (<#speech.play(id, "いっしょ", $0)#>, $0).0 }),
      badge: { TBadge("새 어휘", tone: .accent) },
      footer: { Text("친구에게 같이 가자고 할 때 써요.") })
  }
}

// site/src/pages/learning/WordEntry.page.tsx:139
struct DocSnippet_Learning_WordEntry_3: View {
  @Environment(\.tenseigo) private var ts
  func english(_ s: String) -> AttributedString { var a = AttributedString(s); a.languageIdentifier = "en"; return a }
  var body: some View {
    // 표현 · 예문의 VoiceOver 언어는 AttributedString 의 languageIdentifier 로 단다 (.environment(\.locale) 로는 바뀌지 않는다)

    TWordEntry(word: "break the ice", meaning: "어색한 분위기를 깨다", pron: "[브레이크 디 아이스]", pos: "관용구", lang: "en",
      playing: Binding(get: { <#speech.state(of: id)#> }, set: { (<#speech.play(id, "break the ice", $0, voice: "en-US")#>, $0).0 }),
      footer: { Text(english("He told a joke to break the ice.")) })
  }
}

// site/src/pages/learning/WordEntry.page.tsx:163
struct DocSnippet_Learning_WordEntry_4: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TList(header: "배운 말") {
      ForEach(<#T##words##[DocItem]#>) { TWordEntry($0, layout: .stacked) }
    }
  }
}

// site/src/pages/learning/WordEntry.page.tsx:185
struct DocSnippet_Learning_WordEntry_5: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    HStack(spacing: 0) {
      TWordPopover(<#today#>); Text("から"); TWordPopover(<#together#>); Text("に"); TWordPopover(<#go#>); Text("こう。")
    }
  }
}
