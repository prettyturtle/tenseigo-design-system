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
}
