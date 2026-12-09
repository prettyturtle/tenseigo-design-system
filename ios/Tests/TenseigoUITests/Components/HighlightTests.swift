import SwiftUI
import Testing
@testable import TenseigoUI

@Suite struct Highlight {
  typealias S = THighlight.Segment
  func seg(_ text: String, query: [String] = [], ranges: [Range<Int>] = [], ignoreCase: Bool = true) -> [S] {
    THighlight.segments(text, query: query, ranges: ranges, ignoreCase: ignoreCase)
  }

  @Test func findsWordsWithoutWordBoundaries() {
    #expect(seg("今日は学校に行きます。", query: ["学校"]) == [S(text: "今日は", match: false), S(text: "学校", match: true), S(text: "に行きます。", match: false)])
    // 겹친 자리도 빠지지 않는다
    #expect(seg("あああ", query: ["ああ"]) == [S(text: "あああ", match: true)])
    // 여럿 — 맞닿은 자리는 하나로
    #expect(seg("食べに行き", query: ["食べ", "に", "行き"]) == [S(text: "食べに行き", match: true)])
    #expect(seg("abc", query: [""]) == [S(text: "abc", match: false)])
    #expect(seg("", query: ["a"]).isEmpty)
    #expect(seg("ab", query: ["abc"]) == [S(text: "ab", match: false)])
  }

  @Test func caseFoldingIsLatinOnlyAndLocaleFree() {
    #expect(seg("Tokyo TOKYO", query: ["tokyo"]) == [S(text: "Tokyo", match: true), S(text: " ", match: false), S(text: "TOKYO", match: true)])
    #expect(seg("Tokyo", query: ["tokyo"], ignoreCase: false) == [S(text: "Tokyo", match: false)])
    // 소문자로 바꾸면 길이가 달라지는 İ 는 그대로 — 자리가 어긋나지 않는다
    #expect(THighlight.fold("İ") == "İ" && THighlight.fold("A") == "a" && THighlight.fold("あ") == "あ")
    #expect(seg("İstanbul", query: ["stan"]) == [S(text: "İ", match: false), S(text: "stan", match: true), S(text: "bul", match: false)])
  }

  @Test func rangesCountCodePoints() {
    // 그림 글자 하나가 한 칸
    #expect(seg("🍣を食べ", ranges: [0..<1]) == [S(text: "🍣", match: true), S(text: "を食べ", match: false)])
    // 범위 밖은 잘라 낸다
    #expect(seg("ab", ranges: [-3..<1, 1..<9]) == [S(text: "ab", match: true)])
    #expect(seg("abc", query: ["c"], ranges: [0..<1]) == [S(text: "a", match: true), S(text: "b", match: false), S(text: "c", match: true)])
  }

  @Test func tonesUseSoftColors() {
    let c = TenseigoColors.resolve(.light, .spring, .app)
    #expect(THighlight.Tone.allCases.map { THighlight.fill($0, c) } == [c.accentSoft, c.correctSoft, c.wrongSoft, c.warningSoft])
  }
}

@Suite struct HighlightLimits {
  typealias S = THighlight.Segment

  /// 상한을 넘으면 칠하지 않고 글만 — 긴 검색어 · 많은 검색어 · 많은 조각
  @Test func overLimitsFallBackToPlainText() {
    let long = String(repeating: "a", count: THighlight.maxTermLength + 1)
    #expect(THighlight.segments("abc", query: [long], ranges: [], ignoreCase: true) == [S(text: "abc", match: false)])
    let many = Array(repeating: "a", count: THighlight.maxTerms + 1)
    #expect(THighlight.segments("abc", query: many, ranges: [], ignoreCase: true) == [S(text: "abc", match: false)])
    let text = String(repeating: "ab", count: THighlight.maxSegments)
    #expect(THighlight.segments(text, query: ["a"], ranges: [], ignoreCase: true) == [S(text: text, match: false)])
    let longText = String(repeating: "a", count: THighlight.maxTextLength + 1)
    #expect(THighlight.segments(longText, query: ["a"], ranges: [], ignoreCase: true) == [S(text: longText, match: false)])
    // 조각 수가 딱 상한이면 칠한다
    let exact = String(repeating: "ab", count: THighlight.maxSegments / 2)
    #expect(THighlight.segments(exact, query: ["a"], ranges: [], ignoreCase: true).count == THighlight.maxSegments)
    // 상한 안이면 그대로 칠한다
    #expect(THighlight.segments("abab", query: ["a"], ranges: [], ignoreCase: true).count == 4)
  }
}
