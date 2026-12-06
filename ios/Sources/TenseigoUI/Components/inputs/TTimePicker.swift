import SwiftUI

/// 시각 고르기(매일 학습 알림 시간 등) — 입력칸 모양의 버튼을 누르면 칸에 붙어 바퀴(TWheelPicker)가 열린다.
/// 값은 'HH:mm'(24시간 글자, 시간대와 무관한 하루 안의 시각). 바퀴를 굴리면 바로 값이 바뀌고 「확인」으로 닫는다.
/// 칸 글자는 사전의 틀(오전 7:30 · 午前7:30)로 그리고 기기 언어 · 시간대를 쓰지 않는다.
public struct TTimePicker: View {
  /// h12: 오전 · 오후 · 시 · 분 · h24: 시 · 분
  public enum HourCycle: Sendable, CaseIterable {
    case h12, h24
  }

  private let label: String
  private let external: Binding<String>?
  private let hourCycle: HourCycle
  private let minuteStep: Int
  private let placeholder: String?
  private let help: String?
  private let reserveHelp: Bool
  private let status: TFieldStatus
  private let hideLabel: Bool
  @State private var own: String
  @State private var open = false
  /// 읽기 초점이 칸 단추에 있다 — 고르고 닫힌 뒤 세운 오류도 읽어 준다(열려 있을 때만 알리면 놓친다)
  @AccessibilityFocusState private var triggerFocused: Bool
  @Environment(\.tenseigo) private var ts
  @Environment(\.isEnabled) private var isEnabled

  /// `minuteStep` 은 분 간격(5 면 00 · 05 · 10 …)
  public init(_ label: String, value: Binding<String>? = nil, defaultValue: String = "", hourCycle: HourCycle = .h12, minuteStep: Int = 1, placeholder: String? = nil, help: String? = nil, reserveHelp: Bool = true, status: TFieldStatus = .default, hideLabel: Bool = false) {
    self.label = label
    external = value
    _own = State(initialValue: defaultValue)
    self.hourCycle = hourCycle
    self.minuteStep = Swift.max(1, minuteStep)
    self.placeholder = placeholder
    self.help = help
    self.reserveHelp = reserveHelp
    self.status = status
    self.hideLabel = hideLabel
  }

  private var value: String { external?.wrappedValue ?? own }

  private func set(_ v: String) {
    if let external { external.wrappedValue = v } else { own = v }
  }

  public var body: some View {
    let t = ts.messages.ui
    let shown = Self.parse(value) == nil ? "" : value
    let wheel = Self.toWheel(shown, hourCycle, minuteStep)
    TFieldFrame(label, hideLabel: hideLabel, status: status, result: nil, help: help, aside: nil, reserveHelp: reserveHelp, disabled: !isEnabled, describesItself: true, content:
      TPopover(placement: .bottom, align: .start, label: TenseigoMessages.fill(t.timePickerOf, ["label": label]), isPresented: $open) { close in
        VStack(alignment: .trailing, spacing: TenseigoSpace.s3) {
          TWheelPicker(label, columns: Self.columns(t, hourCycle, minuteStep), value: Binding(get: { wheel }, set: { set(Self.fromWheel($0, hourCycle)) }))
          TButton(t.ok, size: .sm) {
            // 바퀴를 건드리지 않고 확인하면 보이던 시각으로 정한다
            if shown.isEmpty { set(Self.fromWheel(wheel, hourCycle)) }
            close()
          }
        }
        .padding(TenseigoSpace.s3)
      } trigger: { toggle, _ in
        FieldTrigger(label: label, value: shown.isEmpty ? nil : Self.format(shown, t, hourCycle), placeholder: placeholder ?? t.timePlaceholder, icon: .clock, status: status, open: open, help: help, lines: nil, action: toggle)
          .accessibilityFocused($triggerFocused)
      }
      .attachedToField(), announces: open || triggerFocused
    )
  }

  // MARK: 규칙 — 웹 TimePicker 와 같다

  /// 'HH:mm'(00:00 ~ 23:59)만
  nonisolated static func parse(_ s: String?) -> (h: Int, m: Int)? {
    guard let s, let x = s.wholeMatch(of: #/([01]\d|2[0-3]):([0-5]\d)/#), let h = Int(x.1), let m = Int(x.2) else { return nil }
    return (h, m)
  }

  /// 12시간은 「오전 7:30」, 24시간은 「07:30」 — 사전의 틀
  nonisolated static func format(_ value: String, _ t: TenseigoMessages.UI, _ cycle: HourCycle) -> String {
    guard let p = parse(value) else { return "" }
    if cycle == .h24 { return "\(CalendarDay.pad2(p.h)):\(CalendarDay.pad2(p.m))" }
    return TenseigoMessages.fill(t.time12, ["ampm": p.h < 12 ? t.am : t.pm, "h": p.h % 12 == 0 ? 12 : p.h % 12, "mm": CalendarDay.pad2(p.m)])
  }

  /// 'HH:mm' → 바퀴 열 값. 12시간은 [am|pm, 시(1~12), 분], 24시간은 [시, 분]. 분 간격에 맞지 않는 분은 아래 칸으로
  nonisolated static func toWheel(_ value: String, _ cycle: HourCycle, _ step: Int) -> [String] {
    let p = parse(value) ?? (0, 0)
    let mm = String(p.m / step * step)
    return cycle == .h24 ? [String(p.h), mm] : [p.h < 12 ? "am" : "pm", String(p.h % 12 == 0 ? 12 : p.h % 12), mm]
  }

  /// 바퀴 열 값 → 'HH:mm'
  nonisolated static func fromWheel(_ v: [String], _ cycle: HourCycle) -> String {
    let n = { (i: Int) in v.indices.contains(i) ? Int(v[i]) ?? 0 : 0 }
    if cycle == .h24 { return "\(CalendarDay.pad2(n(0))):\(CalendarDay.pad2(n(1)))" }
    let h = n(1) % 12 + (v.first == "pm" ? 12 : 0)
    return "\(CalendarDay.pad2(h)):\(CalendarDay.pad2(n(2)))"
  }

  nonisolated static func columns(_ t: TenseigoMessages.UI, _ cycle: HourCycle, _ step: Int) -> [TWheelPicker.Column] {
    let minutes = TWheelPicker.Column(id: "minute", label: t.minuteColumn, options: stride(from: 0, to: 60, by: step).map { .init(value: String($0), label: CalendarDay.pad2($0)) })
    if cycle == .h24 {
      return [TWheelPicker.Column(id: "hour", label: t.hourColumn, options: (0..<24).map { .init(value: String($0), label: CalendarDay.pad2($0)) }), minutes]
    }
    return [
      TWheelPicker.Column(id: "meridiem", label: t.meridiemColumn, options: [.init(value: "am", label: t.am), .init(value: "pm", label: t.pm)]),
      // 12 부터 — 자정(오전 12시)에서 시작해 시간 순서대로 내려간다
      TWheelPicker.Column(id: "hour", label: t.hourColumn, options: [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map { .init(value: String($0), label: String($0)) }),
      minutes,
    ]
  }
}
