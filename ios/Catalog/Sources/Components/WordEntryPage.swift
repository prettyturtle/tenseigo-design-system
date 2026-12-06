import SwiftUI
import TenseigoUI

/// WordEntry — 단어장 줄 · 일본어가 아닌 표현(lang) · 쌓은 모양(layout) · 낱말 팝오버
struct WordEntryPage: View {
  @State private var speech = CatalogSpeech()
  /// 영어 표현 — 웹 문서의 PHRASES 와 같은 자료
  private let phrases = [
    (data: TWordData(id: "commit", word: "I'd have to check with my team before I could commit to that.", meaning: "팀과 확인해 봐야 약속드릴 수 있을 것 같아요.", pos: "문장"), pron: String?.none, example: "Let me get back to you by Friday."),
    (data: TWordData(id: "ice", word: "break the ice", meaning: "어색한 분위기를 깨다", pos: "관용구"), pron: "[브레이크 디 아이스]", example: "He told a joke to break the ice."),
  ]
  private let words = [
    TWordData(word: "{先輩|せんぱい}", meaning: "선배", pos: "명사", firstScene: "입학식 날"),
    TWordData(word: "{一緒|いっしょ}", meaning: "함께", pos: "부사", firstScene: "점심시간"),
  ]
  /// 낱말과 문장이 섞인 목록 — 웹 문서의 MIXED 와 같은 자료(듣기는 앞 둘만)
  private let mixed = [
    (data: TWordData(word: "{今日|きょう}", meaning: "오늘", pos: "명사", firstScene: "입학식"), audio: true),
    (data: TWordData(word: "よろしくお{願|ねが}いします", meaning: "잘 부탁합니다", pos: "문장", firstScene: "입학식"), audio: true),
    (data: TWordData(word: "{一緒|いっしょ}に{帰|かえ}りませんか", meaning: "같이 돌아가지 않을래요?", pos: "문장", firstScene: "첫 쉬는 시간"), audio: false),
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
      CatalogSection(title: "일본어가 아닌 표현(lang)", note: "영어 구 · 문장은 후리가나 없이 글자 그대로 그리고, 표현 아래에 뜻과 예문을 쌓습니다. 새 표시와 품사는 표현 위 한 줄, 뒤에는 듣기만 둡니다. 예문은 부르는 쪽이 언어를 달아 넣습니다.") {
        TList(header: "표현 \(phrases.count)개") {
          ForEach(Array(phrases.enumerated()), id: \.element.data.id) { i, p in
            TWordEntry(p.data, pron: p.pron, lang: "en", playing: speech.binding(p.data.word, key: p.data.id, voice: "en-US")) {
              if i == 0 { TBadge("새 표현", tone: .accent) }
            } footer: {
              Text(english(p.example))
            }
          }
        }
      }
      CatalogSection(title: "쌓은 모양 — layout", note: "일본어 표현은 기본으로 앞 칸에 글자 폭 그대로 놓여, 낱말과 문장이 섞이면 뜻이 시작하는 자리와 줄 사이 선이 줄마다 달라집니다. 모든 줄에 layout: .stacked 를 주면 후리가나가 붙은 표현을 글 칸 맨 위에 두고(긴 문장은 칸 폭에서 줄을 바꿈) 그 아래에 뜻과 장면을 쌓아, 줄마다 같은 자리에서 시작합니다. 품사는 표현 위 한 줄로 옮기고 뒤에는 듣기 버튼만 남깁니다.") {
        TList(header: "배운 말") {
          ForEach(mixed, id: \.data.id) { m in
            TWordEntry(m.data, layout: .stacked, playing: m.audio ? speech.binding(m.data.word) : nil)
          }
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

  /// 예문의 화면 읽기 언어 — 부르는 쪽이 단다
  private func english(_ s: String) -> AttributedString {
    var a = AttributedString(s)
    a.languageIdentifier = "en"
    return a
  }
}
