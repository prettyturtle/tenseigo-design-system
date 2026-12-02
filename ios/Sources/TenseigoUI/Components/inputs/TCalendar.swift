import SwiftUI

/// 달력의 하루 — 시간대와 무관한 연 · 월 · 일('YYYY-MM-DD'). 세 플랫폼이 같은 글자 값을 주고받는다(웹 lib/dates 와 같은 셈)
struct CalendarDay: Hashable, Comparable, Sendable {
  let year: Int
  let month: Int
  let day: Int

  /// 날짜 셈은 UTC 양력으로 — 기기 달력 · 시간대가 끼어들지 않게
  static let gregorian: Calendar = {
    var c = Calendar(identifier: .gregorian)
    c.timeZone = TimeZone(identifier: "UTC")!
    return c
  }()

  init(year: Int, month: Int, day: Int) {
    self.year = year
    self.month = month
    self.day = day
  }

  /// 'YYYY-MM-DD' — 없는 날(2월 30일) · 틀린 모양은 nil
  init?(key: String?) {
    guard let key, let m = key.wholeMatch(of: #/(\d{4})-(\d{2})-(\d{2})/#), let y = Int(m.1), let mo = Int(m.2), let d = Int(m.3) else { return nil }
    let made = CalendarDay(year: y, month: mo, day: d)
    guard CalendarDay(date: made.date) == made else { return nil }
    self = made
  }

  /// 그 시간대에서 본 날짜 — 오늘은 화면이 뜬 뒤 이것으로(그리는 중에 기기 시계를 읽지 않는다)
  init(date: Date, timeZone: TimeZone = TimeZone(identifier: "UTC")!) {
    var c = Calendar(identifier: .gregorian)
    c.timeZone = timeZone
    let p = c.dateComponents([.year, .month, .day], from: date)
    self.init(year: p.year ?? 1970, month: p.month ?? 1, day: p.day ?? 1)
  }

  var date: Date { Self.gregorian.date(from: DateComponents(year: year, month: month, day: day)) ?? .distantPast }

  var key: String { "\(String(format: "%04d", year))-\(Self.pad2(month))-\(Self.pad2(day))" }

  /// 0(일) – 6(토)
  var weekday: Int { Self.gregorian.component(.weekday, from: date) - 1 }

  func adding(days n: Int) -> CalendarDay {
    CalendarDay(date: Self.gregorian.date(byAdding: .day, value: n, to: date) ?? date)
  }

  /// 같은 날짜로 n달 — 도착한 달에 그 날이 없으면 그 달 마지막 날(웹 addLocalMonths)
  func adding(months n: Int) -> CalendarDay {
    let first = CalendarDay(date: Self.gregorian.date(byAdding: .month, value: n, to: CalendarDay(year: year, month: month, day: 1).date) ?? date)
    let last = Self.gregorian.range(of: .day, in: .month, for: first.date)?.count ?? 28
    return CalendarDay(year: first.year, month: first.month, day: min(day, last))
  }

  /// 그 달을 담은 6주 42칸(일요일부터) — 달을 넘겨도 높이가 같다
  var monthGrid: [CalendarDay] {
    let first = CalendarDay(year: year, month: month, day: 1)
    let start = first.adding(days: -first.weekday)
    return (0..<42).map { start.adding(days: $0) }
  }

  static func < (a: CalendarDay, b: CalendarDay) -> Bool { (a.year, a.month, a.day) < (b.year, b.month, b.day) }

  static func pad2(_ n: Int) -> String { n < 10 ? "0\(n)" : "\(n)" }

  /// 「2026년 11월 5일 (목)」 — 사전의 틀(웹 `formatDate`)
  func fullName(_ t: TenseigoMessages.UI) -> String {
    TenseigoMessages.fill(t.dateFull, ["y": year, "m": month, "d": day, "w": t.weekdays.indices.contains(weekday) ? t.weekdays[weekday] : ""])
  }
}

/// 화면에 펼쳐 둔 한 달 달력 — 일정 화면에서 날 하나를 고른다. TDatePicker 의 달력과 같은 칸이고, 점 찍힌 날(일정) · 고를 수 없는 날을 더 받는다.
/// 값은 'YYYY-MM-DD' 글자라 시간대 영향이 없다. 오늘을 주지 않으면 화면이 뜬 뒤 기기 날짜로 표시한다. 날짜를 고르면 선택 진동.
public struct TCalendar: View {
  private let label: String
  private let external: Binding<String>?
  private let min: String?
  private let max: String?
  private let disabledDates: Set<String>
  private let marked: Set<String>
  private let markedLabel: String?
  private let todayKey: String?
  private let onMonthChange: ((String) -> Void)?
  @State private var own: String
  @State private var focus: CalendarDay?
  @State private var deviceToday: CalendarDay?
  @State private var picks = 0

  /// `min` · `max` 는 고를 수 있는 처음 · 마지막 날, `disabledDates` 는 고를 수 없는 날(쉬는 날), `marked` 는 점을 찍을 날(일정 · 학습한 날) — 모두 'YYYY-MM-DD'.
  /// `markedLabel` 은 점 찍힌 날의 읽어 주는 틀({date} 자리에 날짜). `onMonthChange` 는 보이는 달이 바뀔 때 'YYYY-MM'
  public init(_ label: String, value: Binding<String>? = nil, defaultValue: String = "", min: String? = nil, max: String? = nil, disabledDates: [String] = [], marked: [String] = [], markedLabel: String? = nil, today: String? = nil, onMonthChange: ((String) -> Void)? = nil) {
    self.label = label
    external = value
    _own = State(initialValue: defaultValue)
    self.min = min
    self.max = max
    self.disabledDates = Set(disabledDates)
    self.marked = Set(marked)
    self.markedLabel = markedLabel
    todayKey = today
    self.onMonthChange = onMonthChange
    _focus = State(initialValue: CalendarDay(key: value?.wrappedValue ?? defaultValue) ?? CalendarDay(key: today))
  }

  private var value: String { external?.wrappedValue ?? own }

  public var body: some View {
    let selected = CalendarDay(key: value)
    let today = CalendarDay(key: todayKey) ?? deviceToday
    // min · max 는 한 번만 읽는다 — 42칸마다 글을 다시 풀지 않게
    let lo = CalendarDay(key: min), hi = CalendarDay(key: max)
    let off = disabledDates
    CalendarMonthView(
      focus: focus, selected: selected, today: today, fluid: true,
      isDisabled: { d in Self.outOfRange(d, min: lo, max: hi) || off.contains(d.key) }, isMarked: { marked.contains($0.key) }, markedLabel: markedLabel,
      onPick: pick, onMonth: { n in if let f = focus { focus = clamp(f.adding(months: n)) } }
    )
    .accessibilityElement(children: .contain)
    .accessibilityLabel(label)
    .tenseigoHaptic(.selection, trigger: picks)
    .onAppear {
      // 오늘은 화면이 뜬 뒤에 — 그리는 중에 기기 시계를 읽지 않는다
      deviceToday = CalendarDay(date: .now, timeZone: .current)
      if focus == nil { focus = clamp(CalendarDay(key: todayKey) ?? deviceToday!) }
    }
    .onChange(of: value) { _, now in
      if let d = CalendarDay(key: now), d != focus { focus = d }
    }
    .onChange(of: focus.map { String($0.key.prefix(7)) }) { old, now in
      if let old, let now, old != now { onMonthChange?(now) }
    }
  }

  private func isDisabled(_ d: CalendarDay) -> Bool {
    Self.outOfRange(d, min: CalendarDay(key: min), max: CalendarDay(key: max)) || disabledDates.contains(d.key)
  }

  private func clamp(_ d: CalendarDay) -> CalendarDay {
    if let lo = CalendarDay(key: min), d < lo { return lo }
    if let hi = CalendarDay(key: max), d > hi { return hi }
    return d
  }

  private func pick(_ d: CalendarDay) {
    guard !isDisabled(d) else { return }
    picks += 1
    focus = d
    if let external { external.wrappedValue = d.key } else { own = d.key }
  }

  nonisolated static func outOfRange(_ d: CalendarDay, min: CalendarDay?, max: CalendarDay?) -> Bool {
    (min.map { d < $0 } ?? false) || (max.map { d > $0 } ?? false)
  }
}

// MARK: - 달 한 장(TCalendar · TDatePicker 가 같이 쓴다)

/// 달 이름 + 이전 · 다음 달 + 요일 + 42칸. 기간(주 고르기)은 시작 · 끝을 고른 칸처럼 칠하고 사이를 accentSoft 띠로 잇는다
struct CalendarMonthView: View {
  let focus: CalendarDay?
  var selected: CalendarDay?
  var today: CalendarDay?
  /// 칸 너비를 부모에 맞춘다(TCalendar). 아니면 칸마다 44(TDatePicker 겹침)
  var fluid = false
  var range: ClosedRange<CalendarDay>?
  let isDisabled: (CalendarDay) -> Bool
  var isMarked: (CalendarDay) -> Bool = { _ in false }
  var markedLabel: String?
  let onPick: (CalendarDay) -> Void
  let onMonth: (Int) -> Void
  @Environment(\.tenseigo) private var ts

  var body: some View {
    let t = ts.messages.ui
    VStack(spacing: TenseigoSpace.s1) {
      HStack(spacing: TenseigoSpace.s2) {
        Text(focus.map { TenseigoMessages.fill(t.yearMonth, ["y": $0.year, "m": $0.month]) } ?? " ")
          .tenseigoText(ts.type.label)
          .foregroundStyle(ts.colors.text)
          .frame(maxWidth: .infinity, alignment: .leading)
          .padding(.leading, TenseigoSpace.s2)
          .accessibilityAddTraits(.isHeader)
        TIconButton(t.prevMonth, icon: .chevronLeft, size: .sm) { onMonth(-1) }.disabled(focus == nil)
        TIconButton(t.nextMonth, icon: .chevronRight, size: .sm) { onMonth(1) }.disabled(focus == nil)
      }
      Grid(horizontalSpacing: 0, verticalSpacing: 0) {
        GridRow {
          ForEach(0..<7, id: \.self) { i in
            Text(t.weekdays.indices.contains(i) ? t.weekdays[i] : "")
              .tenseigoText(ts.type.caption)
              .dynamicTypeSize(...Self.largestText)
              .foregroundStyle(ts.colors.textMuted)
              .frame(width: fluid ? nil : TenseigoSize.touch, height: TenseigoSpace.s8)
              .frame(maxWidth: fluid ? .infinity : nil)
              .accessibilityHidden(true)
          }
        }
        if let focus {
          let days = focus.monthGrid
          ForEach(0..<6, id: \.self) { row in
            GridRow {
              ForEach(days[(row * 7)..<(row * 7 + 7)], id: \.self) { d in cell(d, inMonth: d.month == focus.month) }
            }
          }
        } else {
          // 날짜를 모를 때(첫 그림) — 같은 크기의 빈 칸
          Color.clear.frame(height: TenseigoSize.touch * 6)
        }
      }
    }
    // 달을 넘기면 새 달 이름을 알린다 — 칸들은 다시 그려지기만 해 VoiceOver 가 모른다
    .onChange(of: focus.map { String($0.key.prefix(7)) }) { old, now in
      guard let focus, old != nil, old != now else { return }
      AccessibilityNotification.Announcement(TenseigoMessages.fill(t.yearMonth, ["y": focus.year, "m": focus.month])).post()
    }
  }

  /// 칸 글자가 커질 수 있는 끝 — 44 칸 · 32 머리에 두 자리 날짜가 잘리지 않는 크기까지(그 너머는 칸이 아니라 글자를 막는다)
  static let largestText = DynamicTypeSize.xxxLarge

  private func cell(_ d: CalendarDay, inMonth: Bool) -> some View {
    let t = ts.messages.ui
    let edge = range.map { d == $0.lowerBound || d == $0.upperBound } ?? false
    let inside = range.map { d > $0.lowerBound && d < $0.upperBound } ?? false
    let isSelected = range == nil ? d == selected : edge
    let isToday = d == today
    let off = isDisabled(d)
    let dot = isMarked(d)
    let name = d.fullName(t)
    return Button { onPick(d) } label: {
      Text("\(d.day)")
        .monospacedDigit()
        .tenseigoText(ts.type.label, weight: isSelected ? .semibold : .regular)
        .dynamicTypeSize(...Self.largestText)
        .foregroundStyle(isSelected ? ts.colors.onAccent : inMonth ? ts.colors.text : ts.colors.textSubtle)
        .frame(width: TenseigoSize.touch, height: TenseigoSize.touch)
        .frame(maxWidth: fluid ? TenseigoSize.touch : nil)
        .background { if isSelected { Circle().fill(ts.colors.accentStrong) } }
        .overlay { if isToday && !isSelected { Circle().strokeBorder(ts.colors.accentStrong, lineWidth: 1) } }
        .overlay(alignment: .bottom) {
          if dot {
            Circle().fill(isSelected ? ts.colors.onAccent : ts.colors.accentStrong)
              .frame(width: TenseigoSpace.s1, height: TenseigoSpace.s1)
              .padding(.bottom, TenseigoSpace.s1)
          }
        }
        .contentShape(Circle())
    }
    .buttonStyle(TPressStyle(shape: Circle()))
    .disabled(off)
    .opacity(off ? TenseigoState.disabled : 1)
    .tenseigoFocusRing(cornerRadius: TenseigoSize.touch / 2)
    .frame(maxWidth: fluid ? .infinity : nil)
    .background { band(d, inside: inside, edge: edge) }
    .accessibilityLabel(dot ? TenseigoMessages.fill(markedLabel ?? t.calendarMarked, ["date": name]) : name)
    .accessibilityValue(isToday ? t.today : "")
    .accessibilityAddTraits(isSelected || inside ? .isSelected : [])
  }

  /// 기간 띠 — 사이 칸은 가득, 시작은 오른쪽 반, 끝은 왼쪽 반
  @ViewBuilder
  private func band(_ d: CalendarDay, inside: Bool, edge: Bool) -> some View {
    if let r = range, r.lowerBound != r.upperBound, inside || edge {
      GeometryReader { geo in
        let w = geo.size.width
        let x: CGFloat = inside ? 0 : d == r.lowerBound ? w / 2 : 0
        let width: CGFloat = inside ? w : w / 2
        ts.colors.accentSoft.frame(width: width).offset(x: x)
      }
      .padding(.vertical, TenseigoSpace.s1 / 2)
    }
  }
}
