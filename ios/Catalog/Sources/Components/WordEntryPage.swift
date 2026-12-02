import SwiftUI
import TenseigoUI

/// WordEntry — 단어장 줄 · 낱말 팝오버
struct WordEntryPage: View {
  @State private var playing: TAudioButtonPlaying = .stopped
  private let words = [
    TWordData(word: "{先輩|せんぱい}", meaning: "선배", pos: "명사", firstScene: "입학식 날"),
    TWordData(word: "{一緒|いっしょ}", meaning: "함께", pos: "부사", firstScene: "점심시간"),
  ]
  private let today = TWordData(word: "{今日|きょう}", meaning: "오늘", pos: "명사")
  private let go = TWordData(word: "{行|い}", meaning: "가다", pos: "동사", firstScene: "등굣길")

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "단어장", note: "앞에 글자, 가운데 뜻과 처음 만난 장면, 뒤에 품사와 발음 듣기입니다. 줄 자체는 누르지 않습니다.") {
        TList(header: "이번 학기") {
          ForEach(words) { TWordEntry($0) }
          TWordEntry(word: "{一緒|いっしょ}", meaning: "함께", pron: "[잇쇼]", playing: $playing, badge: { TBadge("새 어휘", tone: .accent) }, footer: { Text("친구에게 같이 가자고 할 때 써요.") })
        }
      }
      CatalogSection(title: "낱말 팝오버", note: "문장 속 낱말을 누르면 그 자리에 뜻이 열립니다.") {
        HStack(alignment: .lastTextBaseline, spacing: 0) {
          TWordPopover(today)
          TRubyText("から")
          TWordPopover(go)
          TRubyText("こう。")
        }
      }
    }
  }
}
