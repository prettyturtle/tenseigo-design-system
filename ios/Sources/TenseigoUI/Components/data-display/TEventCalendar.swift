import SwiftUI

/// 일정 하나 — 하루 종일이면 start · end 가 'YYYY-MM-DD'(끝날 포함), 시각이면 timeZone 의 'YYYY-MM-DDTHH:mm'(끝은 그 시각 전까지)
/// 또는 시간대가 붙은 ISO('…+09:00' · '…Z'). `allDay` 를 주지 않으면 start 에 시각이 없을 때 하루 종일
public struct TCalendarEvent: Identifiable, Hashable, Sendable {
  /// 일정 색 — 옅은 바탕 + 같은 계열 진한 글자(Tag soft 와 같은 짝)
  public enum Tone: Sendable, CaseIterable {
    case accent, success, warning, danger, neutral
  }

  public let id: String
  public var title: String
  public var start: String
  public var end: String
  public var allDay: Bool?
  public var tone: Tone

  public init(id: String, title: String, start: String, end: String, allDay: Bool? = nil, tone: Tone = .accent) {
    self.id = id
    self.title = title
    self.start = start
    self.end = end
    self.allDay = allDay
    self.tone = tone
  }
}

/// 일정 달력 — 월 · 주 · 일 보기. 월은 6주 칸에 하루 종일 · 여러 날 일정을 막대로 잇고 넘치면 「N개 더」,
/// 주 · 일은 시간표에 시각 일정을 시작 · 끝 높이로 놓고 겹치면 나란히. `editable`(기본 꺼짐 — 보여 주기만 하는 쪽이 실수로 옮기지 않게)이면 주 · 일 보기의 시각 일정을 끌어 옮기고 아래 끝을 끌어 끝 시각을 바꾼다
/// (읽기 프로그램은 위아래로 쓸어 눈금만큼 옮긴다). 바뀐 일정은 `events` 바인딩에 쓴다.
/// 날짜 · 시각은 `timeZone` 의 벽시계 글자로 셈한다 — 기기 시간대와 상관없다. 오늘 · 지금을 주지 않으면 화면이 뜬 뒤 그 시간대의 시계로 채운다
public struct TEventCalendar: View {
  /// 보기 단위
  public enum ViewMode: Hashable, Sendable {
    case month, week, day
  }

  /// 주 시작
  public enum WeekStart: Int, Sendable {
    case sunday = 0, monday = 1
  }

  private let label: String
  private let events: Binding<[TCalendarEvent]>
  private let todayKey: String?
  private let nowKey: String?
  private let timeZone: TimeZone
  private let weekStart: WeekStart
  private let maxEventsPerDay: Int
  private let scrollToHour: Int
  private let snap: Int
  private let showsToolbar: Bool
  private let editable: Bool
  private let onEventSelect: ((String) -> Void)?
  @State private var mode: ViewMode
  @State private var focus: String?
  @State private var clock: (today: String, now: String)?
  @State private var drops = 0
  @Environment(\.tenseigo) private var ts

  /// `view` · `date` 는 처음 보기 · 처음 보이는 날('YYYY-MM-DD'), `today` · `now`('YYYY-MM-DDTHH:mm')는 서버가 알면 넘긴다.
  /// `snapMinutes` 는 끌기 · 쓸기로 옮길 때의 분 눈금(가장 짧은 길이), `onEventSelect` 를 주면 일정이 버튼이 된다
  public init(
    label: String,
    events: Binding<[TCalendarEvent]>,
    view: ViewMode = .month,
    date: String? = nil,
    today: String? = nil,
    now: String? = nil,
    timeZone: String = "Asia/Seoul",
    weekStartsOn: WeekStart = .sunday,
    maxEventsPerDay: Int = 3,
    scrollToHour: Int = 8,
    snapMinutes: Int = 15,
    showsToolbar: Bool = true,
    editable: Bool = false,
    onEventSelect: ((String) -> Void)? = nil
  ) {
    self.label = label
    self.events = events
    todayKey = today
    nowKey = now
    self.timeZone = TimeZone(identifier: timeZone) ?? TRelativeTime.seoul
    weekStart = weekStartsOn
    self.maxEventsPerDay = Swift.max(1, maxEventsPerDay)
    self.scrollToHour = scrollToHour
    snap = Swift.max(1, snapMinutes)
    self.showsToolbar = showsToolbar
    self.editable = editable
    self.onEventSelect = onEventSelect
    _mode = State(initialValue: view)
    _focus = State(initialValue: date ?? today)
  }

  public var body: some View {
    let today = todayKey ?? clock?.today
    let now = nowKey ?? clock?.now
    let placed = events.wrappedValue.map { Self.place($0, timeZone) }
    // 보일 날 — 정하지 않았고 오늘도 모르면 가장 이른 일정의 날(웹과 같다)
    let day = focus ?? today ?? placed.map(\.startDay).min()
    VStack(alignment: .leading, spacing: TenseigoSpace.s3) {
      if showsToolbar, let day { toolbar(day) }
      if let day {
        switch mode {
        case .month: MonthBoard(cal: self, day: day, today: today, placed: placed)
        case .week: TimeBoard(cal: self, days: Self.weekOf(day, weekStart), today: today, now: now, placed: placed)
        case .day: TimeBoard(cal: self, days: [day], today: today, now: now, placed: placed)
        }
      } else {
        // 보일 날을 모를 때(첫 그림) — 같은 높이의 빈 칸
        Color.clear.frame(height: TenseigoSpace.s16 * 6)
      }
    }
    .accessibilityElement(children: .contain)
    .accessibilityLabel(label)
    .tenseigoHaptic(.selection, trigger: drops)
    .task(id: timeZone) {
      // 오늘 · 지금은 화면이 뜬 뒤에 그 시간대의 시계로, 1분마다 — 그리는 중에 기기 시계를 읽지 않는다
      guard todayKey == nil || nowKey == nil else { return }
      while !Task.isCancelled {
        clock = Self.clock(Date.now, timeZone)
        try? await Task.sleep(for: .seconds(60))
      }
    }
  }

  // MARK: 도구 줄

  private func toolbar(_ day: String) -> some View {
    let t = ts.messages.ui
    let prev = mode == .month ? t.prevMonth : mode == .week ? t.calendarPrevWeek : t.calendarPrevDay
    let next = mode == .month ? t.nextMonth : mode == .week ? t.calendarNextWeek : t.calendarNextDay
    return VStack(alignment: .leading, spacing: TenseigoSpace.s2) {
      HStack(spacing: TenseigoSpace.s1) {
        Text(title(day)).tenseigoText(ts.type.headline).foregroundStyle(ts.colors.text)
          .frame(maxWidth: .infinity, alignment: .leading)
          .accessibilityAddTraits(.isHeader)
        TIconButton(prev, icon: .chevronLeft, size: .sm) { go(Self.step(day, mode: mode, by: -1)) }
        TIconButton(next, icon: .chevronRight, size: .sm) { go(Self.step(day, mode: mode, by: 1)) }
        TButton(t.today, variant: .secondary, size: .sm) { go(todayKey ?? clock?.today ?? day) }
          .disabled(todayKey == nil && clock == nil)
      }
      TSegmentedControl(t.calendarView, options: [
        TSegmentOption(value: ViewMode.month, label: t.calendarMonth),
        TSegmentOption(value: ViewMode.week, label: t.calendarWeek),
        TSegmentOption(value: ViewMode.day, label: t.calendarDay),
      ], value: $mode, block: true)
    }
  }

  /// 기간을 바꾸고 새 제목을 읽어 준다(웹 제목의 aria-live)
  private func go(_ day: String) {
    focus = day
    AccessibilityNotification.Announcement(title(day)).post()
  }

  private func title(_ day: String) -> String {
    let t = ts.messages.ui
    guard let d = CalendarDay(key: day) else { return "" }
    switch mode {
    case .month: return TenseigoMessages.fill(t.yearMonth, ["y": d.year, "m": d.month])
    case .day: return d.fullName(t)
    case .week:
      let w = Self.weekOf(day, weekStart)
      return TenseigoMessages.fill(t.weekRange, ["start": Self.monthDay(w[0], t), "end": Self.monthDay(w[6], t)])
    }
  }

  // MARK: 고치기

  fileprivate func select(_ id: String) { onEventSelect?(id) }

  fileprivate var canEdit: Bool { editable }

  fileprivate func open(day: String) {
    focus = day
    mode = .day
  }

  /// 일정 하나를 바꿔 바인딩에 쓴다 — 놓을 때 한 번, 바뀐 시각을 읽어 준다
  fileprivate func change(_ id: String, to range: (start: String, end: String)) {
    guard let i = events.wrappedValue.firstIndex(where: { $0.id == id }) else { return }
    var ev = events.wrappedValue[i]
    guard !Self.isSame(ev, range, timeZone) else { return }
    ev.start = range.start
    ev.end = range.end
    events.wrappedValue[i] = ev
    drops += 1
    let t = ts.messages.ui
    AccessibilityNotification.Announcement(TenseigoMessages.fill(t.calendarChanged, ["title": ev.title, "when": Self.whenText(Self.place(ev, timeZone), t)])).post()
  }

  fileprivate func event(_ id: String) -> TCalendarEvent? { events.wrappedValue.first { $0.id == id } }
  fileprivate var zone: TimeZone { timeZone }
  fileprivate var lanes: Int { maxEventsPerDay }
  fileprivate var startHour: Int { scrollToHour }
  fileprivate var snapStep: Int { snap }
  fileprivate var firstWeekday: WeekStart { weekStart }
  fileprivate var selectable: Bool { onEventSelect != nil }

  // MARK: - 셈(웹 EventCalendar 와 같은 규칙)

  nonisolated static let dayMinutes = 1440
  nonisolated static let epoch = CalendarDay(year: 2000, month: 1, day: 1)

  /// 셈하기 좋게 바꾼 일정 — 분은 2000-01-01 0시부터 센 벽시계 분
  struct Placed: Equatable {
    let id: String
    let allDay: Bool
    let startDay: String
    /// 끝날(포함)
    let endDay: String
    let start: Int
    let end: Int
  }

  nonisolated static func dayDiff(_ a: String, _ b: String) -> Int {
    guard let x = CalendarDay(key: a), let y = CalendarDay(key: b) else { return 0 }
    return CalendarDay.gregorian.dateComponents([.day], from: x.date, to: y.date).day ?? 0
  }

  nonisolated static func addDays(_ day: String, _ n: Int) -> String {
    (CalendarDay(key: day) ?? epoch).adding(days: n).key
  }

  /// 'YYYY-MM-DDTHH:mm' → 벽시계 분
  nonisolated static func toMinutes(_ wall: String) -> Int {
    let time = wall.count >= 16 ? wall.dropFirst(11).prefix(5) : "00:00"
    let parts = time.split(separator: ":").map { Int($0) ?? 0 }
    return dayDiff(epoch.key, String(wall.prefix(10))) * dayMinutes + (parts.first ?? 0) * 60 + (parts.dropFirst().first ?? 0)
  }

  /// 벽시계 분 → 'YYYY-MM-DDTHH:mm'
  nonisolated static func fromMinutes(_ n: Int) -> String {
    let d = Int((Double(n) / Double(dayMinutes)).rounded(.down))
    let r = n - d * dayMinutes
    return "\(addDays(epoch.key, d))T\(CalendarDay.pad2(r / 60)):\(CalendarDay.pad2(r % 60))"
  }

  /// 시간대가 붙은 ISO 는 timeZone 의 벽시계로, 벽시계 · 날짜는 그대로(초는 버린다)
  nonisolated static func wallTime(_ value: String, _ timeZone: TimeZone) -> String {
    guard value.count > 10 else { return value }
    if value.contains(#/(?:[zZ]|[+-]\d{2}:?\d{2})$/#), let date = parseISO(value) {
      return clock(date, timeZone).now
    }
    return String(value.prefix(16))
  }

  /// 'YYYY-MM-DDTHH:mm[:ss[.sss]]' + Z · ±HH:mm · ±HHmm — 초는 있어도 없어도 된다(웹 Date 파싱이 받는 꼴)
  nonisolated static func parseISO(_ s: String) -> Date? {
    guard let m = s.wholeMatch(of: #/(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2})(?:\.\d+)?)?(Z|z|[+-]\d{2}:?\d{2})/#),
      let day = CalendarDay(key: "\(m.1)-\(m.2)-\(m.3)"), let h = Int(m.4), let mi = Int(m.5)
    else { return nil }
    let sec = m.6.flatMap { Int($0) } ?? 0
    var offset = 0
    let zone = String(m.7)
    if zone.uppercased() != "Z" {
      let digits = zone.dropFirst().filter(\.isNumber)
      let oh = Int(digits.prefix(2)) ?? 0
      let om = Int(digits.suffix(2)) ?? 0
      offset = (zone.hasPrefix("-") ? -1 : 1) * (oh * 3600 + om * 60)
    }
    return day.date.addingTimeInterval(TimeInterval(h * 3600 + mi * 60 + sec - offset))
  }

  /// 그 시간대의 오늘 · 지금
  nonisolated static func clock(_ date: Date, _ timeZone: TimeZone) -> (today: String, now: String) {
    var c = Calendar(identifier: .gregorian)
    c.timeZone = timeZone
    let p = c.dateComponents([.year, .month, .day, .hour, .minute], from: date)
    let day = CalendarDay(year: p.year ?? 2000, month: p.month ?? 1, day: p.day ?? 1).key
    return (day, "\(day)T\(CalendarDay.pad2(p.hour ?? 0)):\(CalendarDay.pad2(p.minute ?? 0))")
  }

  /// 일정 하나를 셈하는 꼴로 — 끝이 시작보다 앞이면 시작에 맞춘다. 0시에 끝나는 일정은 앞날까지만
  nonisolated static func place(_ ev: TCalendarEvent, _ timeZone: TimeZone) -> Placed {
    let s = wallTime(ev.start, timeZone)
    let e = wallTime(ev.end, timeZone)
    let allDay = ev.allDay ?? (s.count <= 10)
    if allDay {
      let startDay = String(s.prefix(10))
      // 없는 날(2월 30일) · 틀린 모양의 끝은 시작 날로 — 그대로 두면 칸 셈이 거꾸로 되어 앱이 죽는다
      let rawEnd = String(e.prefix(10))
      let endDay = CalendarDay(key: rawEnd) == nil || rawEnd < startDay ? startDay : rawEnd
      return Placed(id: ev.id, allDay: true, startDay: startDay, endDay: endDay, start: toMinutes(startDay), end: toMinutes(endDay) + dayMinutes)
    }
    let start = toMinutes(s)
    let end = Swift.max(start, toMinutes(e))
    return Placed(id: ev.id, allDay: false, startDay: String(s.prefix(10)), endDay: String(fromMinutes(Swift.max(start, end - 1)).prefix(10)), start: start, end: end)
  }

  /// day 가 든 주의 7일
  nonisolated static func weekOf(_ day: String, _ weekStart: WeekStart) -> [String] {
    let d = CalendarDay(key: day) ?? epoch
    let first = d.adding(days: -((d.weekday - weekStart.rawValue + 7) % 7))
    return (0..<7).map { first.adding(days: $0).key }
  }

  /// day 가 든 달의 달력 — 늘 6주 42칸
  nonisolated static func monthWeeks(_ day: String, _ weekStart: WeekStart) -> [[String]] {
    let d = CalendarDay(key: day) ?? epoch
    let first = weekOf(CalendarDay(year: d.year, month: d.month, day: 1).key, weekStart)[0]
    return (0..<6).map { w in (0..<7).map { addDays(first, w * 7 + $0) } }
  }

  /// 앞뒤로 한 달 · 한 주 · 하루
  nonisolated static func step(_ day: String, mode: ViewMode, by n: Int) -> String {
    switch mode {
    case .month: (CalendarDay(key: day) ?? epoch).adding(months: n).key
    case .week: addDays(day, 7 * n)
    case .day: addDays(day, n)
    }
  }

  struct SpanBar: Equatable {
    let id: String
    let lane: Int
    let col: Int
    let span: Int
    let continuesBefore: Bool
    let continuesAfter: Bool
  }

  struct MoreMark: Equatable {
    let col: Int
    let day: String
    let count: Int
  }

  /// 며칠 줄 배치 — 긴 일정부터 가장 윗줄 빈자리에, 칸마다 maxRows 줄까지. 넘치는 칸은 maxRows − 1 줄까지 그리고 마지막 줄에 「N개 더」
  nonisolated static func layoutSpans(days: [String], events: [Placed], maxRows: Int) -> (bars: [SpanBar], more: [MoreMark], rows: Int) {
    let n = days.count
    guard let first = days.first, let last = days.last else { return ([], [], 0) }
    let segs = events
      .filter { $0.startDay <= last && $0.endDay >= first }
      .map { e in (e: e, c0: Swift.max(0, dayDiff(first, e.startDay)), c1: Swift.min(n - 1, dayDiff(first, e.endDay))) }
      // 끝이 시작보다 앞인 칸(읽을 수 없는 날짜)은 그리지 않는다 — c0...c1 범위가 거꾸로면 앱이 죽는다
      .filter { $0.c0 <= $0.c1 }
      .sorted { a, b in
        if a.c0 != b.c0 { return a.c0 < b.c0 }
        if a.c1 - a.c0 != b.c1 - b.c0 { return a.c1 - a.c0 > b.c1 - b.c0 }
        if a.e.allDay != b.e.allDay { return a.e.allDay }
        if a.e.start != b.e.start { return a.e.start < b.e.start }
        return a.e.id < b.e.id
      }
    var taken: [[Bool]] = []
    var placed: [(e: Placed, c0: Int, c1: Int, lane: Int)] = []
    for s in segs {
      var lane = taken.firstIndex { row in (s.c0...s.c1).allSatisfy { !row[$0] } } ?? -1
      if lane < 0 {
        taken.append(Array(repeating: false, count: n))
        lane = taken.count - 1
      }
      for c in s.c0...s.c1 { taken[lane][c] = true }
      placed.append((s.e, s.c0, s.c1, lane))
    }
    let need = (0..<n).map { c in placed.reduce(0) { m, s in s.c0 <= c && c <= s.c1 ? Swift.max(m, s.lane + 1) : m } }
    let overflow = need.map { $0 > maxRows }
    let visible = { (lane: Int, c: Int) in overflow[c] ? lane < maxRows - 1 : true }
    var bars: [SpanBar] = []
    for s in placed {
      var c = s.c0
      while c <= s.c1 {
        if !visible(s.lane, c) {
          c += 1
          continue
        }
        var end = c
        while end + 1 <= s.c1 && visible(s.lane, end + 1) { end += 1 }
        bars.append(SpanBar(id: s.e.id, lane: s.lane, col: c, span: end - c + 1, continuesBefore: c > s.c0 || s.e.startDay < first, continuesAfter: end < s.c1 || s.e.endDay > last))
        c = end + 1
      }
    }
    let more = overflow.enumerated().compactMap { c, o in
      o ? MoreMark(col: c, day: days[c], count: placed.filter { $0.c0 <= c && c <= $0.c1 && $0.lane >= maxRows - 1 }.count) : nil
    }
    return (bars, more, Swift.min(taken.count, maxRows))
  }

  struct TimeBlock: Equatable {
    let id: String
    let top: Int
    let bottom: Int
    var col: Int
    var cols: Int
    let continuesBefore: Bool
    let continuesAfter: Bool
  }

  /// 하루 종일 줄에 놓는 일정 — 하루 종일이거나 24시간 이상
  nonisolated static func inDayRow(_ e: Placed) -> Bool { e.allDay || e.end - e.start >= dayMinutes }

  /// 시간표 한 날의 배치 — 시작 순으로 비어 있는 가장 왼쪽 칸에, 서로 이어서 겹치는 묶음은 같은 칸 수를 나눠 쓴다
  nonisolated static func layoutDay(_ day: String, events: [Placed]) -> [TimeBlock] {
    let d0 = toMinutes(day)
    let d1 = d0 + dayMinutes
    typealias Seg = (e: Placed, top: Int, bottom: Int)
    let inDay: [Placed] = events.filter { e in !inDayRow(e) && e.start < d1 && Swift.max(e.end, e.start + 1) > d0 }
    let mapped: [Seg] = inDay.map { e in
      let top: Int = Swift.max(e.start, d0) - d0
      let bottom: Int = Swift.min(Swift.max(e.end, e.start + 1), d1) - d0
      return (e: e, top: top, bottom: bottom)
    }
    let segs: [Seg] = mapped.sorted { (a: Seg, b: Seg) -> Bool in
      if a.top != b.top { return a.top < b.top }
      if a.bottom != b.bottom { return a.bottom > b.bottom }
      return a.e.id < b.e.id
    }
    var out: [TimeBlock] = []
    var group: [Int] = []
    var ends: [Int] = []
    var groupEnd = -1
    func close() {
      for i in group { out[i].cols = ends.count }
      group = []
      ends = []
    }
    for s in segs {
      if s.top >= groupEnd { close() }
      var col = ends.firstIndex { $0 <= s.top } ?? -1
      if col < 0 {
        ends.append(s.bottom)
        col = ends.count - 1
      } else {
        ends[col] = s.bottom
      }
      groupEnd = Swift.max(groupEnd, s.bottom)
      out.append(TimeBlock(id: s.e.id, top: s.top, bottom: s.bottom, col: col, cols: 1, continuesBefore: s.e.start < d0, continuesAfter: s.e.end > d1))
      group.append(out.count - 1)
    }
    close()
    return out
  }

  /// 일정을 days 일 · minutes 분 옮긴 새 시작 · 끝(하루 종일은 날만)
  nonisolated static func move(start: String, end: String, days: Int, minutes: Int) -> (start: String, end: String) {
    if start.count <= 10 { return (addDays(start, days), addDays(end, days)) }
    let d = days * dayMinutes + minutes
    return (fromMinutes(toMinutes(start) + d), fromMinutes(toMinutes(end) + d))
  }

  /// 끝 시각만 minutes 분 바꾼 새 시작 · 끝 — 시작에서 minDuration 분보다 짧아지지 않고, 24시간에서 minDuration 분 모자란 데까지
  nonisolated static func resize(start: String, end: String, minutes: Int, minDuration: Int) -> (start: String, end: String) {
    let s = toMinutes(start)
    return (start, fromMinutes(Swift.min(s + dayMinutes - minDuration, Swift.max(s + minDuration, toMinutes(end) + minutes))))
  }

  /// 키보드 · 읽기 프로그램으로 옮긴 만큼 — 날 · 시작 분 · 끝 분(끝 시각만)
  struct KeyLift: Equatable, Sendable {
    var days = 0
    var minutes = 0
    var grow = 0
  }

  /// 든 일정을 옮기는 화살표
  enum LiftKey: Equatable, Sendable {
    case up, down, left, right

    init?(_ key: KeyEquivalent) {
      switch key {
      case .upArrow: self = .up
      case .downArrow: self = .down
      case .leftArrow: self = .left
      case .rightArrow: self = .right
      default: return nil
      }
    }
  }

  /// 화살표 하나 — 위아래는 눈금(step)만큼, Shift 면 끝 시각만(최소 step 분 · 24시간에서 step 모자란 데까지), 좌우는 주 보기에서 하루. 안 쓰는 키면 nil(웹 onEventKey 와 같다)
  nonisolated static func lifted(_ l: KeyLift, key: LiftKey, shift: Bool, weekView: Bool, step: Int, duration: Int) -> KeyLift? {
    var next = l
    switch key {
    case .up, .down:
      let dir = key == .up ? -1 : 1
      if shift {
        next.grow = Swift.min(dayMinutes - step - duration, Swift.max(step - duration, l.grow + dir * step))
      } else {
        next.minutes += dir * step
      }
    case .left, .right:
      guard weekView, !shift else { return nil }
      next.days += key == .left ? -1 : 1
    }
    return next
  }

  /// 옮긴 만큼 적용한 시작 · 끝 분 — 옮긴 뒤 끝 시각만 바꾼다(resize 와 같은 상한 · 하한)
  nonisolated static func liftedRange(start: Int, end: Int, lift: KeyLift, step: Int) -> (start: Int, end: Int) {
    let d = lift.days * dayMinutes + lift.minutes
    let s = start + d
    return (s, Swift.min(s + dayMinutes - step, Swift.max(s + step, end + d + lift.grow)))
  }

  /// base 분에서 raw 분 끌었을 때 옮길 분 — 끝이 시간표 눈금(step)에 붙게
  nonisolated static func snapFrom(_ base: Int, _ raw: Double, step: Int) -> Int {
    Int(((Double(base) + raw) / Double(step)).rounded()) * step - base
  }

  nonisolated static func monthDay(_ day: String, _ t: TenseigoMessages.UI) -> String {
    guard let d = CalendarDay(key: day) else { return day }
    return TenseigoMessages.fill(t.monthDay, ["m": d.month, "d": d.day])
  }

  /// 「11월 27일 09:00~10:00」 · 날을 넘기면 「11월 27일 22:00 ~ 11월 28일 01:00」
  nonisolated static func whenText(_ p: Placed, _ t: TenseigoMessages.UI) -> String {
    let s = fromMinutes(p.start)
    let e = fromMinutes(p.end)
    let endDay = String(fromMinutes(Swift.max(p.start, p.end - 1)).prefix(10))
    if endDay == String(s.prefix(10)) {
      return TenseigoMessages.fill(t.calendarTimeRange, ["date": monthDay(String(s.prefix(10)), t), "start": String(s.suffix(5)), "end": String(e.suffix(5))])
    }
    return TenseigoMessages.fill(t.weekRange, ["start": "\(monthDay(String(s.prefix(10)), t)) \(s.suffix(5))", "end": "\(monthDay(String(e.prefix(10)), t)) \(e.suffix(5))"])
  }

  /// 일정의 읽어 주는 이름 — 제목, 날짜, 시각(하루 종일)
  nonisolated static func eventLabel(_ title: String, _ p: Placed, _ t: TenseigoMessages.UI) -> String {
    if p.allDay {
      return p.startDay == p.endDay
        ? TenseigoMessages.fill(t.calendarEventAllDay, ["title": title, "date": monthDay(p.startDay, t)])
        : TenseigoMessages.fill(t.calendarEventDays, ["title": title, "start": monthDay(p.startDay, t), "end": monthDay(p.endDay, t)])
    }
    return TenseigoMessages.fill(t.calendarEventTime, ["title": title, "when": whenText(p, t)])
  }

  /// 하루 종일 줄의 줄 수 — 일 보기는 자르지 않는다(「+N」 이 같은 날 일 보기를 다시 열 뿐이라)
  nonisolated static func dayRowLimit(days: Int, lanes: Int) -> Int { days == 1 ? Int.max : lanes }

  /// 그 날 0시부터 지금까지의 분 — 지금이 그 날 밖이면 nil(지금 선을 그리지 않는다)
  nonisolated static func nowMinute(day: String, now: String?) -> Int? {
    guard let now else { return nil }
    let m = toMinutes(now) - toMinutes(day)
    return (0..<dayMinutes).contains(m) ? m : nil
  }

  /// 날짜 칸 · 머리 날짜의 읽어 주는 이름 — 일정이 있을 때만 수를 붙인다(웹 dayName)
  nonisolated static func dayName(_ day: String, count: Int, today: String?, _ t: TenseigoMessages.UI) -> String {
    let base = (CalendarDay(key: day)?.fullName(t) ?? day) + (day == today ? t.todayMark : "")
    return count > 0 ? TenseigoMessages.fill(t.calendarDayOf, ["date": base, "n": count]) : base
  }

  /// 바뀐 게 없는가 — 원래 값이 시간대 붙은 ISO 여도 벽시계 글자로 견준다
  nonisolated static func isSame(_ ev: TCalendarEvent, _ range: (start: String, end: String), _ timeZone: TimeZone) -> Bool {
    wallTime(ev.start, timeZone) == range.start && wallTime(ev.end, timeZone) == range.end
  }

  /// 옅은 바탕 · 진한 글자 짝(Tag soft 와 같다)
  nonisolated static func colors(_ tone: TCalendarEvent.Tone, _ c: TenseigoColors) -> (bg: Color, fg: Color, dot: Color) {
    switch tone {
    case .accent: (c.accentSoft, c.accentStrong, c.accent)
    case .success: (c.successSoft, c.success, c.success)
    case .warning: (c.warningSoft, c.warning, c.warning)
    case .danger: (c.dangerSoft, c.danger, c.danger)
    case .neutral: (c.surface2, c.textMuted, c.textSubtle)
    }
  }
}

// MARK: - 월 보기

private struct MonthBoard: View {
  let cal: TEventCalendar
  let day: String
  let today: String?
  let placed: [TEventCalendar.Placed]
  @Environment(\.tenseigo) private var ts

  var body: some View {
    let t = ts.messages.ui
    let weeks = TEventCalendar.monthWeeks(day, cal.firstWeekday)
    let month = String(day.prefix(7))
    VStack(spacing: 0) {
      HStack(spacing: 0) {
        ForEach(weeks[0], id: \.self) { d in
          let w = CalendarDay(key: d)?.weekday ?? 0
          Text(t.weekdays.indices.contains(w) ? t.weekdays[w] : "").tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted)
            .frame(maxWidth: .infinity, minHeight: TenseigoSpace.s6)
        }
      }
      .accessibilityHidden(true)
      ForEach(weeks, id: \.self) { week in
        WeekRow(cal: cal, days: week, month: month, today: today, placed: placed)
      }
    }
    .overlay { RoundedRectangle(cornerRadius: TenseigoRadius.md).strokeBorder(ts.colors.border, lineWidth: 1) }
  }
}

/// 월 보기 한 주 — 날짜 숫자 줄(space.10) + 일정 줄(space.6 × maxEventsPerDay)
private struct WeekRow: View {
  let cal: TEventCalendar
  let days: [String]
  let month: String
  let today: String?
  let placed: [TEventCalendar.Placed]
  @Environment(\.tenseigo) private var ts

  var body: some View {
    let t = ts.messages.ui
    let layout = TEventCalendar.layoutSpans(days: days, events: placed, maxRows: cal.lanes)
    let row = TenseigoSpace.s6
    GeometryReader { g in
      let w = g.size.width / 7
      ZStack(alignment: .topLeading) {
        HStack(spacing: 0) {
          ForEach(days, id: \.self) { d in
            let inMonth = d.hasPrefix(month)
            let count = placed.filter { $0.startDay <= d && $0.endDay >= d }.count
            VStack(spacing: 0) {
              Button { cal.open(day: d) } label: {
                Text("\(CalendarDay(key: d)?.day ?? 0)").monospacedDigit().tenseigoText(ts.type.caption, weight: d == today ? .semibold : nil)
                  .foregroundStyle(d == today ? ts.colors.onAccent : inMonth ? ts.colors.text : ts.colors.textSubtle)
                  .frame(width: TenseigoSpace.s6, height: TenseigoSpace.s6)
                  .background { if d == today { Circle().fill(ts.colors.accentStrong) } }
                  .frame(maxWidth: .infinity, minHeight: TenseigoSpace.s10)
                  .contentShape(Rectangle())
              }
              .buttonStyle(.plain)
              .tenseigoFocusRing(cornerRadius: TenseigoRadius.sm)
              .accessibilityLabel(TEventCalendar.dayName(d, count: count, today: today, t))
              Spacer(minLength: 0)
            }
            .frame(width: w)
            .background(inMonth ? Color.clear : ts.colors.surface2)
            .overlay(alignment: .trailing) { Rectangle().fill(ts.colors.border).frame(width: 1) }
          }
        }
        ForEach(Array(layout.bars.enumerated()), id: \.offset) { _, bar in
          if let ev = cal.event(bar.id), let p = placed.first(where: { $0.id == bar.id }) {
            MonthItem(event: ev, placed: p, bar: bar, selectable: cal.selectable) { cal.select(ev.id) }
              .frame(width: w * CGFloat(bar.span) - TenseigoSpace.s1, height: row - TenseigoSpace.s1)
              .offset(x: w * CGFloat(bar.col) + TenseigoSpace.s1 / 2, y: TenseigoSpace.s10 + row * CGFloat(bar.lane))
          }
        }
        ForEach(Array(layout.more.enumerated()), id: \.offset) { _, m in
          Button { cal.open(day: m.day) } label: {
            Text(TenseigoMessages.fill(t.calendarMore, ["n": m.count])).tenseigoText(ts.type.caption, weight: .semibold).foregroundStyle(ts.colors.textMuted)
              .lineLimit(1)
              .frame(width: w - TenseigoSpace.s1, height: row - TenseigoSpace.s1, alignment: .leading)
              .padding(.leading, TenseigoSpace.s1)
              .contentShape(Rectangle())
          }
          .buttonStyle(.plain)
          .tenseigoFocusRing(cornerRadius: TenseigoRadius.sm)
          .accessibilityLabel(TenseigoMessages.fill(t.calendarMoreOf, ["date": TEventCalendar.monthDay(m.day, t), "n": m.count]))
          .offset(x: w * CGFloat(m.col), y: TenseigoSpace.s10 + row * CGFloat(cal.lanes - 1))
        }
      }
    }
    .frame(height: TenseigoSpace.s10 + row * CGFloat(cal.lanes) + TenseigoSpace.s1)
    .overlay(alignment: .top) { Rectangle().fill(ts.colors.border).frame(height: 1) }
  }
}

/// 월 보기 · 하루 종일 줄의 일정 한 줄 — 하루 종일 · 여러 날은 옅은 바탕 막대(이어지는 쪽 모서리는 각지게), 시각 일정은 색 점 + 제목
private struct MonthItem: View {
  let event: TCalendarEvent
  let placed: TEventCalendar.Placed
  let bar: TEventCalendar.SpanBar
  let selectable: Bool
  let select: () -> Void
  @Environment(\.tenseigo) private var ts

  var body: some View {
    let c = TEventCalendar.colors(event.tone, ts.colors)
    let isBar = placed.allDay || bar.span > 1 || placed.startDay != placed.endDay
    let r = TenseigoRadius.sm
    let shape = UnevenRoundedRectangle(topLeadingRadius: bar.continuesBefore ? 0 : r, bottomLeadingRadius: bar.continuesBefore ? 0 : r, bottomTrailingRadius: bar.continuesAfter ? 0 : r, topTrailingRadius: bar.continuesAfter ? 0 : r)
    let content = HStack(spacing: TenseigoSpace.s1) {
      if !isBar { Circle().fill(c.dot).frame(width: TenseigoSpace.s2, height: TenseigoSpace.s2) }
      Text(event.title).tenseigoText(ts.type.caption).lineLimit(1)
    }
    .foregroundStyle(isBar ? c.fg : ts.colors.text)
    .padding(.horizontal, TenseigoSpace.s1)
    .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
    .background(isBar ? c.bg : .clear, in: shape)
    .contentShape(shape)
    let name = TEventCalendar.eventLabel(event.title, placed, ts.messages.ui)
    if selectable {
      Button(action: select) { content }.buttonStyle(.plain).tenseigoFocusRing(cornerRadius: r).accessibilityLabel(name)
    } else {
      content.accessibilityElement(children: .ignore).accessibilityLabel(name)
    }
  }
}

// MARK: - 주 · 일 보기

private struct TimeBoard: View {
  let cal: TEventCalendar
  let days: [String]
  let today: String?
  let now: String?
  let placed: [TEventCalendar.Placed]
  @Environment(\.tenseigo) private var ts

  @State private var scroll = ScrollPosition(edge: .top)

  private var hour: CGFloat { TenseigoSpace.s12 }
  /// 왼쪽 시각 칸 — 웹 space-16(「하루 종일」 이 한 줄에 들게)
  private var gutter: CGFloat { TenseigoSpace.s16 }

  var body: some View {
    let t = ts.messages.ui
    let rowLayout = TEventCalendar.layoutSpans(days: days, events: placed.filter(TEventCalendar.inDayRow), maxRows: TEventCalendar.dayRowLimit(days: days.count, lanes: cal.lanes))
    VStack(spacing: 0) {
      HStack(spacing: 0) {
        Color.clear.frame(width: gutter)
        ForEach(days, id: \.self) { d in
          let w = CalendarDay(key: d)?.weekday ?? 0
          Button { if days.count > 1 { cal.open(day: d) } } label: {
            VStack(spacing: 0) {
              Text(t.weekdays.indices.contains(w) ? t.weekdays[w] : "").tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted)
              Text("\(CalendarDay(key: d)?.day ?? 0)").monospacedDigit().tenseigoText(ts.type.label)
                .foregroundStyle(d == today ? ts.colors.onAccent : ts.colors.text)
                .frame(width: TenseigoSpace.s8, height: TenseigoSpace.s8)
                .background { if d == today { Circle().fill(ts.colors.accentStrong) } }
            }
            .frame(maxWidth: .infinity)
          }
          .buttonStyle(.plain)
          .tenseigoFocusRing(cornerRadius: TenseigoRadius.sm)
          // 일 보기의 머리 날짜는 누를 일이 없다
          .disabled(days.count == 1)
          .accessibilityLabel(TEventCalendar.dayName(d, count: placed.filter { $0.startDay <= d && $0.endDay >= d }.count, today: today, t))
        }
      }
      if rowLayout.rows > 0 {
        HStack(spacing: 0) {
          Text(t.calendarAllDay).tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted).frame(width: gutter).accessibilityHidden(true)
          GeometryReader { g in
            let w = g.size.width / CGFloat(days.count)
            ZStack(alignment: .topLeading) {
              ForEach(Array(rowLayout.bars.enumerated()), id: \.offset) { _, bar in
                if let ev = cal.event(bar.id), let p = placed.first(where: { $0.id == bar.id }) {
                  MonthItem(event: ev, placed: p, bar: bar, selectable: cal.selectable) { cal.select(ev.id) }
                    .frame(width: w * CGFloat(bar.span) - TenseigoSpace.s1, height: TenseigoSpace.s5)
                    .offset(x: w * CGFloat(bar.col) + TenseigoSpace.s1 / 2, y: TenseigoSpace.s6 * CGFloat(bar.lane))
                }
              }
              ForEach(Array(rowLayout.more.enumerated()), id: \.offset) { _, m in
                Button { cal.open(day: m.day) } label: {
                  Text(TenseigoMessages.fill(t.calendarMoreShort, ["n": m.count])).tenseigoText(ts.type.caption, weight: .semibold).foregroundStyle(ts.colors.textMuted)
                }
                .buttonStyle(.plain)
                .tenseigoFocusRing(cornerRadius: TenseigoRadius.sm)
                .accessibilityLabel(TenseigoMessages.fill(t.calendarMoreOf, ["date": TEventCalendar.monthDay(m.day, t), "n": m.count]))
                .offset(x: w * CGFloat(m.col) + TenseigoSpace.s1, y: TenseigoSpace.s6 * CGFloat(cal.lanes - 1))
              }
            }
          }
          .frame(height: TenseigoSpace.s6 * CGFloat(rowLayout.rows))
        }
        .padding(.vertical, TenseigoSpace.s1)
        .overlay(alignment: .bottom) { Rectangle().fill(ts.colors.border).frame(height: 1) }
      }
      ScrollView {
        ZStack(alignment: .topLeading) {
          VStack(spacing: 0) {
            ForEach(0..<24, id: \.self) { h in
              HStack(alignment: .top, spacing: 0) {
                Text(h == 0 ? "" : "\(CalendarDay.pad2(h)):00").monospacedDigit().tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textSubtle)
                  // 글 뒤 간격을 칸 안에 둔다 — 밖에 두면 가로줄이 날 칸보다 오른쪽에서 시작한다
                  .frame(width: gutter - TenseigoSpace.s1, alignment: .trailing)
                  .frame(width: gutter, alignment: .leading)
                  .offset(y: -ts.type.caption.lineHeight / 2)
                  .accessibilityHidden(true)
                Rectangle().fill(ts.colors.border).frame(height: 1)
              }
              .frame(height: hour, alignment: .top)
            }
          }
          GeometryReader { g in
            let w = (g.size.width - gutter) / CGFloat(days.count)
            ForEach(Array(days.enumerated()), id: \.offset) { i, d in
              let blocks = TEventCalendar.layoutDay(d, events: placed)
              ZStack(alignment: .topLeading) {
                ForEach(blocks, id: \.id) { b in
                  if let ev = cal.event(b.id), let p = placed.first(where: { $0.id == b.id }) {
                    TimeBlockView(cal: cal, event: ev, placed: p, block: b, day: d, hour: hour, columnWidth: w, weekView: days.count > 1)
                      .frame(width: w / CGFloat(b.cols) - TenseigoSpace.s1, height: Swift.max(TenseigoSpace.s5, CGFloat(b.bottom - b.top) / 60 * hour))
                      .offset(x: w / CGFloat(b.cols) * CGFloat(b.col), y: CGFloat(b.top) / 60 * hour)
                  }
                }
                if let minute = TEventCalendar.nowMinute(day: d, now: now) {
                  NowLine().frame(width: w).offset(y: CGFloat(minute) / 60 * hour - TenseigoSpace.s1)
                    .accessibilityHidden(true)
                }
              }
              .frame(width: w, height: hour * 24, alignment: .topLeading)
              .overlay(alignment: .leading) { Rectangle().fill(ts.colors.border).frame(width: 1) }
              .offset(x: gutter + w * CGFloat(i))
            }
          }
        }
        .frame(height: hour * 24)
      }
      .frame(height: hour * 10)
      .scrollPosition($scroll)
      // 웹처럼 반 시간 위에서 — 그 시각 눈금 글(반 줄 올려 그린다)이 위 끝에서 잘리지 않게
      .onAppear { scroll.scrollTo(y: Swift.max(0, hour * CGFloat(Swift.min(23, Swift.max(0, cal.startHour))) - hour / 2)) }
    }
  }
}

/// 지금 선 — danger 가로선 + 왼쪽 점
private struct NowLine: View {
  @Environment(\.tenseigo) private var ts

  var body: some View {
    HStack(spacing: 0) {
      Circle().fill(ts.colors.danger).frame(width: TenseigoSpace.s2, height: TenseigoSpace.s2)
      Rectangle().fill(ts.colors.danger).frame(height: TenseigoSpace.s1 / 2)
    }
    .frame(height: TenseigoSpace.s2)
  }
}

/// 시간표의 일정 — 옅은 바탕 + 제목 · 시각. 끌어 옮기고(위아래 눈금 · 주 보기는 옆 날), 아래 끝을 끌어 끝 시각을 바꾼다
private struct TimeBlockView: View {
  let cal: TEventCalendar
  let event: TCalendarEvent
  let placed: TEventCalendar.Placed
  let block: TEventCalendar.TimeBlock
  let day: String
  let hour: CGFloat
  let columnWidth: CGFloat
  let weekView: Bool
  @GestureState private var moveBy: CGSize = .zero
  @GestureState private var stretch: CGFloat = 0
  /// 하드웨어 키보드로 든 일정 — Space 로 들고 화살표로 옮긴 만큼, 놓을 때 한 번에 쓴다(웹과 같다)
  @State private var held: TEventCalendar.KeyLift?
  @FocusState private var focused: Bool
  @Environment(\.tenseigo) private var ts

  var body: some View {
    let c = TEventCalendar.colors(event.tone, ts.colors)
    let t = ts.messages.ui
    let step = cal.snapStep
    let minutePt = hour / 60
    let lift = held.map { TEventCalendar.liftedRange(start: placed.start, end: placed.end, lift: $0, step: step) }
    // 키보드로 든 만큼 — 끝 시각은 최소 길이에 막힌 값 그대로
    let keyDy = CGFloat(held?.minutes ?? 0) * minutePt
    let keyDx = CGFloat(held?.days ?? 0) * columnWidth
    let keyGrow = lift.map { CGFloat(($0.end - $0.start) - (placed.end - placed.start)) * minutePt } ?? 0
    // 끄는 동안 눈금 단위로만 보이게 옮긴다 — 놓기 전까지 값은 그대로
    let dy = CGFloat(TEventCalendar.snapFrom(placed.start, Double(moveBy.height / minutePt), step: step)) * minutePt + keyDy
    let dx = (weekView ? (moveBy.width / columnWidth).rounded() * columnWidth : 0) + keyDx
    let grow = CGFloat(TEventCalendar.snapFrom(placed.end, Double(stretch / minutePt), step: step)) * minutePt + keyGrow
    let dragging = moveBy != .zero || stretch != 0 || held != nil
    let editable = cal.canEdit && !placed.allDay
    let e = ts.elevation[1]
    let r = TenseigoRadius.sm
    // 날을 넘겨 이어지는 쪽 모서리는 각지게(웹 rounded-t/b-none)
    let shape = UnevenRoundedRectangle(topLeadingRadius: block.continuesBefore ? 0 : r, bottomLeadingRadius: block.continuesAfter ? 0 : r, bottomTrailingRadius: block.continuesAfter ? 0 : r, topTrailingRadius: block.continuesBefore ? 0 : r)
    let card = VStack(alignment: .leading, spacing: 0) {
      Text(event.title).tenseigoText(ts.type.caption, weight: .semibold).lineLimit(1)
      Text("\(TEventCalendar.fromMinutes(placed.start).suffix(5))~\(TEventCalendar.fromMinutes(placed.end).suffix(5))").monospacedDigit().tenseigoText(ts.type.caption).lineLimit(1)
    }
    .foregroundStyle(c.fg)
    .padding(.horizontal, TenseigoSpace.s1)
    .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
    .padding(.bottom, -grow)
    .background(c.bg, in: shape)
    .overlay(alignment: .leading) { Rectangle().fill(c.dot).frame(width: TenseigoSpace.s1 / 2) }
    .clipShape(shape)
    .overlay(alignment: .bottom) {
      // 다음 날로 이어지면 끝이 여기 없으므로 손잡이도 없다
      if editable && !block.continuesAfter {
        // 끝 시각 손잡이 — 아래 끝 띠
        Color.clear.frame(height: TenseigoSpace.s2).contentShape(Rectangle())
          .offset(y: grow)
          .gesture(DragGesture(minimumDistance: TenseigoSpace.s1).updating($stretch) { v, s, _ in s = v.translation.height }.onEnded { v in
            let m = TEventCalendar.snapFrom(placed.end, Double(v.translation.height / minutePt), step: step)
            let r = TEventCalendar.resize(start: TEventCalendar.fromMinutes(placed.start), end: TEventCalendar.fromMinutes(placed.end), minutes: m, minDuration: step)
            cal.change(event.id, to: r)
          })
          .swipeBackYield()
          .accessibilityHidden(true)
      }
    }
    .shadow(color: .black.opacity(dragging ? e.opacity : 0), radius: e.blur / 2, y: dragging ? e.y : 0)
    .contentShape(Rectangle())
    Group {
      // 고를 수 있으면 버튼 — 전체 키보드 접근에서도 포커스를 받는다
      if cal.selectable {
        Button { cal.select(event.id) } label: { card }.buttonStyle(.plain).tenseigoFocusRing(cornerRadius: r)
      } else {
        card
      }
    }
    // 옮길 수 있으면 하드웨어 키보드로 들고 옮긴다 — 고를 수 없는 일정도 Tab 으로 포커스를 받는다
    .modifier(KeyLiftKeys(
      enabled: editable, selectable: cal.selectable, weekView: weekView, step: step, duration: placed.end - placed.start, cornerRadius: r, held: $held, focused: $focused,
      say: { AccessibilityNotification.Announcement($0).post() },
      picked: TenseigoMessages.fill(t.calendarPicked, ["label": TEventCalendar.eventLabel(event.title, placed, t)]),
      cancelled: t.calendarCancelled,
      when: { l in
        let range = TEventCalendar.liftedRange(start: placed.start, end: placed.end, lift: l, step: step)
        return TEventCalendar.whenText(TEventCalendar.Placed(id: event.id, allDay: false, startDay: "", endDay: "", start: range.start, end: range.end), t)
      },
      commit: { l in
        let range = TEventCalendar.liftedRange(start: placed.start, end: placed.end, lift: l, step: step)
        cal.change(event.id, to: (TEventCalendar.fromMinutes(range.start), TEventCalendar.fromMinutes(range.end)))
      }
    ))
    .offset(x: dx, y: dy)
    .zIndex(dragging ? 1 : 0)
    .simultaneousGesture(DragGesture(minimumDistance: TenseigoSpace.s2).updating($moveBy) { v, s, _ in s = v.translation }.onEnded { v in
      let m = TEventCalendar.snapFrom(placed.start, Double(v.translation.height / minutePt), step: step)
      let days = weekView ? Int((v.translation.width / columnWidth).rounded()) : 0
      cal.change(event.id, to: TEventCalendar.move(start: TEventCalendar.fromMinutes(placed.start), end: TEventCalendar.fromMinutes(placed.end), days: days, minutes: m))
    }, including: editable ? .all : .subviews)
    .swipeBackYield(editable)
    .accessibilityElement(children: .ignore)
    .accessibilityLabel(TEventCalendar.eventLabel(event.title, placed, t))
    .accessibilityAddTraits(cal.selectable ? .isButton : [])
    .accessibilityAction { cal.select(event.id) }
    .accessibilityHint(editable ? TenseigoMessages.fill(t.calendarSwipeHint, ["n": step]) : "")
    .modifier(AdjustMinutes(enabled: editable) { dir in
      cal.change(event.id, to: TEventCalendar.move(start: TEventCalendar.fromMinutes(placed.start), end: TEventCalendar.fromMinutes(placed.end), days: 0, minutes: dir * step))
    })
    // 끌기 대신 — 읽기 프로그램 동작으로 하루씩(주 보기) · 끝 시각을 눈금만큼
    .modifier(MoveActions(enabled: editable, weekView: weekView, endEditable: !block.continuesAfter, step: step, messages: t) { lift in
      let range = TEventCalendar.liftedRange(start: placed.start, end: placed.end, lift: lift, step: step)
      cal.change(event.id, to: (TEventCalendar.fromMinutes(range.start), TEventCalendar.fromMinutes(range.end)))
    })
  }
}

/// 읽기 프로그램 동작 — 하루 앞 · 뒤(주 보기), 끝 시각 늦추기 · 당기기. 위아래 쓸기(시각)는 AdjustMinutes
private struct MoveActions: ViewModifier {
  let enabled: Bool
  let weekView: Bool
  let endEditable: Bool
  let step: Int
  let messages: TenseigoMessages.UI
  let apply: (TEventCalendar.KeyLift) -> Void

  func body(content: Content) -> some View {
    content
      .accessibilityActions {
        if enabled && weekView {
          Button(messages.calendarMoveDayEarlier) { apply(.init(days: -1)) }
          Button(messages.calendarMoveDayLater) { apply(.init(days: 1)) }
        }
        if enabled && endEditable {
          Button(TenseigoMessages.fill(messages.calendarEndLater, ["n": step])) { apply(.init(grow: step)) }
          Button(TenseigoMessages.fill(messages.calendarEndEarlier, ["n": step])) { apply(.init(grow: -step)) }
        }
      }
  }
}

/// 하드웨어 키보드 들기 — Space 로 들고, 화살표로 옮기고(Shift+위아래는 끝 시각), Space · Return 으로 놓고, Esc 로 취소. 포커스가 떠나면 취소
private struct KeyLiftKeys: ViewModifier {
  let enabled: Bool
  let selectable: Bool
  let weekView: Bool
  let step: Int
  let duration: Int
  let cornerRadius: CGFloat
  @Binding var held: TEventCalendar.KeyLift?
  var focused: FocusState<Bool>.Binding
  let say: (String) -> Void
  let picked: String
  let cancelled: String
  let when: (TEventCalendar.KeyLift) -> String
  let commit: (TEventCalendar.KeyLift) -> Void

  func body(content: Content) -> some View {
    if enabled {
      content
        // 고를 수 있는 일정은 이미 버튼이라 포커스를 받는다 — 아니면 여기서 받게 하고 고리도 그린다
        .focusable(!selectable)
        .focused(focused)
        .modifier(OwnFocusRing(enabled: !selectable, cornerRadius: cornerRadius, focused: focused.wrappedValue))
        .onKeyPress(keys: [.space, .return, .escape, .upArrow, .downArrow, .leftArrow, .rightArrow]) { handle($0) }
        .onChange(of: focused.wrappedValue) { _, now in
          guard !now, held != nil else { return }
          held = nil
          say(cancelled)
        }
    } else {
      content
    }
  }

  private func handle(_ press: KeyPress) -> KeyPress.Result {
    switch press.key {
    case .space, .return:
      if let lift = held {
        held = nil
        commit(lift)
        return .handled
      }
      // Return 은 들지 않는다 — 고를 수 있는 일정의 버튼 누름으로 넘긴다
      guard press.key == .space else { return .ignored }
      held = TEventCalendar.KeyLift()
      say(picked)
      return .handled
    case .escape:
      guard held != nil else { return .ignored }
      held = nil
      say(cancelled)
      return .handled
    default:
      guard let lift = held, let key = TEventCalendar.LiftKey(press.key),
        let next = TEventCalendar.lifted(lift, key: key, shift: press.modifiers.contains(.shift), weekView: weekView, step: step, duration: duration)
      else { return .ignored }
      held = next
      say(when(next))
      return .handled
    }
  }
}

/// 버튼이 아닌 일정이 키보드 포커스를 받을 때의 고리 — 버튼이면 tenseigoFocusRing 이 이미 그린다
private struct OwnFocusRing: ViewModifier {
  let enabled: Bool
  let cornerRadius: CGFloat
  let focused: Bool
  @Environment(\.tenseigo) private var ts

  func body(content: Content) -> some View {
    content
      .focusEffectDisabled()
      .overlay {
        RoundedRectangle(cornerRadius: FocusRingGeometry.cornerRadius(for: cornerRadius))
          .stroke(ts.colors.focus, lineWidth: FocusRingGeometry.width)
          .padding(-FocusRingGeometry.outset)
          .opacity(enabled && focused ? 1 : 0)
          .allowsHitTesting(false)
      }
  }
}

/// 읽기 프로그램의 위아래 쓸기로 눈금만큼 옮긴다 — 옮길 수 있는 일정에만
private struct AdjustMinutes: ViewModifier {
  let enabled: Bool
  let move: (Int) -> Void

  func body(content: Content) -> some View {
    if enabled {
      content.accessibilityAdjustableAction { d in
        switch d {
        case .increment: move(1)
        case .decrement: move(-1)
        @unknown default: break
        }
      }
    } else {
      content
    }
  }
}
