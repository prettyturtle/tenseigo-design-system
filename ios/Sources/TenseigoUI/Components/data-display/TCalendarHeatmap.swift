import SwiftUI

/// 학습 기록 달력 — 그날 공부한 양만큼 계절 포인트 색이 진해진다(없음 · 조금 · 보통 · 많이).
/// `month` 는 한 달 달력(`selected` 바인딩을 주면 날짜를 누를 수 있다), `weeks` 는 최근 몇 주를 작은 칸으로 보이는 읽기 전용 요약.
/// 날짜는 'YYYY-MM-DD' 글자라 시간대 영향이 없다. `today` 를 주지 않으면 화면이 뜬 뒤 기기 날짜로 채운다. 색만으로 알리지 않고 날짜마다 학습량을 읽어 준다
public struct TCalendarHeatmap: View {
  /// 한 달 달력 · 최근 몇 주 요약
  public enum Layout: Sendable {
    case month, weeks
  }

  /// 주 시작
  public enum WeekStart: Int, Sendable {
    case sunday = 0, monday = 1
  }

  private let values: [String: Double]
  private let layout: Layout
  private let month: String?
  private let weeks: Int
  private let todayKey: String?
  private let selection: Binding<String>?
  private let thresholds: (Double, Double)
  private let unit: String?
  private let weekStart: WeekStart
  private let label: String?
  private let legend: Bool
  private let fixedWeeks: Bool
  private let restDays: Set<String>
  @State private var deviceToday: CalendarDay?
  @State private var picks = 0
  @Environment(\.tenseigo) private var ts

  /// `data` 는 날짜별 학습량, `thresholds` 는 보통 · 많이가 시작하는 값, `unit` 은 읽어 줄 단위(기본 「분」), `restDays` 는 보건실 쉬는 날
  public init(
    data: [(date: String, value: Double)],
    layout: Layout = .month,
    month: String? = nil,
    weeks: Int = 12,
    today: String? = nil,
    selected: Binding<String>? = nil,
    thresholds: [Double] = [15, 30],
    unit: String? = nil,
    weekStartsOn: WeekStart = .sunday,
    label: String? = nil,
    legend: Bool = true,
    fixedWeeks: Bool = false,
    restDays: [String] = []
  ) {
    values = Dictionary(data.map { ($0.date, $0.value) }, uniquingKeysWith: { _, last in last })
    self.layout = layout
    self.month = month
    self.weeks = weeks
    todayKey = today
    selection = selected
    self.thresholds = (thresholds.first ?? 15, thresholds.dropFirst().first ?? 30)
    self.unit = unit
    weekStart = weekStartsOn
    self.label = label
    self.legend = legend
    self.fixedWeeks = fixedWeeks
    self.restDays = Set(restDays)
  }

  public var body: some View {
    let today = Self.day(key: todayKey) ?? deviceToday
    VStack(alignment: .leading, spacing: TenseigoSpace.s3) {
      switch layout {
      case .month: monthGrid(today: today)
      case .weeks: weekStrip(today: today)
      }
      if legend { legendRow }
    }
    .tenseigoHaptic(.selection, trigger: picks)
    .onAppear {
      // 오늘은 화면이 뜬 뒤에 — 그리는 중에 기기 시계를 읽지 않는다
      if todayKey == nil { deviceToday = CalendarDay(date: .now, timeZone: .current) }
    }
  }

  // MARK: 한 달 달력

  @ViewBuilder private func monthGrid(today: CalendarDay?) -> some View {
    let t = ts.messages.ui
    let focus = CalendarDay(key: month.map { "\($0)-01" }) ?? today.map { CalendarDay(year: $0.year, month: $0.month, day: 1) }
    let cells = focus.map { Self.monthCells(year: $0.year, month: $0.month, weekStart: weekStart, fixedWeeks: fixedWeeks) } ?? Array(repeating: nil, count: 35)
    Grid(horizontalSpacing: TenseigoSpace.s1, verticalSpacing: TenseigoSpace.s1) {
      GridRow {
        ForEach(0..<7, id: \.self) { i in
          let w = (i + weekStart.rawValue) % 7
          Text(t.weekdays.indices.contains(w) ? t.weekdays[w] : "").tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textSubtle)
            .frame(maxWidth: .infinity)
            .accessibilityHidden(true)
        }
      }
      ForEach(0..<(cells.count / 7), id: \.self) { row in
        GridRow {
          ForEach(0..<7, id: \.self) { col in
            if let d = cells[row * 7 + col] {
              dayCell(d, today: today)
            } else {
              Color.clear.frame(maxWidth: .infinity, minHeight: TenseigoComponent.Heatmap.dayMin).accessibilityHidden(true)
            }
          }
        }
      }
    }
    .accessibilityElement(children: .contain)
    .accessibilityLabel(label ?? t.heatLabel)
  }

  private func dayCell(_ d: CalendarDay, today: CalendarDay?) -> some View {
    let value = values[d.key] ?? 0
    let level = Self.level(value, thresholds: thresholds)
    let future = today.map { d > $0 } ?? false
    let isToday = d == today
    let isSelected = selection?.wrappedValue == d.key
    let rest = restDays.contains(d.key)
    let look = Self.look(level: level, future: future, colors: ts.colors)
    let face = Text("\(d.day)")
      .monospacedDigit()
      .tenseigoText(ts.type.caption, weight: isToday ? .bold : nil)
      .foregroundStyle(look.text)
      .frame(maxWidth: .infinity, minHeight: TenseigoComponent.Heatmap.dayMin)
      .aspectRatio(1, contentMode: .fit)
      .background(look.fill, in: RoundedRectangle(cornerRadius: TenseigoRadius.md))
      .overlay {
        if future { RoundedRectangle(cornerRadius: TenseigoRadius.md).strokeBorder(ts.colors.border, lineWidth: 1) }
        if isSelected { RoundedRectangle(cornerRadius: TenseigoRadius.md).strokeBorder(ts.colors.text, lineWidth: TenseigoSpace.s1 / 2) }
      }
      .overlay(alignment: .bottom) {
        if isToday { Circle().fill(look.text).frame(width: TenseigoSpace.s1, height: TenseigoSpace.s1).padding(.bottom, TenseigoSpace.s1) }
      }
      .overlay(alignment: .topTrailing) {
        // 글자 색을 따라 어느 단계 칸에서도 보인다
        if rest { TIcon(.bandage, size: .sm).foregroundStyle(look.text).scaleEffect(TenseigoSpace.s3 / TenseigoIcon.sizeSm).padding(TenseigoSpace.s1 / 2) }
      }
      .animation(TenseigoEase.standard(TenseigoDuration.base), value: level)
    let name = Self.dayName(d, value: value, today: isToday, future: future, rest: rest, unit: unit ?? ts.messages.ui.heatUnit, t: ts.messages.ui)
    return Group {
      if let selection {
        Button {
          picks += 1
          selection.wrappedValue = d.key
        } label: { face }
          .buttonStyle(TPressStyle(shape: RoundedRectangle(cornerRadius: TenseigoRadius.md)))
          .disabled(future)
          // 칸 사이 틈의 절반씩 넓힌다 — 칸 40 이면 44, 이웃 칸과 겹치지 않는다
          .contentShape(Rectangle().inset(by: -TenseigoSpace.s1 / 2))
          .tenseigoFocusRing(cornerRadius: TenseigoRadius.md)
          .accessibilityLabel(name)
          .accessibilityAddTraits(isSelected ? .isSelected : [])
      } else {
        face.accessibilityElement(children: .ignore).accessibilityLabel(name)
      }
    }
  }

  // MARK: 최근 몇 주

  @ViewBuilder private func weekStrip(today: CalendarDay?) -> some View {
    let t = ts.messages.ui
    let cols = Self.columns(today: today, weeks: weeks, weekStart: weekStart)
    let days = cols.flatMap { $0 }.compactMap(\.self)
    let summary = Self.summary(days: days, values: values, rest: restDays, label: label ?? t.heatLabel, weeks: weeks, unit: unit ?? t.heatUnit, t: t)
    let cell = TenseigoComponent.Heatmap.cell
    HStack(spacing: TenseigoSpace.s1) {
      ForEach(Array(cols.enumerated()), id: \.offset) { _, col in
        VStack(spacing: TenseigoSpace.s1) {
          ForEach(Array(col.enumerated()), id: \.offset) { _, d in
            let level = Self.level(d.map { values[$0.key] ?? 0 } ?? 0, thresholds: thresholds)
            let look = Self.look(level: level, future: false, colors: ts.colors)
            RoundedRectangle(cornerRadius: TenseigoRadius.sm)
              .fill(look.fill)
              .overlay { if d != nil && d == today { RoundedRectangle(cornerRadius: TenseigoRadius.sm).strokeBorder(ts.colors.text, lineWidth: 1) } }
              .overlay { if let d, restDays.contains(d.key) { Circle().fill(Self.restDot(level, ts.colors)).padding(TenseigoSpace.s1) } }
              .frame(width: cell, height: cell)
              .opacity(d == nil ? 0 : 1)
          }
        }
      }
    }
    // 웹 overflow-hidden — 주 수가 많으면 부모 밖으로 넘치지 않고 잘린다
    .frame(maxWidth: .infinity, alignment: .leading)
    .clipped()
    .accessibilityElement(children: .ignore)
    .accessibilityLabel(summary)
    .accessibilityAddTraits(.isImage)
  }

  // MARK: 범례

  private var legendRow: some View {
    let t = ts.messages.ui
    let cell = TenseigoComponent.Heatmap.cell
    return HStack(spacing: TenseigoSpace.s1) {
      Spacer(minLength: 0)
      Text(t.heatLess).tenseigoText(ts.type.caption).padding(.trailing, TenseigoSpace.s1)
      ForEach(0..<4, id: \.self) { l in
        RoundedRectangle(cornerRadius: TenseigoRadius.sm).fill(Self.look(level: l, future: false, colors: ts.colors).fill).frame(width: cell, height: cell)
      }
      Text(t.heatMore).tenseigoText(ts.type.caption).padding(.leading, TenseigoSpace.s1)
      if !restDays.isEmpty {
        Group {
          if layout == .weeks {
            RoundedRectangle(cornerRadius: TenseigoRadius.sm).fill(ts.colors.surface2)
              .overlay { Circle().fill(ts.colors.accentStrong).padding(TenseigoSpace.s1) }
              .frame(width: cell, height: cell)
          } else {
            // 웹 범례 반창고 size-3(12) — 칸 안 반창고처럼 sm(16)을 줄인다
            TIcon(.bandage, size: .sm).scaleEffect(TenseigoSpace.s3 / TenseigoIcon.sizeSm)
          }
        }
        .padding(.leading, TenseigoSpace.s3)
        Text(t.restDay).tenseigoText(ts.type.caption).padding(.leading, TenseigoSpace.s1)
      }
    }
    .foregroundStyle(ts.colors.textSubtle)
    .accessibilityHidden(true)
  }

  // MARK: - 화면과 테스트가 같이 쓰는 규칙

  /// 학습량 → 0(없음) · 1(조금) · 2(보통) · 3(많이). thresholds 는 2단계 · 3단계가 시작하는 값(웹 heatLevel 과 같다)
  nonisolated static func level(_ value: Double, thresholds: (Double, Double)) -> Int {
    guard value > 0 else { return 0 }
    if value < thresholds.0 { return 1 }
    if value < thresholds.1 { return 2 }
    return 3
  }

  /// 단계별 섞음 비율 — 웹 color-mix(accent 20% · 45%, surface)
  nonisolated static let mix1 = 0.2 // tokens-only: 웹 CalendarHeatmap 1단계 color-mix 20%
  nonisolated static let mix2 = 0.45 // tokens-only: 웹 CalendarHeatmap 2단계 color-mix 45%

  struct Look {
    let fill: Color
    let text: Color
  }

  /// 단계별 칸 색 — 1·2단계는 계절 포인트를 면에 섞고 글자는 text, 3단계는 accentStrong 위 onAccent. 미래는 바탕 없이 선 + textSubtle
  nonisolated static func look(level: Int, future: Bool, colors c: TenseigoColors) -> Look {
    if future { return Look(fill: .clear, text: c.textSubtle) }
    switch level {
    case 1: return Look(fill: c.surface.mix(with: c.accent, by: mix1), text: c.text)
    case 2: return Look(fill: c.surface.mix(with: c.accent, by: mix2), text: c.text)
    case 3: return Look(fill: c.accentStrong, text: c.onAccent)
    default: return Look(fill: c.surface2, text: c.textMuted)
    }
  }

  /// 몇 주 칸의 쉬는 날 점 — 3단계(accentStrong) 칸 위는 onAccent
  nonisolated static func restDot(_ level: Int, _ c: TenseigoColors) -> Color {
    level == 3 ? c.onAccent : c.accentStrong
  }

  /// 한 달 칸 — 앞뒤 빈 칸은 nil, 칸 수는 7의 배수(fixedWeeks 면 늘 42)
  nonisolated static func monthCells(year: Int, month: Int, weekStart: WeekStart, fixedWeeks: Bool) -> [CalendarDay?] {
    let first = CalendarDay(year: year, month: month, day: 1)
    let lead = (first.weekday - weekStart.rawValue + 7) % 7
    var cells: [CalendarDay?] = Array(repeating: nil, count: lead)
    var d = first
    while d.month == month {
      cells.append(d)
      d = d.adding(days: 1)
    }
    while cells.count % 7 != 0 || (fixedWeeks && cells.count < 42) { cells.append(nil) }
    return cells
  }

  /// end 가 든 주까지 weeks 주 — 열 = 한 주(7칸), end 뒤(미래)는 nil(웹 weekColumns 와 같다)
  /// 최근 몇 주의 칸 — 오늘을 모르는 첫 그림은 빈 칸(주 수가 음수면 0줄)
  nonisolated static func columns(today: CalendarDay?, weeks: Int, weekStart: WeekStart) -> [[CalendarDay?]] {
    today.map { weekColumns(end: $0, weeks: weeks, weekStart: weekStart) } ?? Array(repeating: Array(repeating: nil, count: 7), count: Swift.max(0, weeks))
  }

  /// 오늘 날짜 — 웹 normalizeDate 처럼 ISO 날짜시간이면 앞 10자(날짜)만
  nonisolated static func day(key: String?) -> CalendarDay? { CalendarDay(key: key.map { String($0.prefix(10)) }) }

  nonisolated static func weekColumns(end: CalendarDay, weeks: Int, weekStart: WeekStart) -> [[CalendarDay?]] {
    let lastStart = end.adding(days: -((end.weekday - weekStart.rawValue + 7) % 7))
    return (0..<Swift.max(0, weeks)).map { w in
      let start = lastStart.adding(days: -(weeks - 1 - w) * 7)
      return (0..<7).map { i in
        let day = start.adding(days: i)
        return day > end ? nil : day
      }
    }
  }

  /// 날짜 읽기 — 「11월 5일 (오늘), 25분 학습, 보건실 쉬는 날」
  nonisolated static func dayName(_ d: CalendarDay, value: Double, today: Bool, future: Bool, rest: Bool, unit: String, t: TenseigoMessages.UI) -> String {
    let date = TenseigoMessages.fill(t.monthDay, ["m": d.month, "d": d.day]) + (today ? t.todayMark : "")
    let amount = value > 0 ? TenseigoMessages.fill(t.heatStudied, ["n": SliderMath.plain(value), "unit": unit]) : future ? t.notYet : t.noRecord
    return "\(date), \(amount)" + (rest ? ", \(t.restDay)" : "")
  }

  /// 몇 주 요약 읽기 — 「학습 기록: 최근 12주 중 46일 학습, 합계 1320분」(+ 쉬는 날 수)
  nonisolated static func summary(days: [CalendarDay], values: [String: Double], rest: Set<String>, label: String, weeks: Int, unit: String, t: TenseigoMessages.UI) -> String {
    let active = days.filter { (values[$0.key] ?? 0) > 0 }.count
    let total = days.reduce(0) { $0 + (values[$1.key] ?? 0) }
    let base = TenseigoMessages.fill(t.heatSummary, ["label": label, "weeks": weeks, "days": active, "total": SliderMath.plain(total), "unit": unit])
    let restCount = days.filter { rest.contains($0.key) }.count
    return restCount > 0 ? "\(base), \(TenseigoMessages.fill(t.restDaySummary, ["n": restCount]))" : base
  }
}
