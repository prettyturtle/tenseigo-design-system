import Foundation
import Testing
@testable import TenseigoUI

// 기대 글자는 웹 formatStopwatch · nextStopwatchDelay 가 같은 입력에서 내는 글자다
@Suite struct Stopwatch {
  static let cases: [(ms: Int, format: TStopwatch.Format)] = [(0, .clock), (999, .clock), (1000, .clock), (65400, .tenths), (65499, .clock), (3_725_000, .tenths), (3_725_000, .clock)]
  static let web = ["00:00", "00:00", "00:01", "01:05.4", "01:05", "1:02:05.0", "1:02:05"]

  @Test(arguments: [TenseigoLanguage.ko, .ja])
  func formatsLikeTheWeb(_ language: TenseigoLanguage) {
    let t = TenseigoMessages.builtin(language).ui
    #expect(Self.cases.map { TStopwatch.format(ms: $0.ms, $0.format, text: t) } == Self.web)
  }

  @Test func negativeTimeShowsZero() {
    #expect(TStopwatch.format(ms: -50, .tenths, text: TenseigoMessages.builtin(.ko).ui) == "00:00.0")
  }

  @Test func ticksOnTheNextDisplayBoundary() {
    #expect(TStopwatch.nextDelay(ms: 0, .clock) == 1000)
    #expect(TStopwatch.nextDelay(ms: 400, .clock) == 600)
    #expect(TStopwatch.nextDelay(ms: 1000, .clock) == 1000)
    #expect(TStopwatch.nextDelay(ms: 1234, .tenths) == 66)
    #expect(TStopwatch.nextDelay(ms: 1200, .tenths) == 100)
  }

  /// 읽어 주는 시간은 시계 글자(00:00.0)가 아니라 말 — 0.1초 자리는 버린다
  @Test func spokenTimeIsWords() {
    let ko = TenseigoMessages.builtin(.ko).ui
    #expect(TStopwatch.spoken(ms: 0, text: ko) == "0초")
    #expect(TStopwatch.spoken(ms: 65_400, text: ko) == "1분 5초")
    #expect(TStopwatch.spoken(ms: 3_725_999, text: ko) == "1시간 2분")
    #expect(TStopwatch.spoken(ms: -50, text: ko) == "0초")
    #expect(TStopwatch.spoken(ms: 65_400, text: TenseigoMessages.builtin(.ja).ui) == "1分5秒")
  }

  @Test func durationToWholeMilliseconds() {
    #expect(TStopwatch.ms(.seconds(65) + .milliseconds(499)) == 65499)
    #expect(TStopwatch.ms(.microseconds(999)) == 0)
  }
}
