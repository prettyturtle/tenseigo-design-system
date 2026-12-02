// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/learning/CharacterCard.page.tsx:102
struct DocSnippet_Learning_CharacterCard_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TCharacterCard(
      name: "다이치", nameJa: "大地", role: "배구부 2학년",
      image: URL(string: "/characters/daichi.png"),
      unlocked: <#unlocked#>,
      hint: "부활동 견학에서 만나요",
      bond: 1,
    ) { <#openProfile()#> }
  }
}

// site/src/pages/learning/CharacterCard.page.tsx:131
struct DocSnippet_Learning_CharacterCard_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    HStack {
      ForEach(<#T##cast##[DocItem]#>) { c in
        TCharacterCard(name: c.name, image: c.image, unlocked: true, selected: c.id == <#sel#>) { _ = c.id }
      }
    }
  }
}

// site/src/pages/learning/CharacterCard.page.tsx:149
struct DocSnippet_Learning_CharacterCard_3: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TCharacterCard(name: "사쿠라", image: <#sakuraURL#>, unlocked: true, silhouette: true) { <#open()#> }
  }
}
