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

  /// 한 단계 줄여 한 줄에 들어간 낱말은 줄인 폭으로 여백을 다시 골라 가운데(웹 상자 폭이 글 폭)
  @Test func refitOnOneLineRecentersWithTheNarrowerWidth() {
    let cell: CGFloat = 153
    let f = TileInset.fit(width: cell, ideal: CGSize(width: 132, height: 38)) { _ in CGSize(width: 96, height: 30) }
    #expect(f.size.width == 96)
    #expect(f.leading == TileInset.leading(width: cell, content: 96))
    #expect(f.leading > TenseigoSpace.s1)
  }

  /// 줄을 바꾼 글(뜻 칸 · body 여러 줄)은 줄인 여백(space.1) 그대로 — #32 모양
  @Test func refitThatWrapsKeepsTheShrunkLeading() {
    let f = TileInset.fit(width: 153, ideal: CGSize(width: 180, height: 24)) { w in CGSize(width: w - 10, height: 48) }
    #expect(f.leading == TenseigoSpace.s1)
    #expect(f.size.height == 48)
    // 폭을 모르면 줄이지 않는다
    #expect(TileInset.fit(width: nil, ideal: CGSize(width: 180, height: 24)) { _ in .zero }.leading == key)
  }
}
