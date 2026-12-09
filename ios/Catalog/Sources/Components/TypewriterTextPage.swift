import SwiftUI
import TenseigoUI

/// TypewriterText — 한 글자씩 · 끝까지 · 한국어 해설
struct TypewriterTextPage: View {
  @State private var line = 0
  @State private var skip = false
  @State private var done = false
  @State private var narration = 0
  private let lines = ["{今日|きょう}から{高校生|こうこうせい}だね。", "{一緒|いっしょ}に{頑張|がんば}ろう！"]

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "대사", note: "한 글자씩 나타납니다. 후리가나 낱말은 통째로 나타납니다. 누르면 끝까지 보이고, 동작 줄이기면 바로 전부 보입니다.") {
        TTypewriterText(lines[line], finished: skip) { done = true }
          .id(line)
        TButton(done ? "다음" : "끝까지", variant: .secondary, size: .sm) {
          if done {
            line = (line + 1) % lines.count
            done = false
            skip = false
          } else {
            skip = true
          }
        }
      }
      CatalogSection(title: "한국어 해설", note: "한국어는 본문 글자로, 더 빠르게 나타납니다. 「다시 쓰기」 를 누르면 처음부터 다시 나타납니다.") {
        TTypewriterText("다음 날 아침, 교문 앞.", lang: .ko, speed: 20)
          .id(narration)
        TButton("다시 쓰기", variant: .secondary, size: .sm) { narration += 1 }
      }
    }
  }
}
