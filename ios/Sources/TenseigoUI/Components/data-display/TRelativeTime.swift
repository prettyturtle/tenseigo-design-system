import SwiftUI

/// 「방금 · 3분 전 · 어제 · 11월 3일」 같은 상대 시간. 1분마다 다시 센다. 날짜 경계는 정한 시간대(기본 Asia/Seoul)로 — 기기 시간대를 쓰지 않는다.
/// 글자 크기 · 색은 감싼 쪽을 따른다(`.tenseigoText(ts.type.caption)` · `ts.colors.textSubtle`).
public struct TRelativeTime: View {
  private let date: Date
  private let timeZone: TimeZone
  @Environment(\.tenseigo) private var ts

  public init(date: Date, timeZone: TimeZone = TRelativeTime.seoul) {
    self.date = date
    self.timeZone = timeZone
  }

  /// 기본 시간대 — 웹 RelativeTime 의 기본값과 같다
  nonisolated public static let seoul = TimeZone(identifier: "Asia/Seoul")!

  public var body: some View {
    // 지금 시각은 TimelineView 가 넘긴다 — 렌더 중에 기기 시계를 읽지 않는다
    TimelineView(.everyMinute) { context in
      let t = ts.messages.ui
      Text(Self.label(date, now: context.date, timeZone: timeZone, text: t))
        .monospacedDigit()
        // 정확한 날짜 · 시각 — 웹 title. 다시 세어도 읽어 주지 않는다(updatesFrequently 를 걸지 않음)
        .help(Self.absoluteDateTime(date, timeZone: timeZone, text: t))
    }
  }

  /// 그 시간대에서 본 날짜 · 시각 조각. key 는 'YYYY-MM-DD'(날짜 비교용), time 은 13:05 — 웹 `zoned` 와 같다
  struct Zoned: Equatable {
    var year: Int
    var month: Int
    var day: Int
    var time: String
    var key: String
  }

  nonisolated static func zoned(_ date: Date, _ timeZone: TimeZone) -> Zoned {
    // 기기 달력이 음력 · 일본력이어도 웹처럼 양력으로
    var calendar = Calendar(identifier: .gregorian)
    calendar.timeZone = timeZone
    let c = calendar.dateComponents([.year, .month, .day, .hour, .minute], from: date)
    let (y, m, d) = (c.year ?? 0, c.month ?? 1, c.day ?? 1)
    return Zoned(year: y, month: m, day: d, time: "\(pad2(c.hour ?? 0)):\(pad2(c.minute ?? 0))", key: key(y, m, d))
  }

  /// 'YYYY-MM-DD' 에서 하루 앞 — 시간대와 상관없는 날짜 셈(UTC 달력)
  nonisolated static func previousDay(_ z: Zoned) -> String {
    var calendar = Calendar(identifier: .gregorian)
    calendar.timeZone = TimeZone(identifier: "UTC")!
    guard let day = calendar.date(from: DateComponents(year: z.year, month: z.month, day: z.day)),
      let prev = calendar.date(byAdding: .day, value: -1, to: day)
    else { return "" }
    let c = calendar.dateComponents([.year, .month, .day], from: prev)
    return key(c.year ?? 0, c.month ?? 1, c.day ?? 1)
  }

  nonisolated static func key(_ y: Int, _ m: Int, _ d: Int) -> String {
    "\(String(format: "%04d", y))-\(pad2(m))-\(pad2(d))"
  }

  nonisolated static func pad2(_ n: Int) -> String { n < 10 ? "0\(n)" : "\(n)" }

  /// 지난 초 — 웹 Math.round 처럼 .5 는 큰 쪽으로
  nonisolated static func secondsBetween(_ at: Date, _ now: Date) -> Int {
    Int(clampingFinite: (now.timeIntervalSince(at) + 0.5).rounded(.down))
  }

  /// 방금 · 12분 전 · 3시간 전 · 2일 전 — 웹 `relativeTime` 과 같다
  nonisolated static func relative(_ at: Date, now: Date, text: TenseigoMessages.UI) -> String {
    let s = secondsBetween(at, now)
    if s < 60 { return text.justNow }
    if s < 3600 { return TenseigoMessages.fill(text.minutesAgo, ["n": s / 60]) }
    if s < 86400 { return TenseigoMessages.fill(text.hoursAgo, ["n": s / 3600]) }
    return TenseigoMessages.fill(text.daysAgo, ["n": s / 86400])
  }

  /// 방금 · 12분 전 · (같은 날) 3시간 전 · 어제 · 11월 3일 · (다른 해) 2025년 11월 3일. 1분 넘게 앞선 시각은 정말 미래이므로 날짜로 — 웹 `relativeLabel` 과 같다
  nonisolated static func label(_ at: Date, now: Date, timeZone: TimeZone, text: TenseigoMessages.UI) -> String {
    let s = secondsBetween(at, now)
    let a = zoned(at, timeZone)
    let n = zoned(now, timeZone)
    if s >= -60 && s < 3600 { return relative(at, now: now, text: text) }
    if s >= 0 && a.key == n.key { return relative(at, now: now, text: text) }
    if a.key == previousDay(n) { return text.yesterday }
    if a.year == n.year { return TenseigoMessages.fill(text.monthDay, ["m": a.month, "d": a.day]) }
    return TenseigoMessages.fill(text.dateYmd, ["y": a.year, "m": a.month, "d": a.day])
  }

  /// 2026년 11월 3일 14:05 — 정확한 시각(웹 `absoluteDateTime`)
  nonisolated static func absoluteDateTime(_ at: Date, timeZone: TimeZone, text: TenseigoMessages.UI) -> String {
    let a = zoned(at, timeZone)
    return TenseigoMessages.fill(text.dateYmdTime, ["y": a.year, "m": a.month, "d": a.day, "time": a.time])
  }
}
