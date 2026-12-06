import SwiftUI

/// 날짜 고르기 — 입력칸 모양의 버튼을 누르면 칸에 붙어 달력(TPopover)이 열린다. 달력은 늘 6주를 그려 달을 넘겨도 높이가 같다.
/// 값은 단위마다 글자 — day 'YYYY-MM-DD' · week 그 주 일요일 'YYYY-MM-DD' · month 'YYYY-MM' · year 'YYYY'. 고르면 선택 진동과 함께 닫힌다.
public struct TDatePicker: View {
  /// 고르는 단위 — week 는 날을 누르면 그 주(일~토), month 는 한 해 12달 격자, year 는 12해 격자
  public enum Granularity: Sendable, CaseIterable {
    case day, week, month, year
  }

  private let label: String
  private let granularity: Granularity
  private let external: Binding<String>?
  private let min: String?
  private let max: String?
  private let placeholder: String?
  private let help: String?
  private let reserveHelp: Bool
  private let status: TFieldStatus
  private let hideLabel: Bool
  @State private var own: String
  @State private var open = false
  /// 읽기 초점이 칸 단추에 있다 — 고르고 닫힌 뒤 세운 오류도 읽어 준다(열려 있을 때만 알리면 놓친다)
  @AccessibilityFocusState private var triggerFocused: Bool
  @State private var focus = CalendarDay(year: 2000, month: 1, day: 1)
  @State private var today: CalendarDay?
  @State private var picks = 0
  @Environment(\.tenseigo) private var ts
  @Environment(\.isEnabled) private var isEnabled

  /// `min` · `max` 는 고를 수 있는 처음 · 마지막 — 값과 같은 모양이나 'YYYY-MM-DD' 로 준다
  public init(_ label: String, granularity: Granularity = .day, value: Binding<String>? = nil, defaultValue: String = "", min: String? = nil, max: String? = nil, placeholder: String? = nil, help: String? = nil, reserveHelp: Bool = true, status: TFieldStatus = .default, hideLabel: Bool = false) {
    self.label = label
    self.granularity = granularity
    external = value
    _own = State(initialValue: defaultValue)
    self.min = min
    self.max = max
    self.placeholder = placeholder
    self.help = help
    self.reserveHelp = reserveHelp
    self.status = status
    self.hideLabel = hideLabel
  }

  private var value: String { external?.wrappedValue ?? own }

  public var body: some View {
    let t = ts.messages.ui
    let selected = Self.periodDay(value, granularity)
    let shown = selected == nil ? nil : Self.formatPeriod(value, granularity, t)
    TFieldFrame(label, hideLabel: hideLabel, status: status, result: nil, help: help, aside: nil, reserveHelp: reserveHelp, disabled: !isEnabled, describesItself: true, content:
      TPopover(placement: .bottom, align: .start, label: TenseigoMessages.fill(t.calendarOf, ["label": label]), isPresented: $open) { close in
        panel(selected: selected, close: close)
          .padding(TenseigoSpace.s3)
      } trigger: { toggle, _ in
        FieldTrigger(label: label, value: shown, placeholder: placeholder ?? Self.placeholder(granularity, t), icon: .calendarDays, status: status, open: open, help: help, lines: nil, action: toggle)
          .accessibilityFocused($triggerFocused)
      }
      .attachedToField(), announces: open || triggerFocused
    )
    .tenseigoHaptic(.selection, trigger: picks)
    .onChange(of: open) { _, now in
      guard now else { return }
      // 열릴 때 고른 날(없으면 오늘)로 — 오늘은 화면이 뜬 뒤에만 읽는다
      let device = CalendarDay(date: .now, timeZone: .current)
      today = device
      focus = clamp(selected ?? device)
    }
  }

  @ViewBuilder
  private func panel(selected: CalendarDay?, close: @escaping () -> Void) -> some View {
    switch granularity {
    case .day, .week:
      let week = granularity == .week ? selected.map { $0...$0.adding(days: 6) } : nil
      CalendarMonthView(
        focus: focus, selected: selected, today: today, range: week,
        isDisabled: { TCalendar.outOfRange($0, min: CalendarDay(key: min), max: CalendarDay(key: max)) },
        onPick: { pick($0, close: close) },
        onMonth: { focus = clamp(focus.adding(months: $0)) }
      )
    case .month, .year:
      PeriodGrid(granularity: granularity, focus: focus, selected: selected == nil ? nil : value, today: today, isOut: periodOut, onPick: { pick($0, close: close) }) { n in
        focus = focus.adding(months: n * (granularity == .year ? 144 : 12))
      }
    }
  }

  private func pick(_ d: CalendarDay, close: () -> Void) {
    guard Self.canPick(d, granularity, min: min, max: max) else { return }
    let key = Self.periodKey(d, granularity)
    picks += 1
    if let external { external.wrappedValue = key } else { own = key }
    close()
  }

  /// 월 · 연 · 주 · 날 값을 min · max 의 앞자리와 견준다(웹과 같다 — min 을 'YYYY-MM-DD' 로 줘도 된다)
  private func periodOut(_ key: String) -> Bool {
    Self.isOut(key, min: min, max: max)
  }

  private func clamp(_ d: CalendarDay) -> CalendarDay {
    guard granularity == .day || granularity == .week else { return d }
    if let lo = CalendarDay(key: min), d < lo { return lo }
    if let hi = CalendarDay(key: max), d > hi { return hi }
    return d
  }

  // MARK: 규칙 — 웹 DatePicker 와 같다

  /// 고를 수 있나 — 날 · 주는 누른 날짜로(주 첫 일요일로 견주면 min 이 주 가운데일 때 그 주를 통째로 막는다), 월 · 연은 기간 값으로
  nonisolated static func canPick(_ d: CalendarDay, _ g: Granularity, min: String?, max: String?) -> Bool {
    switch g {
    case .day, .week: !TCalendar.outOfRange(d, min: CalendarDay(key: min), max: CalendarDay(key: max))
    case .month, .year: !isOut(periodKey(d, g), min: min, max: max)
    }
  }

  nonisolated static func isOut(_ key: String, min: String?, max: String?) -> Bool {
    (min.map { key < String($0.prefix(key.count)) } ?? false) || (max.map { key > String($0.prefix(key.count)) } ?? false)
  }

  /// 그 주의 일요일
  nonisolated static func weekStart(_ d: CalendarDay) -> CalendarDay { d.adding(days: -d.weekday) }

  /// 날짜를 단위의 값으로
  nonisolated static func periodKey(_ d: CalendarDay, _ g: Granularity) -> String {
    switch g {
    case .year: String(format: "%04d", d.year)
    case .month: String(d.key.prefix(7))
    case .week: weekStart(d).key
    case .day: d.key
    }
  }

  /// 단위의 값을 그 기간의 첫날로. 모양이 틀리면 nil
  nonisolated static func periodDay(_ value: String?, _ g: Granularity) -> CalendarDay? {
    guard let value, !value.isEmpty else { return nil }
    switch g {
    case .year:
      guard value.wholeMatch(of: #/\d{4}/#) != nil, let y = Int(value) else { return nil }
      return CalendarDay(year: y, month: 1, day: 1)
    case .month:
      guard let m = value.wholeMatch(of: #/(\d{4})-(\d{2})/#), let y = Int(m.1), let mo = Int(m.2), (1...12).contains(mo) else { return nil }
      return CalendarDay(year: y, month: mo, day: 1)
    case .day, .week:
      return CalendarDay(key: value)
    }
  }

  /// 칸에 보일 글자 — 주는 「2026년 11월 22일 ~ 11월 28일」 (웹 `formatPeriod`)
  nonisolated static func formatPeriod(_ value: String, _ g: Granularity, _ t: TenseigoMessages.UI) -> String {
    guard let d = periodDay(value, g) else { return "" }
    switch g {
    case .year: return TenseigoMessages.fill(t.yearName, ["y": d.year])
    case .month: return TenseigoMessages.fill(t.yearMonth, ["y": d.year, "m": d.month])
    case .day: return d.fullName(t)
    case .week:
      let end = d.adding(days: 6)
      return TenseigoMessages.fill(t.weekRange, [
        "start": TenseigoMessages.fill(t.dateYmd, ["y": d.year, "m": d.month, "d": d.day]),
        "end": TenseigoMessages.fill(t.monthDay, ["m": end.month, "d": end.day]),
      ])
    }
  }

  nonisolated static func placeholder(_ g: Granularity, _ t: TenseigoMessages.UI) -> String {
    switch g {
    case .day: t.datePlaceholder
    case .week: t.weekPlaceholder
    case .month: t.monthPlaceholder
    case .year: t.yearPlaceholder
    }
  }
}

/// 월(한 해 12달) · 연(12해) 3열 격자 — 달력과 같은 머리(제목 + 이전 · 다음)와 같은 동그라미 칸. 폭은 달력(7칸)과 같다
private struct PeriodGrid: View {
  let granularity: TDatePicker.Granularity
  let focus: CalendarDay
  let selected: String?
  let today: CalendarDay?
  let isOut: (String) -> Bool
  let onPick: (CalendarDay) -> Void
  let onPage: (Int) -> Void
  @Environment(\.tenseigo) private var ts

  var body: some View {
    let t = ts.messages.ui
    let years = granularity == .year
    let start = years ? focus.year - focus.year % 12 : focus.year
    let cells = (0..<12).map { years ? CalendarDay(year: start + $0, month: 1, day: 1) : CalendarDay(year: focus.year, month: $0 + 1, day: 1) }
    let title = years ? TenseigoMessages.fill(t.yearSpan, ["a": start, "b": start + 11]) : TenseigoMessages.fill(t.yearName, ["y": focus.year])
    let todayKey = today.map { TDatePicker.periodKey($0, granularity) }
    VStack(spacing: TenseigoSpace.s1) {
      HStack(spacing: TenseigoSpace.s2) {
        Text(title).tenseigoText(ts.type.label).foregroundStyle(ts.colors.text)
          .frame(maxWidth: .infinity, alignment: .leading)
          .padding(.leading, TenseigoSpace.s2)
          .accessibilityAddTraits(.isHeader)
        TIconButton(years ? TenseigoMessages.fill(t.prevYears, ["n": 12]) : t.prevYear, icon: .chevronLeft, size: .sm) { onPage(-1) }
        TIconButton(years ? TenseigoMessages.fill(t.nextYears, ["n": 12]) : t.nextYear, icon: .chevronRight, size: .sm) { onPage(1) }
      }
      LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: 0), count: 3), spacing: TenseigoSpace.s1) {
        ForEach(cells, id: \.self) { d in
          let key = TDatePicker.periodKey(d, granularity)
          let isSelected = key == selected
          let off = isOut(key)
          Button { onPick(d) } label: {
            Text(years ? "\(d.year)" : TenseigoMessages.fill(t.monthName, ["m": d.month]))
              .monospacedDigit()
              .tenseigoText(ts.type.label, weight: isSelected ? .semibold : .regular)
              .foregroundStyle(isSelected ? ts.colors.onAccent : ts.colors.text)
              .frame(maxWidth: .infinity, minHeight: TenseigoSize.touch)
              .background { if isSelected { Capsule().fill(ts.colors.accentStrong) } }
              .overlay { if key == todayKey && !isSelected { Capsule().strokeBorder(ts.colors.accentStrong, lineWidth: 1) } }
              .contentShape(Capsule())
          }
          .buttonStyle(TPressStyle(shape: Capsule()))
          .disabled(off)
          .opacity(off ? TenseigoState.disabled : 1)
          .tenseigoFocusRing(cornerRadius: TenseigoRadius.full)
          .accessibilityLabel(TDatePicker.formatPeriod(key, granularity, t))
          .accessibilityAddTraits(isSelected ? .isSelected : [])
        }
      }
    }
    .frame(width: TenseigoSize.touch * 7)
  }
}

/// 입력칸 모양의 여는 버튼 — TDatePicker · TTimePicker · TCascader · TTreeSelect 가 같은 칸을 쓴다. 읽기는 「라벨, 고른 값, 펼쳐짐 · 접힘」(웹 aria-expanded).
/// TPopover 안에서는 두 인자 트리거(`{ toggle, _ in }`)로 — 한 인자 꼴은 TPopover 가 열림만 값에 덮어 고른 값이 읽히지 않는다
struct FieldTrigger: View {
  let label: String
  let value: String?
  let placeholder: String
  let icon: TIcon.Name
  let status: TFieldStatus
  let open: Bool
  let help: String?
  /// 값 글자 줄 수 — 기본은 한 줄 말줄임(TreeSelect 계약). 계약이 줄 수를 정하지 않은 DatePicker · TimePicker 는 nil(큰 글자에서 줄을 바꿔 상자가 자란다)
  var lines: Int? = 1
  let action: () -> Void
  @Environment(\.tenseigo) private var ts

  var body: some View {
    Button(action: action) {
      HStack(spacing: TenseigoSpace.s2) {
        Text(value ?? placeholder)
          .monospacedDigit()
          .tenseigoText(ts.type.body)
          .foregroundStyle(value == nil ? ts.colors.textSubtle : ts.colors.text)
          .lineLimit(lines)
          .frame(maxWidth: .infinity, alignment: .leading)
        TIcon(icon, size: .md).foregroundStyle(ts.colors.textMuted)
      }
      // 여러 줄로 자랄 수 있는 칸만 — 자랐을 때 상자 끝에 글자가 붙지 않게(한 줄은 상자 최소 높이 48 · 백오피스 36 안이라 기본 모양은 그대로)
      .padding(.vertical, lines == nil ? TenseigoSpace.s1 : 0)
      .padding(.horizontal, TenseigoComponent.TextField.paddingX(ts.density))
      .modifier(FieldBox(status: status, focused: open))
      .contentShape(Rectangle())
    }
    .buttonStyle(.plain)
    .accessibilityLabel(label)
    .accessibilityValue("\(value ?? placeholder), \(TAccordion.stateText(open: open, ts.messages.ui))")
    .accessibilityHint(help ?? "")
  }
}
