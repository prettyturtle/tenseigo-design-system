import SwiftUI
import Testing
@testable import TenseigoUI

// MatchPairs 좁은 칸(이슈 #32) — 기준 폭 · 낱말 크기 · 칸 왼쪽 여백을 토큰 값으로 셈해 고정한다
@Suite struct MatchPairsNarrowRules {
  let type = TenseigoTypeScale.resolve(.app)
  let key = TenseigoComponent.Choice.keySize

  /// 부품 폭 w 의 열 하나 폭 — 두 열 사이 space.3
  func column(_ w: CGFloat) -> CGFloat { (w - TenseigoSpace.s3) / 2 }

  @Test func thresholdIsDerivedFromTokens() {
    // 웹 matchPairsNarrow.test.ts 와 같은 셈 — 2 × (다섯 글자 jaLine + keySize + space.1) + space.3
    #expect(TenseigoContainer.matchPairs == 2 * (5 * type.jaLine.size + key + TenseigoSpace.s1) + TenseigoSpace.s3)
  }

  @Test func narrowBelowContainerOnly() {
    #expect(TMatchPairs.narrow(248))
    #expect(TMatchPairs.narrow(TenseigoContainer.matchPairs - 0.5))
    #expect(!TMatchPairs.narrow(TenseigoContainer.matchPairs))
    #expect(!TMatchPairs.narrow(300))
  }

  @Test func wordStyleSwitchesToBodySize() {
    #expect(TMatchPairs.wordStyle(width: 248, type).size == type.body.size)
    #expect(TMatchPairs.wordStyle(width: 248, type).lineHeight == type.body.lineHeight)
    #expect(TMatchPairs.wordStyle(width: TenseigoContainer.matchPairs, type).size == type.jaLine.size)
    // 폭을 아직 모르면 넓은 칸 모양 그대로
    #expect(TMatchPairs.wordStyle(width: nil, type).size == type.jaLine.size)
    // 좁아도 굵기는 jaLine(500) — 부품이 weight: 로 jaLine 굵기를 넘긴다
    #expect(type.jaLine.weight.tenseigoValue == 500)
  }

  @Test func leadingStaysCenteredWhenTextFits() {
    // 글이 들어가면 왼쪽도 keySize — 예전처럼 양쪽 keySize 사이 가운데
    #expect(TileInset.leading(width: 200, content: 40) == key)
    #expect(TileInset.leading(width: 2 * key + 40, content: 40) == key)
  }

  @Test func leadingShrinksOnlyAsMuchAsNeeded() {
    // 모자란 만큼만 줄인다
    #expect(TileInset.leading(width: 2 * key + 40, content: 40 + TenseigoSpace.s2) == key - TenseigoSpace.s2)
    // space.1 아래로는 줄이지 않는다 — 그다음은 칸 안에서 줄바꿈
    #expect(TileInset.leading(width: 100, content: 100) == TenseigoSpace.s1)
    #expect(TileInset.leading(width: 100, content: 500) == TenseigoSpace.s1)
  }

  @Test func fiveCharWordFitsOnOneLineAt248() {
    // 「こんにちは」 — 일본어 글꼴의 가나는 한 글자 1em, 자간 0
    let word = 5 * TMatchPairs.wordStyle(width: 248, type).size
    #expect(word + TenseigoSpace.s1 + key <= column(248))
    #expect(TileInset.leading(width: column(248), content: word) >= TenseigoSpace.s1)
  }

  @Test func fiveCharWordFitsAcrossNarrowRange() {
    for w in stride(from: CGFloat(248), through: 300, by: 1) {
      let word = 5 * TMatchPairs.wordStyle(width: w, type).size
      let leading = TileInset.leading(width: column(w), content: word)
      #expect(leading + word + key <= column(w), "폭 \(w) 에서 다섯 글자가 넘친다")
    }
  }

  /// 한자보다 넓은 읽기가 한쪽으로 나가는 폭 — 웹 --match-ruby 와 같이 한 글자를 1em 으로 센다(이슈 #34)
  @Test func readingOverhangCountsWideFurigana() {
    // 承 위 うけたまわ(다섯 글자 × 0.5 = 2.5em) → 한쪽 0.75em
    #expect(RubyLine.readingOverhang(Ruby.parse("{承|うけたまわ}っております"), rubyScale: 0.5) == 0.75)
    // 한자보다 좁은 읽기 · 후리가나 없는 낱말 · 빈 읽기 자리는 0
    #expect(RubyLine.readingOverhang(Ruby.parse("{一緒|いっしょ}に"), rubyScale: 0.5) == 0)
    #expect(RubyLine.readingOverhang(Ruby.parse("はじめまして"), rubyScale: 0.5) == 0)
    #expect(RubyLine.readingOverhang([Ruby.Segment(text: "いつも", reading: Ruby.blankReading)], rubyScale: 0.5) == 0)
  }

  /// 실제로 그려 보면 — 긴 낱말이 섞여도 판은 담는 폭을 넘지 않고, 짧은 낱말만 있는 판보다 높아지지 않을 만큼만 자란다
  @MainActor @Test func longWordsStayInsideTheBoard() {
    let long = [
      TMatchPair(id: "a", word: "いってらっしゃい", pron: "잇테랏샤이", meaning: "다녀오세요"),
      TMatchPair(id: "b", word: "{承|うけたまわ}っております", pron: "우케타마왓테오리마스", meaning: "잘 받았습니다"),
    ]
    let size = UIHostingController(rootView: TMatchPairs(pairs: long)).sizeThatFits(in: CGSize(width: 318, height: 2000))
    #expect(size.width <= 318)
  }

  /// 금칙 — 작은 가나 · 닫는 괄호는 앞 칸에 붙고, 여는 괄호 뒤 칸도 붙는다(웹 line-break: strict)
  @Test func kinsokuGluesSmallKanaAndBrackets() {
    #expect(Ruby.glued("ょ", after: "し"))
    #expect(Ruby.glued("。", after: "す"))
    #expect(Ruby.glued("あ", after: "「"))
    #expect(!Ruby.glued("し", after: "ま"))
    #expect(!Ruby.glued("ょ", after: nil))
  }

  /// 붙은 칸이 넘치면 앞 칸까지 함께 다음 줄로 — 「一緒に行きまし|ょう」 가 아니라 「一緒に行きま|しょう」
  @Test func gluedItemPullsItsPredecessorDown() {
    let s = CGSize(width: 10, height: 10)
    let free = TFlowLayout.arrange(sizes: Array(repeating: s, count: 5), maxWidth: 30, spacing: 0, lineSpacing: 0)
    #expect(free.lines == [[0, 1, 2], [3, 4]])
    let glued = TFlowLayout.arrange(sizes: Array(repeating: s, count: 5), maxWidth: 30, spacing: 0, lineSpacing: 0, glued: [false, false, false, true, false])
    #expect(glued.lines == [[0, 1], [2, 3, 4]])
    // 줄 전체가 한 덩이면 넘치더라도 나누어 둔다(줄 밖으로 밀지 않는다)
    let chain = TFlowLayout.arrange(sizes: Array(repeating: s, count: 4), maxWidth: 30, spacing: 0, lineSpacing: 0, glued: [false, true, true, true])
    #expect(chain.lines == [[0, 1, 2], [3]])
  }
}
