import SwiftUI

/// 세어 올라가는 시간 — 시작 · 일시 정지 · 초기화. 표시가 바뀌는 경계(1초 · 0.1초)마다 째깍이고, 매번 읽어 주지 않는다.
/// 글자 크기 · 색은 감싼 쪽을 따른다(`.tenseigoText(ts.type.title)`). 지난 시간은 기기 시계가 아니라 ContinuousClock 차이로 센다.
public struct TStopwatch: View {
  /// clock = 01:05 · tenths = 01:05.4 (한 시간 넘으면 1:02:05)
  public enum Format: Sendable, CaseIterable {
    case clock, tenths
  }

  private let runningBinding: Binding<Bool>?
  private let format: Format
  private let controls: Bool
  private let label: String?
  private let onTick: ((Duration) -> Void)?
  private let onReset: (() -> Void)?
  @State private var ownRunning: Bool
  /// 멈춘 구간까지 쌓인 ms · 지금 구간이 시작된 때(멈춰 있으면 nil) · 보이는 ms
  @State private var base = 0
  @State private var since: ContinuousClock.Instant?
  @State private var elapsed = 0
  @Environment(\.tenseigo) private var ts

  /// 부품이 가는 중인지를 스스로 가진다. `controls` 가 false 면 시간만 — 그때는 `init(running:)` 으로 부모가 조절한다
  public init(defaultRunning: Bool = false, format: Format = .clock, controls: Bool = true, label: String? = nil, onTick: ((Duration) -> Void)? = nil, onReset: (() -> Void)? = nil) {
    self.init(binding: nil, defaultRunning: defaultRunning, format: format, controls: controls, label: label, onTick: onTick, onReset: onReset)
  }

  /// 가는 중인지를 부모가 가진다(말하기 연습처럼 다른 버튼이 시작 · 끝을 정할 때). `label` 은 시간 앞에 읽어 주는 말(화면에는 보이지 않는다)
  public init(running: Binding<Bool>, format: Format = .clock, controls: Bool = true, label: String? = nil, onTick: ((Duration) -> Void)? = nil, onReset: (() -> Void)? = nil) {
    self.init(binding: running, defaultRunning: false, format: format, controls: controls, label: label, onTick: onTick, onReset: onReset)
  }

  private init(binding: Binding<Bool>?, defaultRunning: Bool, format: Format, controls: Bool, label: String?, onTick: ((Duration) -> Void)?, onReset: (() -> Void)?) {
    runningBinding = binding
    _ownRunning = State(initialValue: defaultRunning)
    self.format = format
    self.controls = controls
    self.label = label
    self.onTick = onTick
    self.onReset = onReset
  }

  private var running: Bool { runningBinding?.wrappedValue ?? ownRunning }

  private func setRunning(_ value: Bool) {
    if let runningBinding { runningBinding.wrappedValue = value } else { ownRunning = value }
  }

  public var body: some View {
    let t = ts.messages.ui
    let shown = Self.format(ms: elapsed, format, text: t)
    let spoken = Self.spoken(ms: elapsed, text: t)
    HStack(spacing: TenseigoSpace.s3) {
      Text(shown)
        .monospacedDigit()
        .accessibilityLabel(label.map { "\($0) \(spoken)" } ?? spoken)
        .accessibilityAddTraits(.updatesFrequently)
      if controls {
        HStack(spacing: TenseigoSpace.s2) {
          // 시작 · 일시 정지는 한 버튼의 이름이 바뀐다(눌림 상태를 함께 쓰지 않음)
          TIconButton(running ? t.stopwatchPause : t.stopwatchStart, icon: running ? .pause : .play, variant: .tonal) { setRunning(!running) }
          TIconButton(t.stopwatchReset, icon: .rotateCcw, variant: .ghost, action: reset)
            .disabled(elapsed == 0)
        }
      }
    }
    // 가는 중이 바뀌는 때(버튼 · 부모)에 구간을 열고 닫는다 — 렌더 중에는 시계를 읽지 않는다
    .onChange(of: running, initial: true) { _, isRunning in
      if isRunning {
        if since == nil { since = .now }
      } else if let start = since {
        base += Self.ms(start.duration(to: .now))
        since = nil
        elapsed = base
      }
    }
    .task(id: Tick(since: since, format: format)) {
      guard let since else { return }
      let start = base
      while true {
        let delay = Self.nextDelay(ms: start + Self.ms(since.duration(to: .now)), format)
        do { try await Task.sleep(for: .milliseconds(delay)) } catch { return }
        let at = start + Self.ms(since.duration(to: .now))
        elapsed = at
        onTick?(.milliseconds(at))
      }
    }
  }

  private func reset() {
    base = 0
    since = running ? .now : nil
    elapsed = 0
    onTick?(.zero)
    onReset?()
  }

  private struct Tick: Equatable {
    let since: ContinuousClock.Instant?
    let format: Format
  }

  nonisolated static func ms(_ d: Duration) -> Int {
    let (seconds, attoseconds) = d.components
    return Int(seconds) * 1000 + Int(attoseconds / 1_000_000_000_000_000)
  }

  /// 지난 시간 글자. 내림이라 1초가 다 차야 01 — 웹 `formatStopwatch` 와 같다
  nonisolated static func format(ms: Int, _ format: Format, text: TenseigoMessages.UI) -> String {
    let tenths = max(0, ms) / 100
    return TCountdown.clock(totalSeconds: tenths / 10, text: text, tenths: format == .tenths ? tenths % 10 : nil)
  }

  /// 읽어 주는 지난 시간 — 「1분 5초」처럼 말로(시계 글자 01:05.4 는 숫자 나열로 읽힌다). 0.1초 자리는 읽지 않는다
  nonisolated static func spoken(ms: Int, text: TenseigoMessages.UI) -> String {
    TCountdown.format(ms: max(0, ms) / 1000 * 1000, .long, text: text)
  }

  /// 표시가 바뀌는 다음 경계까지의 ms — 웹 `nextStopwatchDelay` 와 같다
  nonisolated static func nextDelay(ms: Int, _ format: Format) -> Int {
    let step = format == .tenths ? 100 : 1000
    return step - max(0, ms) % step
  }
}
