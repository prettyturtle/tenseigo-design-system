import Testing
@testable import TenseigoUI

// 기대값은 웹 Calendar · DatePicker · TimePicker · WheelPicker 의 도우미가 같은 입력에서 내는 값이다(Node 에서 돌려 얻음)
@Suite struct CalendarDays {
  let ko = TenseigoMessages.builtin(.ko).ui
  let ja = TenseigoMessages.builtin(.ja).ui

  @Test func fullNamesLikeTheWeb() {
    let days = ["2026-11-05", "2024-02-29", "2000-01-01"].compactMap { CalendarDay(key: $0) }
    #expect(days.map { $0.fullName(ko) } == ["2026년 11월 5일 (목)", "2024년 2월 29일 (목)", "2000년 1월 1일 (토)"])
    #expect(days.map { $0.fullName(ja) } == ["2026年11月5日(木)", "2024年2月29日(木)", "2000年1月1日(土)"])
  }

  @Test func parsingRejectsImpossibleDays() {
    #expect(CalendarDay(key: "2026-02-30") == nil)
    #expect(CalendarDay(key: "2026-2-3") == nil)
    #expect(CalendarDay(key: "2024-02-29")?.key == "2024-02-29")
  }

  @Test func monthsClampToTheLastDay() {
    let got = [("2026-01-31", 1), ("2024-01-31", 1), ("2026-03-31", -1), ("2026-12-15", 1)].map { CalendarDay(key: $0.0)!.adding(months: $0.1).key }
    #expect(got == ["2026-02-28", "2024-02-29", "2026-02-28", "2027-01-15"])
  }

  @Test func gridIsSixWeeksFromSunday() {
    let got = ["2026-11-18", "2026-02-10", "2026-03-01"].map { k -> [String] in
      let g = CalendarDay(key: k)!.monthGrid
      return [g[0].key, g[41].key, "\(g.count)"]
    }
    #expect(got == [["2026-11-01", "2026-12-12", "42"], ["2026-02-01", "2026-03-14", "42"], ["2026-03-01", "2026-04-11", "42"]])
  }
}

@Suite struct DatePicker {
  let ko = TenseigoMessages.builtin(.ko).ui
  let ja = TenseigoMessages.builtin(.ja).ui

  @Test func periodKeysLikeTheWeb() {
    let keys = ["2026-11-05", "2026-11-01", "2026-01-03"].map { k in TDatePicker.Granularity.allCases.map { TDatePicker.periodKey(CalendarDay(key: k)!, $0) } }
    #expect(keys == [["2026-11-05", "2026-11-01", "2026-11", "2026"], ["2026-11-01", "2026-11-01", "2026-11", "2026"], ["2026-01-03", "2025-12-28", "2026-01", "2026"]])
  }

  @Test(arguments: [TenseigoLanguage.ko, .ja])
  func periodTextsLikeTheWeb(_ language: TenseigoLanguage) {
    let t = TenseigoMessages.builtin(language).ui
    let got = [TDatePicker.formatPeriod("2026-11-22", .week, t), TDatePicker.formatPeriod("2026-12-27", .week, t), TDatePicker.formatPeriod("2026-03", .month, t), TDatePicker.formatPeriod("2026", .year, t), TDatePicker.formatPeriod("2026-11-05", .day, t)]
    let web = language == .ko
      ? ["2026년 11월 22일 ~ 11월 28일", "2026년 12월 27일 ~ 1월 2일", "2026년 3월", "2026년", "2026년 11월 5일 (목)"]
      : ["2026年11月22日〜11月28日", "2026年12月27日〜1月2日", "2026年3月", "2026年", "2026年11月5日(木)"]
    #expect(got == web)
  }

  @Test func badValuesShowNothing() {
    // 웹은 13월을 다음 해 1월로 넘기지만, 여기서는 틀린 값으로 본다
    #expect(TDatePicker.formatPeriod("2026-13", .month, ko) == "")
    #expect(TDatePicker.periodDay("26", .year) == nil)
  }

  @Test func rangeComparesTheSameLeadingPart() {
    #expect(TDatePicker.isOut("2027-01", min: nil, max: "2026-12"))
    #expect(!TDatePicker.isOut("2026-12", min: nil, max: "2026-12-31"))
    #expect(TDatePicker.isOut("1989", min: "1990", max: "2030"))
    #expect(!TDatePicker.isOut("2005-01-01", min: "2005-01-01", max: "2020-12-31"))
    #expect(TCalendar.outOfRange(CalendarDay(key: "2004-12-31")!, min: CalendarDay(key: "2005-01-01"), max: nil))
  }
}

@Suite struct TimePicker {
  @Test func labelsLikeTheWeb() {
    let input = ["00:00", "07:30", "12:05", "19:30", "23:59", "24:00"]
    #expect(input.map { TTimePicker.format($0, TenseigoMessages.builtin(.ko).ui, .h12) } == ["오전 12:00", "오전 7:30", "오후 12:05", "오후 7:30", "오후 11:59", ""])
    #expect(input.map { TTimePicker.format($0, TenseigoMessages.builtin(.ja).ui, .h12) } == ["午前12:00", "午前7:30", "午後12:05", "午後7:30", "午後11:59", ""])
    #expect(TTimePicker.format("07:30", TenseigoMessages.builtin(.ko).ui, .h24) == "07:30")
  }

  @Test func wheelRoundTripLikeTheWeb() {
    #expect(TTimePicker.toWheel("19:30", .h12, 5) == ["pm", "7", "30"])
    #expect(TTimePicker.toWheel("00:07", .h12, 5) == ["am", "12", "5"])
    #expect(TTimePicker.toWheel("12:59", .h12, 10) == ["pm", "12", "50"])
    #expect(TTimePicker.toWheel("09:30", .h24, 1) == ["9", "30"])
    #expect(TTimePicker.toWheel("", .h12, 1) == ["am", "12", "0"])
    #expect(TTimePicker.fromWheel(["pm", "7", "30"], .h12) == "19:30")
    #expect(TTimePicker.fromWheel(["am", "12", "5"], .h12) == "00:05")
    #expect(TTimePicker.fromWheel(["pm", "12", "0"], .h12) == "12:00")
    #expect(TTimePicker.fromWheel(["9", "30"], .h24) == "09:30")
  }

  @Test func parseOnlyTwoDigitTimes() {
    #expect(["7:30", "07:3", "24:00", "23:59"].map { TTimePicker.parse($0) != nil } == [false, false, false, true])
  }

  @Test func minuteColumnFollowsTheStep() {
    let cols = TTimePicker.columns(TenseigoMessages.builtin(.ko).ui, .h12, 15)
    #expect(cols.map(\.id) == ["meridiem", "hour", "minute"])
    #expect(cols[2].options.map(\.label) == ["00", "15", "30", "45"])
    #expect(cols[1].options.first?.value == "12")
  }
}

@Suite struct WheelPicker {
  let options: [TWheelPicker.Option] = [.init(value: "a", label: "a", disabled: true), .init(value: "b", label: "b"), .init(value: "c", label: "c", disabled: true), .init(value: "d", label: "d", disabled: true), .init(value: "e", label: "e")]

  @Test func skipsDisabledRowsLikeTheWeb() {
    #expect([(0, 1), (2, 1), (2, -1), (3, 1), (3, -1), (4, -1)].map { TWheelPicker.step(options, $0.0, $0.1) } == [1, 4, 1, 4, 1, 4])
  }

  @Test func unknownValueShowsTheFirstEnabledRow() {
    let col = TWheelPicker.Column(id: "x", label: "x", options: options)
    #expect(TWheelPicker.shown([], 0, col) == "b")
    #expect(TWheelPicker.shown(["zz"], 0, col) == "b")
    #expect(TWheelPicker.shown(["e"], 0, col) == "e")
  }
}

@Suite struct DatePickerPick {
  /// 주 고르기 — min 이 주 가운데(수 25일)면 그 주의 25일 뒤 날은 고르고, 앞 날은 막는다(주 첫 일요일 22일로 견주지 않는다)
  @Test func weekPickChecksTheTappedDay() {
    let thu = CalendarDay(key: "2026-11-26")!, mon = CalendarDay(key: "2026-11-23")!
    #expect(TDatePicker.canPick(thu, .week, min: "2026-11-25", max: nil))
    #expect(!TDatePicker.canPick(mon, .week, min: "2026-11-25", max: nil))
    #expect(TDatePicker.canPick(thu, .day, min: "2026-11-25", max: "2026-11-30"))
    #expect(!TDatePicker.canPick(CalendarDay(key: "2026-12-01")!, .day, min: nil, max: "2026-11-30"))
  }

  /// 월 · 연은 기간 값으로 — 월 가운데 min 이어도 그 달은 고른다
  @Test func monthAndYearUsePeriods() {
    let d = CalendarDay(key: "2026-11-02")!
    #expect(TDatePicker.canPick(d, .month, min: "2026-11-25", max: nil))
    #expect(!TDatePicker.canPick(CalendarDay(key: "2026-10-31")!, .month, min: "2026-11-25", max: nil))
    #expect(TDatePicker.canPick(d, .year, min: "2026-11-25", max: nil))
  }
}
