import Foundation
import Testing
@testable import TenseigoUI

// 기대 글자는 웹 relativeLabel · absoluteDateTime 이 같은 입력에서 내는 글자다(지금 = 서울 2026-11-27 14:00)
@Suite struct RelativeTime {
  static func d(_ s: String) -> Date {
    try! Date(s, strategy: Date.ISO8601FormatStyle(includingFractionalSeconds: s.contains(".")))
  }

  static let now = d("2026-11-27T05:00:00Z")
  static let ats = [
    "2026-11-27T04:59:31Z", "2026-11-27T04:59:29.500Z", "2026-11-27T04:48:00Z", "2026-11-27T02:00:00Z", "2026-11-26T15:00:00Z", "2026-11-26T14:59:00Z",
    "2026-11-03T00:00:00Z", "2025-12-31T14:59:00Z", "2025-12-31T15:00:00Z", "2026-11-27T05:00:59Z", "2026-11-27T05:01:01Z", "2026-11-28T05:00:00Z",
  ].map(d)
  static let la = TimeZone(identifier: "America/Los_Angeles")!

  static func labels(_ language: TenseigoLanguage, _ zone: TimeZone) -> [String] {
    ats.map { TRelativeTime.label($0, now: now, timeZone: zone, text: TenseigoMessages.builtin(language).ui) }
  }

  @Test func koreanLabelsMatchTheWeb() {
    #expect(Self.labels(.ko, TRelativeTime.seoul) == ["방금", "방금", "12분 전", "3시간 전", "14시간 전", "어제", "11월 3일", "2025년 12월 31일", "1월 1일", "방금", "11월 27일", "11월 28일"])
  }

  @Test func japaneseLabelsMatchTheWeb() {
    #expect(Self.labels(.ja, TRelativeTime.seoul) == ["たった今", "たった今", "12分前", "3時間前", "14時間前", "昨日", "11月3日", "2025年12月31日", "1月1日", "たった今", "11月27日", "11月28日"])
  }

  @Test func dayBoundariesFollowTheGivenTimeZone() {
    #expect(Self.labels(.ko, Self.la) == ["방금", "방금", "12분 전", "3시간 전", "14시간 전", "14시간 전", "11월 2일", "2025년 12월 31일", "2025년 12월 31일", "방금", "11월 26일", "11월 27일"])
    #expect(Self.labels(.ja, Self.la) == ["たった今", "たった今", "12分前", "3時間前", "14時間前", "14時間前", "11月2日", "2025年12月31日", "2025年12月31日", "たった今", "11月26日", "11月27日"])
  }

  @Test func exactDateTimeLikeTheWebTitle() {
    let at = Self.d("2026-11-03T05:05:00Z")
    #expect(TRelativeTime.absoluteDateTime(at, timeZone: TRelativeTime.seoul, text: TenseigoMessages.builtin(.ko).ui) == "2026년 11월 3일 14:05")
    #expect(TRelativeTime.absoluteDateTime(at, timeZone: TRelativeTime.seoul, text: TenseigoMessages.builtin(.ja).ui) == "2026年11月3日 14:05")
  }

  @Test func secondsRoundHalfUpLikeMathRound() {
    let at = Self.d("2026-11-27T05:00:00Z")
    #expect(TRelativeTime.secondsBetween(at, at.addingTimeInterval(59.5)) == 60)
    #expect(TRelativeTime.secondsBetween(at, at.addingTimeInterval(-0.5)) == 0)
    #expect(TRelativeTime.secondsBetween(at, at.addingTimeInterval(-60.5)) == -60)
  }

  @Test func previousDayCrossesMonthAndYear() {
    #expect(TRelativeTime.previousDay(TRelativeTime.zoned(Self.d("2026-03-01T03:00:00Z"), TRelativeTime.seoul)) == "2026-02-28")
    #expect(TRelativeTime.previousDay(TRelativeTime.zoned(Self.d("2026-01-01T03:00:00Z"), TRelativeTime.seoul)) == "2025-12-31")
  }
}

@Suite struct RelativeTimeExtremes {
  /// 아주 먼 · 무한한 시각에서도 정수 변환이 앱을 죽이지 않는다
  @Test func hugeAndInfiniteDatesDoNotTrap() {
    let now = Date(timeIntervalSince1970: 1_800_000_000)
    #expect(TRelativeTime.secondsBetween(Date(timeIntervalSince1970: -1.7e18), now) == Int(Int.clampLimit))
    #expect(TRelativeTime.secondsBetween(Date(timeIntervalSince1970: 1.7e18), now) == -Int(Int.clampLimit))
    #expect(TRelativeTime.secondsBetween(Date(timeIntervalSince1970: .infinity), now) == -Int(Int.clampLimit))
    #expect(TRelativeTime.secondsBetween(Date(timeIntervalSince1970: .nan), now) == 0)
    let t = TenseigoMessages.builtin(.ko).ui
    #expect(!TRelativeTime.relative(Date(timeIntervalSince1970: -1.7e18), now: now, text: t).isEmpty)
  }
}
