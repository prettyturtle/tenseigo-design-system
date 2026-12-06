import SwiftUI
import Testing
@testable import TenseigoUI

@Suite struct WordEntryTests {
  /// 일본어 모양 — "ja" 로 시작하는 태그와 빈 값(웹 /^ja(-|$)/i). jav · japanese 같은 다른 태그는 아니다
  @Test func japaneseTagsAndEmptyKeepTheRubyRow() {
    #expect(WordEntryRules.isJapanese("ja"))
    #expect(WordEntryRules.isJapanese("JA-jp"))
    #expect(WordEntryRules.isJapanese("ja-Latn"))
    #expect(WordEntryRules.isJapanese(""))
    #expect(WordEntryRules.isJapanese("ja_JP"))
    #expect(!WordEntryRules.isJapanese("en"))
    #expect(!WordEntryRules.isJapanese("en-US"))
    #expect(!WordEntryRules.isJapanese("jav"))
  }

  /// 쌓인 모양 — 일본어가 아니면 늘, 일본어는 layout 이 stacked 일 때만(웹 `!ja || layout === 'stacked'`)
  @Test func stackedForNonJapaneseOrStackedLayout() {
    #expect(!WordEntryRules.isStacked(lang: "ja", layout: .horizontal))
    #expect(!WordEntryRules.isStacked(lang: "", layout: .horizontal))
    #expect(WordEntryRules.isStacked(lang: "ja", layout: .stacked))
    #expect(WordEntryRules.isStacked(lang: "ja-JP", layout: .stacked))
    #expect(WordEntryRules.isStacked(lang: "en", layout: .horizontal))
    #expect(WordEntryRules.isStacked(lang: "en", layout: .stacked))
  }

  /// 표현은 표기를 풀지 않고 글자 그대로, 화면 읽기가 그 언어로 읽게 언어를 단다
  @Test func expressionKeepsBracesAndCarriesTheLanguage() {
    let text = WordEntryRules.expression("take {it|easy}", lang: "en")
    #expect(String(text.characters) == "take {it|easy}")
    #expect(text.runs.allSatisfy { $0.languageIdentifier == "en" })
  }

  /// 듣기 이름의 낱말 — 일본어는 후리가나를 빼고, 아닌 표현은 표기를 풀지 않는다(웹 「{표현} 듣기」)
  @Test func listenWordKeepsNonJapaneseAsIs() {
    #expect(WordEntryRules.listenWord("{一緒|いっしょ}", ja: true) == "一緒")
    #expect(WordEntryRules.listenWord("take {it|easy}", ja: false) == "take {it|easy}")
  }

  /// 쌓은 모양의 긴 일본어 문장은 칸 폭에서 줄을 바꿔 세로로 늘어난다(넘치지 않는다)
  @MainActor @Test func stackedLongSentenceWrapsInTheColumn() {
    let entry = TWordEntry(word: "{先輩|せんぱい}に{明日|あした}の{練習|れんしゅう}は{何時|なんじ}から{始|はじ}まるのか{聞|き}いてみました", meaning: "선배에게 내일 연습이 몇 시부터인지 물어봤어요", layout: .stacked)
    let narrow = UIHostingController(rootView: entry).sizeThatFits(in: CGSize(width: 200, height: 2000))
    let wide = UIHostingController(rootView: entry).sizeThatFits(in: CGSize(width: 600, height: 2000))
    #expect(narrow.height > wide.height)
    #expect(narrow.width <= 200)
  }
}
