import SwiftUI
import TenseigoUI

/// WordEntry — 단어장 줄 · 낱말 팝오버
struct WordEntryPage: View {
  @State private var speech = CatalogSpeech()
  private let words = [
    TWordData(word: "{先輩|せんぱい}", meaning: "선배", pos: "명사", firstScene: "입학식 날"),
    TWordData(word: "{一緒|いっしょ}", meaning: "함께", pos: "부사", firstScene: "점심시간"),
  ]
  private let today = TWordData(word: "{今日|きょう}", meaning: "오늘", pos: "명사")
  private let go = TWordData(word: "{行|い}", meaning: "가다", pos: "동사", firstScene: "등굣길")

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "단어장", note: "앞에 글자, 가운데 뜻과 처음 만난 장면, 뒤에 품사와 발음 듣기입니다. 줄 자체는 누르지 않습니다. 이 예시의 발음은 기기 음성 합성으로 읽습니다.") {
        TList(header: "이번 학기") {
          ForEach(words) { w in TWordEntry(w, playing: speech.binding(w.word)) }
          TWordEntry(word: "{一緒|いっしょ}", meaning: "함께", pron: "[잇쇼]", playing: speech.binding("{一緒|いっしょ}", key: "together-tip"), badge: { TBadge("새 어휘", tone: .accent) }, footer: { Text("친구에게 같이 가자고 할 때 써요.") })
        }
      }
      CatalogSection(title: "낱말 팝오버", note: "문장 속 낱말을 누르면 그 자리에 뜻이 열립니다.") {
        HStack(alignment: .lastTextBaseline, spacing: 0) {
          TWordPopover(today, playing: speech.binding(today.word))
          TRubyText("から")
          TWordPopover(go, playing: speech.binding("{行|い}く"))
          TRubyText("こう。")
        }
      }
    }
    .onDisappear { speech.stop() }
  }
}
