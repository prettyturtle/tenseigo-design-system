import SwiftUI
import TenseigoUI

/// Flashcard — 뒤집기 · 밀어서 답하기
struct FlashcardPage: View {
  @State private var flipped = false
  @State private var at = 0
  @State private var last: TFlashcardAnswer?
  @State private var speech = CatalogSpeech()
  @Environment(\.tenseigo) private var ts
  private let cards = [
    ("{先輩|せんぱい}", "[센파이]", "선배", "{先輩|せんぱい}、お{疲|つか}れ{様|さま}です！", "선배, 수고하셨습니다!"),
    ("{一緒|いっしょ}", "[잇쇼]", "함께", "{一緒|いっしょ}に{帰|かえ}ろう。", "같이 돌아가자."),
  ]

  var body: some View {
    let c = cards[at % cards.count]
    CatalogScroll {
      CatalogSection(title: "단어 카드", note: "누르면 뒤집혀 뜻과 예문이 나옵니다. 오른쪽으로 밀면 「알아요」, 왼쪽으로 밀면 「다시 볼래요」 이고, 아래 버튼도 같은 일을 합니다. 카드 아래 방향 안내(swipeHint)는 장식이라 읽지 않습니다.") {
        TFlashcard(word: c.0, pron: c.1, meaning: c.2, example: c.3, exampleMeaning: c.4, flipped: $flipped, onAnswer: { a in
          last = a
          speech.stop()
          flipped = false
          at += 1
        }, swipeHint: true, audio: { TAudioButton(playing: speech.binding(c.0), size: .sm, slow: false, wave: false, label: "낱말 듣기") })
        if let last { Text(last == .known ? "알아요" : "다시 볼래요").tenseigoText(ts.type.caption) }
      }
    }
    .onDisappear { speech.stop() }
  }
}
