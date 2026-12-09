// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/learning/Flashcard.page.tsx:69
struct DocSnippet_Learning_Flashcard_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TFlashcard(
      word: "{先輩|せんぱい}", pron: "[센파이]", meaning: "선배",
      example: "{先輩|せんぱい}、お{疲|つか}れ{様|さま}です！", exampleMeaning: "선배, 수고하셨습니다!",
      flipped: <#$flipped#>,
      onAnswer: { (<#next($0)#>, $0).0 },
      audio: { TAudioButton(src: <#wordAudio#>, size: .sm, slow: false, wave: false) }
    )
  }
}

// site/src/pages/learning/Flashcard.page.tsx:92
struct DocSnippet_Learning_Flashcard_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TFlashcard(word: <#card.word#>, meaning: <#card.meaning#>, flipped: <#$flipped#>, onAnswer: { (<#next($0)#>, $0).0 }, swipeHint: true)
  }
}
