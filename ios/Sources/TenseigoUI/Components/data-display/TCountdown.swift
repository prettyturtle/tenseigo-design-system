import SwiftUI

/// 끝나는 때까지 남은 시간 — 시간 제한 문제 · 이벤트 종료. 표시가 바뀌는 초 경계에 맞춰 째깍이고, 0 이 되면 한 번 알린다.
/// 글자 크기 · 색은 감싼 쪽을 따른다(`.tenseigoText(ts.type.title)`). 매초 읽어 주지 않는다 — 끝났음을 알려야 하면 onComplete 에서 알린다.
public struct TCountdown: View {
  /// clock = 04:59 (한 시간 넘으면 1:02:05) · long = 큰 단위 둘 (2일 3시간 · 4분 5초)
  public enum Format: Sendable, CaseIterable {
    case clock, long
  }

  private let target: Date
  private let format: Format
  private let label: String?
  private let onComplete: (() -> Void)?
  /// 이미 알린 끝 시각 — 화면에서 빠졌다 다시 나타나도 같은 끝을 두 번 알리지 않게
  @State private var completedFor: Date?
  @Environment(\.tenseigo) private var ts

  /// `label` 은 시간 앞에 읽어 주는 말(「남은 시간」 — 화면에는 보이지 않는다). `onComplete` 는 0 이 되는 순간 한 번(target 이 바뀌면 다시 한 번)
  public init(target: Date, format: Format = .clock, label: String? = nil, onComplete: (() -> Void)? = nil) {
    self.target = target
    self.format = format
    self.label = label
    self.onComplete = onComplete
  }

  public var body: some View {
    // 지금 시각은 TimelineView 가 넘긴다 — 렌더 중에 기기 시계를 읽지 않는다
    TimelineView(CountdownSchedule(target: target)) { context in
      let ms = Self.remainingMs(target: target, now: context.date)
      let shown = Self.format(ms: ms, format, text: ts.messages.ui)
      // 「00:25」 는 읽으면 숫자 나열이라 말로 읽는 꼴(25초)로 들려준다
      let spoken = Self.format(ms: ms, .long, text: ts.messages.ui)
      Text(shown)
        .monospacedDigit()
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(label.map { "\($0) \(spoken)" } ?? spoken)
        .accessibilityAddTraits(.updatesFrequently)
    }
    // 끝나는 때가 바뀌면 째깍임 일정을 새로 — 앞 일정은 앞 끝에서 멈춰 다시 시작한 시간이 00:00 에 멈춰 있을 수 있다
    .id(target)
    .task(id: target) {
      // .task 는 다시 나타날 때마다 새로 돈다 — 이미 알린 끝이면 건너뛴다
      guard Self.shouldComplete(target: target, completedFor: completedFor) else { return }
      // 끝나는 순간을 기다렸다 한 번 — 이미 지났으면 바로(웹도 처음 뜰 때 끝나 있으면 한 번 부른다)
      let left = Self.remainingMs(target: target, now: .now)
      if left > 0 {
        do { try await Task.sleep(for: .milliseconds(left)) } catch { return }
      }
      completedFor = target
      onComplete?()
    }
  }

  /// 남은 ms — 정수 ms 로 맞춘다(Date 빼기의 부동소수 찌꺼기로 30초가 30.000001 이 되어 31 로 올리지 않게)
  nonisolated static func remainingMs(target: Date, now: Date) -> Int {
    Int(clampingFinite: (target.timeIntervalSince(now) * 1000).rounded())
  }

  /// 끝을 알릴 차례인가 — 같은 target 은 한 번만, target 이 바뀌면 다시 한 번
  nonisolated static func shouldComplete(target: Date, completedFor: Date?) -> Bool {
    completedFor != target
  }

  struct Parts: Equatable {
    var days: Int
    var hours: Int
    var minutes: Int
    var seconds: Int
    var totalSeconds: Int
  }

  /// 남은 ms 를 일 · 시 · 분 · 초로. 초는 올림이라 「00:00」 은 정말 끝났을 때만 — 웹 `remainingParts` 와 같다
  nonisolated static func parts(ms: Int) -> Parts {
    let total = max(0, Int((Double(ms) / 1000).rounded(.up)))
    return Parts(days: total / 86400, hours: total / 3600 % 24, minutes: total / 60 % 60, seconds: total % 60, totalSeconds: total)
  }

  /// clock = 분:초 (한 시간 넘으면 시:분:초, 일도 시로 센다) · long = 큰 단위 둘 — 웹 `formatCountdown` 과 같다
  nonisolated static func format(ms: Int, _ format: Format, text: TenseigoMessages.UI) -> String {
    let p = parts(ms: ms)
    switch format {
    case .clock: return clock(totalSeconds: p.totalSeconds, text: text)
    case .long:
      if p.days > 0 { return TenseigoMessages.fill(text.countdownDays, ["d": p.days, "h": p.hours]) }
      if p.hours > 0 { return TenseigoMessages.fill(text.countdownHours, ["h": p.hours, "m": p.minutes]) }
      if p.minutes > 0 { return TenseigoMessages.fill(text.countdownMinutes, ["m": p.minutes, "s": p.seconds]) }
      return TenseigoMessages.fill(text.countdownSeconds, ["s": p.seconds])
    }
  }

  /// 시계 글자 — 남은 시간(TCountdown)과 지난 시간(TStopwatch)이 같은 틀을 쓴다(웹 `formatClock`).
  /// 65 → 01:05 · 3725 → 1:02:05. tenths(0–9)를 주면 01:05.4
  nonisolated static func clock(totalSeconds: Int, text: TenseigoMessages.UI, tenths: Int? = nil) -> String {
    let h = totalSeconds / 3600
    let m = pad2(totalSeconds / 60 % 60)
    let s = tenths.map { "\(pad2(totalSeconds % 60)).\($0)" } ?? pad2(totalSeconds % 60)
    return h > 0 ? TenseigoMessages.fill(text.countdownClockHours, ["h": h, "m": m, "s": s]) : TenseigoMessages.fill(text.countdownClock, ["m": m, "s": s])
  }

  nonisolated static func pad2(_ n: Int) -> String { n < 10 ? "0\(n)" : "\(n)" }

  /// 표시가 바뀌는 다음 초 경계까지의 ms. 끝났으면 0 — 웹 `nextTickDelay` 와 같다
  nonisolated static func nextTickDelay(ms: Int) -> Int {
    guard ms > 0 else { return 0 }
    let rest = ms % 1000
    return rest == 0 ? 1000 : rest
  }
}

/// 남은 초가 바뀌는 경계(끝나는 때에서 정수 초 앞)마다, 끝나면 멈춘다
struct CountdownSchedule: TimelineSchedule {
  let target: Date

  func entries(from start: Date, mode: TimelineScheduleMode) -> some Sequence<Date> {
    sequence(first: start) { date in
      let delay = TCountdown.nextTickDelay(ms: TCountdown.remainingMs(target: target, now: date))
      return delay == 0 ? nil : date.addingTimeInterval(Double(delay) / 1000)
    }
  }
}
