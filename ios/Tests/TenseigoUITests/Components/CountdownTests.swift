import Foundation
import Testing
@testable import TenseigoUI

// 기대 글자는 웹 formatCountdown · nextTickDelay 가 같은 입력에서 내는 글자다
@Suite struct Countdown {
  static let cases: [(ms: Int, format: TCountdown.Format)] = [
    (299_001, .clock), (3_725_000, .clock), (90_061_000, .long), (3 * 86_400_000 + 5 * 3_600_000, .long), (2 * 3_600_000 + 3 * 60000, .long),
    (4 * 60000 + 5000, .long), (5000, .long), (0, .clock), (0, .long), (-5, .clock), (999, .clock), (1, .clock),
  ]

  @Test func formatsLikeTheWebInKorean() {
    let t = TenseigoMessages.builtin(.ko).ui
    #expect(Self.cases.map { TCountdown.format(ms: $0.ms, $0.format, text: t) } == ["05:00", "1:02:05", "1일 1시간", "3일 5시간", "2시간 3분", "4분 5초", "5초", "00:00", "0초", "00:00", "00:01", "00:01"])
  }

  @Test func formatsLikeTheWebInJapanese() {
    let t = TenseigoMessages.builtin(.ja).ui
    #expect(Self.cases.map { TCountdown.format(ms: $0.ms, $0.format, text: t) } == ["05:00", "1:02:05", "1日1時間", "3日5時間", "2時間3分", "4分5秒", "5秒", "00:00", "0秒", "00:00", "00:01", "00:01"])
  }

  @Test func secondsRoundUpSoZeroMeansDone() {
    #expect(TCountdown.parts(ms: 1) == .init(days: 0, hours: 0, minutes: 0, seconds: 1, totalSeconds: 1))
    #expect(TCountdown.parts(ms: 90_061_000) == .init(days: 1, hours: 1, minutes: 1, seconds: 1, totalSeconds: 90061))
    #expect(TCountdown.parts(ms: -1000).totalSeconds == 0)
  }

  @Test func ticksOnTheNextSecondBoundary() {
    #expect(TCountdown.nextTickDelay(ms: 299_001) == 1)
    #expect(TCountdown.nextTickDelay(ms: 1000) == 1000)
    #expect(TCountdown.nextTickDelay(ms: 1500) == 500)
    #expect(TCountdown.nextTickDelay(ms: 0) == 0)
    #expect(TCountdown.nextTickDelay(ms: -3) == 0)
  }

  @Test func remainingIsWholeMillisecondsDespiteFloatingPoint() {
    let target = Date(timeIntervalSince1970: 1_800_000_000.3)
    // 0.1 초 간격 더하기를 거쳐도 정확히 30초 남으면 30 — 31 로 올리지 않는다
    let now = target.addingTimeInterval(-30.1).addingTimeInterval(0.1)
    #expect(TCountdown.remainingMs(target: target, now: now) == 30000)
    #expect(TCountdown.format(ms: TCountdown.remainingMs(target: target, now: now), .clock, text: TenseigoMessages.builtin(.ko).ui) == "00:30")
  }

  @Test func scheduleStepsOnBoundariesAndStopsAtTheEnd() {
    let start = Date(timeIntervalSince1970: 1_000_000)
    let target = start.addingTimeInterval(2.25)
    let dates = Array(CountdownSchedule(target: target).entries(from: start, mode: .normal).prefix(10))
    #expect(dates.map { TCountdown.remainingMs(target: target, now: $0) } == [2250, 2000, 1000, 0])
    // 이미 끝났으면 지금 한 번만 그린다
    #expect(Array(CountdownSchedule(target: start).entries(from: target, mode: .normal).prefix(3)) == [target])
  }

  @Test func clockPadsAndAddsTenths() {
    let t = TenseigoMessages.builtin(.ko).ui
    #expect(TCountdown.clock(totalSeconds: 65, text: t) == "01:05")
    #expect(TCountdown.clock(totalSeconds: 65, text: t, tenths: 4) == "01:05.4")
    #expect(TCountdown.clock(totalSeconds: 3725, text: t) == "1:02:05")
  }
}

@Suite struct CountdownCompletion {
  /// 끝난 카운트다운이 다시 나타나도 onComplete 는 한 번 — target 이 바뀌면 다시 한 번
  @Test func completesOncePerTarget() {
    let a = Date(timeIntervalSince1970: 1_800_000_000)
    let b = a.addingTimeInterval(60)
    #expect(TCountdown.shouldComplete(target: a, completedFor: nil))
    #expect(!TCountdown.shouldComplete(target: a, completedFor: a))
    #expect(TCountdown.shouldComplete(target: b, completedFor: a))
  }

  /// 아주 먼 · 무한한 끝 시각에서도 정수 변환이 앱을 죽이지 않는다
  @Test func hugeAndInfiniteTargetsDoNotTrap() {
    let now = Date(timeIntervalSince1970: 1_800_000_000)
    #expect(TCountdown.remainingMs(target: Date(timeIntervalSince1970: 1.7e18), now: now) == Int(Int.clampLimit))
    #expect(TCountdown.remainingMs(target: Date(timeIntervalSince1970: .infinity), now: now) == Int(Int.clampLimit))
    #expect(TCountdown.remainingMs(target: Date(timeIntervalSince1970: -.infinity), now: now) == -Int(Int.clampLimit))
    #expect(TCountdown.remainingMs(target: Date(timeIntervalSince1970: .nan), now: now) == 0)
    #expect(!TCountdown.format(ms: TCountdown.remainingMs(target: Date(timeIntervalSince1970: 1.7e18), now: now), .long, text: TenseigoMessages.builtin(.ko).ui).isEmpty)
  }
}
