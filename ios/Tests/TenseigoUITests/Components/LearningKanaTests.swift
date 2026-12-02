import SwiftUI
import Testing
@testable import TenseigoUI

// 기대값은 웹 KanaKeypad · StrokeTrace 도우미를 같은 입력으로 Node 에서 돌려 얻은 값이다
@Suite struct KanaRules {
  @Test func markLikeTheWeb() {
    let got = [("か", TKanaMark.dakuten), ("が", .dakuten), ("ば", .handakuten), ("は", .handakuten), ("つ", .small), ("ッ", .small), ("カ", .dakuten), ("ん", .dakuten), ("ウ", .dakuten)].map { TKanaKeypad.mark($0.0, $0.1) }
    #expect(got == ["が", "か", "ぱ", "ぱ", "っ", "ツ", "ガ", nil, "ヴ"])
    #expect(TKanaKeypad.apply("きよ", .small) == "きょ")
    #expect(TKanaKeypad.apply("", .small) == nil)
    #expect(TKanaKeypad.apply("ほ", .handakuten) == "ぽ")
  }

  @Test func scriptConversion() {
    #expect(TKanaKeypad.katakana("きょうー") == "キョウー")
    #expect(TKanaKeypad.hiragana("ヴァ") == "ゔぁ")
  }

  @Test func kanaCardSizeSteps() {
    #expect(!TKanaCard.long("きゃ") && TKanaCard.long("ありがとう!"))
  }
}

@Suite struct StrokeRules {
  typealias P = CGPoint

  @Test func resampleLikeTheWeb() {
    let got = TStrokeTrace.resample([P(x: 0, y: 0), P(x: 10, y: 0), P(x: 10, y: 10)], 5)
    #expect(got == [P(x: 0, y: 0), P(x: 5, y: 0), P(x: 10, y: 0), P(x: 10, y: 5), P(x: 10, y: 10)])
  }

  @Test func scoreLikeTheWeb() {
    let expected = (0..<32).map { P(x: 20 + CGFloat($0) * 2, y: 50) }
    let forward = (0..<20).map { P(x: 21 + CGFloat($0) * 3.2, y: 52) }
    let round3 = { (d: Double) in (d * 1000).rounded() / 1000 }
    let ok = TStrokeTrace.score(forward, expected)
    #expect(ok.ok && ok.reason == .ok && round3(ok.distance) == 2.07)
    let back = TStrokeTrace.score(forward.reversed(), expected)
    #expect(back.reason == .direction && round3(back.distance) == 2.07)
    let off = TStrokeTrace.score(forward.map { P(x: $0.x, y: $0.y + 30) }, expected)
    #expect(off.reason == .position && round3(off.distance) == 32.005)
    #expect(TStrokeTrace.score([P(x: 20, y: 50), P(x: 21, y: 50)], expected).reason == .short)
  }

  @Test func pathStartLikeTheWeb() {
    #expect(TStrokeTrace.pathStart("M72 16C58 30") == P(x: 72, y: 16))
    #expect(TStrokeTrace.pathStart(" m-1.5,2.25 L3 4") == P(x: -1.5, y: 2.25))
    #expect(TStrokeTrace.pathStart("L1 2") == nil)
  }

  /// KanjiVG(CC BY-SA 3.0, kanjivg.tagaini.net) 의 실제 획 — 상대 c · s, 붙은 음수, 대문자 C 섞임
  static let kanjiVG = [
    // 一 (04e00)
    "M11,54.25c3.19,0.62,6.25,0.75,9.73,0.5c20.64-1.5,50.39-5.12,68.58-5.24c3.6-0.02,5.77,0.24,7.57,0.49",
    // の (0306e)
    "M53.82,28.62c1,1.5,1.34,4.12,0.88,6.62c-1.75,9.5-6.89,25-10.75,33.12c-9.63,20.26-16.55,14.74-24.38-1.98c-9.13-19.5,23.5-48.88,50.63-40.38c32.38,10.15,28,54.62-4.75,60.88",
    // 水 (06c34) 둘째 획 — s 포함
    "M17.5,45.75c1.75,0.62,3.73,0.43,5.25,0C25.88,44.88,36.09,41,38.59,40s4.47,1.24,3.75,3.5C39,54,28.25,69,19,74.75",
  ]

  @Test func kanjiVGStrokesParseAndSample() throws {
    for d in Self.kanjiVG {
      let path = try #require(TStampRules.parse(d), "\(d.prefix(20))")
      let pts = TStrokeTrace.sample(path)
      #expect(pts.count == 32)
      let start = try #require(TStrokeTrace.pathStart(d))
      #expect(abs(start.x - pts[0].x) < 0.01 && abs(start.y - pts[0].y) < 0.01)
    }
    let one = TStrokeTrace.sample(try #require(TStampRules.parse(Self.kanjiVG[0])))
    // 11 + (9.73 + 68.58 + 7.57) = 96.88, 54.25 + (0.5 − 5.24 + 0.49) = 50
    #expect(abs(one[31].x - 96.88) < 0.01 && abs(one[31].y - 50) < 0.01)
    let no = TStrokeTrace.sample(try #require(TStampRules.parse(Self.kanjiVG[1])))
    // 53.82 + 0.88 − 10.75 − 24.38 + 50.63 − 4.75 = 65.45, 28.62 + 6.62 + 33.12 − 1.98 − 40.38 + 60.88 = 86.88
    #expect(abs(no[31].x - 65.45) < 0.01 && abs(no[31].y - 86.88) < 0.01)
    let water = TStrokeTrace.sample(try #require(TStampRules.parse(Self.kanjiVG[2])))
    #expect(abs(water[31].x - 19) < 0.01 && abs(water[31].y - 74.75) < 0.01)
    // 본보기대로 그으면 통과
    #expect(TStrokeTrace.score(one, one).ok && TStrokeTrace.score(water, water).ok)
  }

  @Test func unreadableStrokesAreRejected() {
    #expect(TStrokeTrace.parsed("") == nil && TStrokeTrace.parsed("M10") == nil && TStrokeTrace.parsed("L1 2 3 4") == nil)
    #expect(TStrokeTrace.parsed("M10 10 X2") == nil)
  }

  @Test func sampleFollowsTheModel() throws {
    let path = try #require(TStampRules.parse("M10 50L90 50"))
    let pts = TStrokeTrace.sample(path)
    #expect(pts.count == 32)
    #expect(abs(pts[0].x - 10) < 0.5 && abs(pts[31].x - 90) < 0.5 && abs(pts[16].x - (10 + 80 * 16 / 31)) < 0.5)
  }
}

@Suite struct FlashcardRules {
  @Test func swipeDecides() {
    #expect(TFlashcardRules.decide(offset: 100, predicted: 100) == .known)
    #expect(TFlashcardRules.decide(offset: -100, predicted: -100) == .again)
    #expect(TFlashcardRules.decide(offset: 40, predicted: 400) == .known)
    #expect(TFlashcardRules.decide(offset: 40, predicted: 60) == nil)
  }

  @Test func tiltAndHint() {
    #expect(TFlashcardRules.tilt(200) == 10 && TFlashcardRules.tilt(-400) == -10)
    #expect(TFlashcardRules.hint(24) == 0 && TFlashcardRules.hint(120) == 1 && TFlashcardRules.hint(72) == 0.5)
  }

  @Test func wordDataIdDefaultsToWord() {
    #expect(TWordData(word: "{一緒|いっしょ}", meaning: "함께").id == "{一緒|いっしょ}")
  }
}
