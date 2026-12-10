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
    #expect(RubyLine.readingOverhang(Ruby.parse("{承|うけたまわ}っております"), rubySize: 0.5, em: 1) == 0.75)
    // 한자보다 좁은 읽기 · 후리가나 없는 낱말 · 빈 읽기 자리는 0
    #expect(RubyLine.readingOverhang(Ruby.parse("{一緒|いっしょ}に"), rubySize: 0.5, em: 1) == 0)
    #expect(RubyLine.readingOverhang(Ruby.parse("はじめまして"), rubySize: 0.5, em: 1) == 0)
    #expect(RubyLine.readingOverhang([Ruby.Segment(text: "いつも", reading: Ruby.blankReading)], rubySize: 0.5, em: 1) == 0)
  }

  /// 낱말 칸 줄 수 — MatchWordWrap(칸 글 자리와 squareWrap 중 좁은 폭) 안의 TFlowLayout 과 같은 셈. 네모 글자는 1em
  private func squareLines(_ source: String, width: CGFloat, ruby: CGFloat, em: CGFloat) -> Int {
    let segs = Ruby.parse(source)
    let sizes = segs.flatMap { s in s.reading != nil ? [CGSize(width: CGFloat(s.text.count) * em, height: em)] : s.text.map { _ in CGSize(width: em, height: em) } }
    let inset = RubyLine.readingOverhang(segs, rubySize: ruby, em: em)
    let group = segs.filter { $0.reading != nil }.map(\.text.count).max() ?? 0
    let tile = TMatchPairs.tileWidth(width)
    let limit = min(tile - TenseigoSpace.s1 - key, TMatchPairs.squareWrap(tile: tile, em: em, inset: inset, group: group))
    let used = TFlowLayout.usedInset(inset, width: limit, widest: sizes.map(\.width).max() ?? 0)
    return TFlowLayout.arrange(sizes: sizes, maxWidth: limit - 2 * used, spacing: 0, lineSpacing: 0).lines.count
  }

  private func squareRuby(_ source: String, width: CGFloat, em: CGFloat) -> CGFloat {
    let segs = Ruby.parse(source)
    let readings = segs.compactMap { s in s.reading.map { (reading: $0.count, base: s.text.count) } }
    let group = segs.filter { $0.reading != nil }.map(\.text.count).max() ?? 0
    let tile = TMatchPairs.tileWidth(width)
    return TMatchPairs.wordRubySize(readings: readings, line: CGFloat(Ruby.plain(source).count) * em, em: em, old: em / 2, floor: 10, room: tile - TenseigoSpace.s1 - key, wrap: (even: tile - 2 * key, group: group))
  }

  /// 낱말 칸 후리가나 — 예전 크기(× rubyScale)로 정한 줄 수를 지키고 남는 글 자리만큼만 최소 크기까지 키운다(웹 --match-ruby-size, 0.15.1).
  /// 나뉘지 않는 가장 긴 묶음 + 넘침이 글 자리를 넘던 낱말은 더 키우지 않는다
  @Test func wordRubyKeepsLineCountAndGroupRoom() {
    let em: CGFloat = 17
    let cases: [(String, CGFloat)] = [
      ("{初|はじ}めまして", 248), ("{一生懸命|いっしょうけんめい}に{頑張|がんば}ります", 252), ("お{話|はなし}します", 296),
      ("{入学式|にゅうがくしき}でした", 343), ("{共同通信社|きょうどうつうしんしゃ}", 248), ("{承|うけたまわ}っております", 300),
    ]
    for (source, width) in cases {
      let size = squareRuby(source, width: width, em: em)
      #expect(size >= em / 2 && size <= 10, "\(source) @\(width): \(size)")
      #expect(squareLines(source, width: width, ruby: size, em: em) == squareLines(source, width: width, ruby: em / 2, em: em), "\(source) @\(width) 줄 수가 바뀜 (\(size))")
      let segs = Ruby.parse(source)
      let group = CGFloat(segs.filter { $0.reading != nil }.map(\.text.count).max() ?? 0) * em
      let room = TMatchPairs.tileWidth(width) - TenseigoSpace.s1 - key
      if group + 2 * RubyLine.readingOverhang(segs, rubySize: em / 2, em: em) <= room {
        #expect(group + 2 * RubyLine.readingOverhang(segs, rubySize: size, em: em) <= room, "\(source) @\(width) 묶음이 글 자리를 넘음")
      } else {
        #expect(size == em / 2, "\(source) @\(width) 이미 넘치는 묶음을 키움")
      }
    }
    // 웹 확인 사례와 같은 자리(웹은 후리가나 자간까지 셈해 조금 작다 — 8.66 · 9.44)
    #expect(squareRuby("{初|はじ}めまして", width: 248, em: em) > 8.5)
    #expect(squareRuby("{一生懸命|いっしょうけんめい}に{頑張|がんば}ります", width: 252, em: em) > 8.5)
  }

  @Test func wordRubyKeepsTheOldSizeWhenNothingIsLeft() {
    // jaLine(22 × 0.5 = 11)은 이미 최소 크기 위
    #expect(TMatchPairs.wordRubySize(readings: [(reading: 2, base: 1)], line: 44, em: 22, old: 11, floor: 10, room: 200, wrap: nil) == 11)
    // 예전 크기로 한 줄에 안 들어가는 낱말(그 단계는 버려진다) · 줄 바꾼 네모 아닌 낱말은 예전 크기
    #expect(TMatchPairs.wordRubySize(readings: [(reading: 2, base: 1)], line: 120, em: 17, old: 8.5, floor: 10, room: 86, wrap: nil) == 8.5)
    // 글 자리가 꽉 찬 낱말도 예전 크기 아래로는 안 줄인다
    #expect(TMatchPairs.wordRubySize(readings: [(reading: 4, base: 1)], line: 85, em: 17, old: 8.5, floor: 10, room: 86, wrap: nil) == 8.5)
    // 후리가나 없는 낱말
    #expect(TMatchPairs.wordRubySize(readings: [], line: 34, em: 17, old: 8.5, floor: 10, room: 86, wrap: nil) == 8.5)
    // 넉넉하면 최소 크기까지만
    #expect(TMatchPairs.wordRubySize(readings: [(reading: 2, base: 1)], line: 34, em: 17, old: 8.5, floor: 10, room: 86, wrap: nil) == 10)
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

// MatchPairs 낱말 줄바꿈(이슈 #37 · #38) — 네모 글자 판정 · 낱말 단위 붙임 · 네모 낱말의 줄 바꿀 폭 · 줄 끝 빈칸
@Suite struct MatchPairsWordWrapRules {
  let key = TenseigoComponent.Choice.keySize

  @Test func squareCharsMatchWebRange() {
    for s in ["ありがとう", "カタカナ", "一生懸命", "（はい）", "ＡＢＣ", "㈱", "⺮", "𠮷", "か\u{3099}", "葛\u{E0100}"] {
      #expect(Ruby.allSquare(s), "\(s) 는 네모")
    }
    for s in ["Tokyo", "OK です", "3時", "はい!", "はい ください", ""] {
      #expect(!Ruby.allSquare(s), "\(s) 는 네모가 아니다")
    }
  }

  @Test func wordModeGluesLatinLettersButNotKana() {
    // 라틴 글자끼리는 붙이고(낱말 중간에서 안 끊음) 띄어쓰기 뒤에서는 끊을 수 있다
    #expect(Ruby.glued("o", after: "T", words: true))
    #expect(!Ruby.glued("T", after: " ", words: true))
    // 띄어쓰기는 줄 머리에 두지 않는다
    #expect(Ruby.glued(" ", after: "o", words: true))
    // 가나 사이 · 가나와 라틴 사이는 그대로 끊을 수 있다
    #expect(!Ruby.glued("か", after: "あ", words: true))
    #expect(!Ruby.glued("で", after: "K", words: true))
    // 낱말 단위가 아니면 예전 그대로(금칙만)
    #expect(!Ruby.glued("o", after: "T"))
    #expect(Ruby.glued("ょ", after: "し"))
  }

  @Test func squareWrapLeavesStampRoomOnBothSidesPlusHalfChar() {
    let tile: CGFloat = 153, em: CGFloat = 16
    #expect(TMatchPairs.squareWrap(tile: tile, em: em, inset: 0, group: 0) == tile - 2 * key + em / 2)
    // 후리가나 묶음은 나뉘지 않으니 가장 긴 묶음 + 양옆 읽기 자리보다 좁히지 않는다
    #expect(TMatchPairs.squareWrap(tile: tile, em: em, inset: 4, group: 8) == 8 * em + 8)
    #expect(TMatchPairs.tileWidth(320) == (320 - TenseigoSpace.s3) / 2)
  }

  @Test func wrappedSquareWordRecentersWithItsOwnWidth() {
    let cell: CGFloat = 153
    let ideal = CGSize(width: 160, height: 24)
    let wrapped = CGSize(width: 64, height: 48)
    // 기본(뜻 칸 · 다른 부품)은 줄인 여백 그대로
    #expect(TileInset.fit(width: cell, ideal: ideal) { _ in wrapped }.leading == TenseigoSpace.s1)
    // 낱말 칸은 줄을 바꿔도 덩이 폭으로 가운데
    #expect(TileInset.fit(width: cell, ideal: ideal, recenterWrapped: true) { _ in wrapped }.leading == TileInset.leading(width: cell, content: 64))
  }

  @Test func trailingSpaceDoesNotShiftCenteredLine() {
    let frames = [CGRect(x: 0, y: 0, width: 30, height: 10), CGRect(x: 30, y: 0, width: 4, height: 10)]
    let out = TFlowLayout.aligned(frames, lines: [[0, 1]], width: 100, spacing: 0, alignment: .center, hangs: [false, true])
    #expect(out[0].minX == 35)
    // 표시가 없으면 예전 그대로
    #expect(TFlowLayout.aligned(frames, lines: [[0, 1]], width: 100, spacing: 0, alignment: .center)[0].minX == 33)
  }

  @Test func latinWordStaysWholeWhenItFits() {
    // 「Thank you」 를 글자마다 8pt 로 — 한 줄 40pt 면 낱말 단위로 「Thank 」 / 「you」
    let text = Array("Thank you").map(String.init)
    let glued = text.indices.map { $0 > 0 && Ruby.glued(text[$0], after: text[$0 - 1], words: true) }
    let lines = TFlowLayout.arrange(sizes: text.map { _ in CGSize(width: 8, height: 10) }, maxWidth: 48, spacing: 0, lineSpacing: 0, glued: glued).lines
    #expect(lines.map { $0.map { text[$0] }.joined() } == ["Thank ", "you"])
  }
}

// ChatThread 가운데 열 폭(이슈 #39)
@Suite struct ChatThreadContentWidth {
  @Test func bubbleFollowsContentMaxWidth() {
    #expect(TChatThread<EmptyView>.bubbleMaxWidth(container: 1024, column: 480) == (480 - TenseigoSpace.s4 * 2) * 0.88)
    // 굴림 칸이 더 좁으면 굴림 칸 폭
    #expect(TChatThread<EmptyView>.bubbleMaxWidth(container: 390, column: 480) == (390 - TenseigoSpace.s4 * 2) * 0.88)
    // 주지 않으면 sheet.maxWidth(예전 그대로)
    #expect(TChatThread<EmptyView>.bubbleMaxWidth(container: 1024) == (TenseigoComponent.Sheet.maxWidth - TenseigoSpace.s4 * 2) * 0.88)
  }
}

// MatchPairs 낱말의 언어(이슈 #40) — 언어 판정 · 글자 그대로 · 하이픈 대상 · 하이픈 자리
@Suite struct MatchPairsWordLang {
  @Test func languageTrimsAndFoldsJapanese() {
    #expect(WordEntryRules.language("ja") == "ja")
    #expect(WordEntryRules.language(" ja-JP ") == "ja")
    #expect(WordEntryRules.language("   ") == "ja")
    #expect(WordEntryRules.language("") == "ja")
    #expect(WordEntryRules.language(" en ") == "en")
    #expect(WordEntryRules.language("en-US") == "en-US")
    // SpeechResult 도 같은 규칙 — 앞뒤 공백을 뗀 언어로 읽는다(웹 7d534ef)
    #expect(TSpeechResult.spoken("hello", lang: " en ").languageIdentifier == "en")
  }

  @Test func nonJapaneseWordIsLiteral() {
    #expect(TMatchPairs.plainWord("{猫|ねこ}", lang: "ja") == "猫")
    #expect(TMatchPairs.plainWord("{猫|ねこ}", lang: "en") == "{猫|ねこ}")
    #expect(TRubyText.spoken("pronunciation", lang: "en").languageIdentifier == "en")
  }

  @Test func onlySingleNonJapaneseWordsHyphenate() {
    #expect(TMatchPairs.hyphenates("pronunciation", lang: "en"))
    #expect(!TMatchPairs.hyphenates("This is a pen.", lang: "en"))
    #expect(!TMatchPairs.hyphenates("pronunciation", lang: "ja"))
    #expect(!TMatchPairs.hyphenates("", lang: "en"))
  }

  /// 글자마다 10pt 로 셈 — 칸 글 자리 100pt 면 「pronuncia-」(열 글자) / 「tion」(웹 예시와 같은 자리)
  @Test func breaksAtADictionarySyllableWithAnASCIIHyphen() {
    let measure = { (s: String) in CGFloat(s.count) * 10 }
    #expect(TMatchPairs.hyphenLines("pronunciation", lang: "en", room: 100, measure: measure) == ["pronuncia-", "tion"])
    // 들어가면 그대로
    #expect(TMatchPairs.hyphenLines("consonant", lang: "en", room: 100, measure: measure) == ["consonant"])
    // 아주 좁으면 여러 줄 — 줄마다 칸 안
    let narrow = TMatchPairs.hyphenLines("pronunciation", lang: "en", room: 50, measure: measure)
    #expect(narrow.joined().replacingOccurrences(of: "-", with: "") == "pronunciation")
    #expect(narrow.allSatisfy { measure($0) <= 50 })
    // 음절 자리가 없는 글자 덩이는 글자에서 끊는다(하이픈 없음)
    #expect(TMatchPairs.hyphenLines("xxxxxxxxxxxx", lang: "en", room: 50, measure: measure) == ["xxxxx", "xxxxx", "xx"])
  }

}
