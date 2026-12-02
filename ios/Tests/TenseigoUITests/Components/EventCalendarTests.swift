import SwiftUI
import Testing
@testable import TenseigoUI

@Suite struct EventCalendar {
  typealias E = TEventCalendar
  let seoul = TimeZone(identifier: "Asia/Seoul")!

  @Test func wallMinutesRoundTrip() {
    #expect(E.fromMinutes(E.toMinutes("2026-11-27T09:30")) == "2026-11-27T09:30")
    #expect(E.toMinutes("2026-11-28") - E.toMinutes("2026-11-27") == 1440)
    #expect(E.fromMinutes(E.toMinutes("2026-11-27T23:45") + 30) == "2026-11-28T00:15")
  }

  @Test func zonedISOBecomesSeoulWallTime() {
    #expect(E.wallTime("2026-11-27T00:30Z", seoul) == "2026-11-27T09:30")
    #expect(E.wallTime("2026-11-27T09:30:00+09:00", seoul) == "2026-11-27T09:30")
    #expect(E.wallTime("2026-11-27T09:30", seoul) == "2026-11-27T09:30")
    #expect(E.wallTime("2026-11-27", seoul) == "2026-11-27")
  }

  @Test func placingEvents() {
    let all = E.place(TCalendarEvent(id: "a", title: "공개", start: "2026-11-27", end: "2026-11-29"), seoul)
    #expect(all.allDay && all.startDay == "2026-11-27" && all.endDay == "2026-11-29")
    // 0시에 끝나는 일정은 앞날까지만
    let night = E.place(TCalendarEvent(id: "b", title: "야간", start: "2026-11-27T22:00", end: "2026-11-28T00:00"), seoul)
    #expect(!night.allDay && night.endDay == "2026-11-27")
  }

  @Test func weeksStartOnTheChosenDay() {
    #expect(E.weekOf("2026-11-27", .sunday).first == "2026-11-22")
    #expect(E.weekOf("2026-11-27", .monday).first == "2026-11-23")
    let grid = E.monthWeeks("2026-11-15", .sunday)
    #expect(grid.count == 6 && grid[0][0] == "2026-11-01" && grid[5][6] == "2026-12-12")
    #expect(E.step("2026-01-31", mode: .month, by: 1) == "2026-02-28" && E.step("2026-11-27", mode: .week, by: -1) == "2026-11-20")
  }

  @Test func spanBarsLaneAndOverflow() {
    let days = E.weekOf("2026-11-25", .sunday)
    let evs = [
      TCalendarEvent(id: "long", title: "기간", start: "2026-11-20", end: "2026-11-24"),
      TCalendarEvent(id: "a", title: "가", start: "2026-11-23T09:00", end: "2026-11-23T10:00"),
      TCalendarEvent(id: "b", title: "나", start: "2026-11-23T11:00", end: "2026-11-23T12:00"),
    ].map { E.place($0, seoul) }
    let all = E.layoutSpans(days: days, events: evs, maxRows: 5)
    let long = all.bars.first { $0.id == "long" }!
    #expect(long.col == 0 && long.span == 3 && long.continuesBefore && !long.continuesAfter && long.lane == 0)
    #expect(all.rows == 3 && all.more.isEmpty)
    // 두 줄만 보이면 23일은 한 줄 + 「1개 더」가 아니라 마지막 줄 자리에 「2개 더」
    let tight = E.layoutSpans(days: days, events: evs, maxRows: 2)
    #expect(tight.more == [E.MoreMark(col: 1, day: "2026-11-23", count: 2)])
  }

  @Test func overlappingBlocksShareColumns() {
    let evs = [
      TCalendarEvent(id: "a", title: "가", start: "2026-11-27T09:00", end: "2026-11-27T10:30"),
      TCalendarEvent(id: "b", title: "나", start: "2026-11-27T10:00", end: "2026-11-27T11:00"),
      TCalendarEvent(id: "c", title: "다", start: "2026-11-27T13:00", end: "2026-11-27T14:00"),
    ].map { E.place($0, seoul) }
    let blocks = E.layoutDay("2026-11-27", events: evs)
    #expect(blocks.map(\.col) == [0, 1, 0] && blocks.map(\.cols) == [2, 2, 1])
    #expect(blocks[0].top == 540 && blocks[0].bottom == 630)
  }

  @Test func movingAndResizingSnap() {
    #expect(E.move(start: "2026-11-27T09:00", end: "2026-11-27T10:00", days: 1, minutes: 30) == ("2026-11-28T09:30", "2026-11-28T10:30"))
    #expect(E.move(start: "2026-11-27", end: "2026-11-28", days: 2, minutes: 0) == ("2026-11-29", "2026-11-30"))
    // 시작에서 눈금 하나보다 짧아지지 않는다
    #expect(E.resize(start: "2026-11-27T09:00", end: "2026-11-27T10:00", minutes: -120, minDuration: 15).end == "2026-11-27T09:15")
    #expect(E.snapFrom(550, 7, step: 15) == 5 && E.snapFrom(540, -8, step: 15) == -15)
  }

  /// 하드웨어 키보드로 든 일정 — 위아래 눈금, Shift 는 끝 시각만(최소 눈금 하나), 좌우는 주 보기에서만 하루
  @Test func keyboardLiftMovesBySnapAndDay() {
    let l = E.KeyLift()
    #expect(E.lifted(l, key: .down, shift: false, weekView: false, step: 15, duration: 60) == .init(minutes: 15))
    #expect(E.lifted(l, key: .up, shift: true, weekView: false, step: 15, duration: 60) == .init(grow: -15))
    #expect(E.lifted(.init(grow: -45), key: .up, shift: true, weekView: false, step: 15, duration: 60) == .init(grow: -45))
    #expect(E.lifted(l, key: .right, shift: false, weekView: true, step: 15, duration: 60) == .init(days: 1))
    #expect(E.lifted(l, key: .left, shift: false, weekView: false, step: 15, duration: 60) == nil)
    #expect(E.lifted(l, key: .left, shift: true, weekView: true, step: 15, duration: 60) == nil)
    let start = E.toMinutes("2026-11-27T09:00"), end = E.toMinutes("2026-11-27T10:00")
    let r = E.liftedRange(start: start, end: end, lift: .init(days: 1, minutes: 30, grow: 15), step: 15)
    #expect(E.fromMinutes(r.start) == "2026-11-28T09:30" && E.fromMinutes(r.end) == "2026-11-28T10:45")
    #expect(E.fromMinutes(E.liftedRange(start: start, end: end, lift: .init(grow: -120), step: 15).end) == "2026-11-27T09:15")
  }

  @Test func eventsReadWithDateAndTime() {
    let t = TenseigoMessages.builtin(.ko).ui
    let timed = E.place(TCalendarEvent(id: "a", title: "원어민 검수", start: "2026-11-27T10:00", end: "2026-11-27T11:30"), seoul)
    #expect(E.eventLabel("원어민 검수", timed, t) == "원어민 검수, 11월 27일 10:00~11:30")
    let one = E.place(TCalendarEvent(id: "b", title: "중1 1학기 공개", start: "2026-11-27", end: "2026-11-27"), seoul)
    #expect(E.eventLabel("중1 1학기 공개", one, t) == "중1 1학기 공개, 11월 27일, 하루 종일")
  }

  @Test func dayViewShowsEveryAllDayEvent() {
    // 일 보기는 하루 종일 줄을 자르지 않는다 — 「+N」 을 눌러도 같은 날 일 보기라 숨은 일정을 볼 길이 없다(웹 view === 'day' ? Infinity)
    let evs = (1...4).map { E.place(TCalendarEvent(id: "e\($0)", title: "\($0)", start: "2026-11-27", end: "2026-11-27"), seoul) }
    let day = E.layoutSpans(days: ["2026-11-27"], events: evs, maxRows: E.dayRowLimit(days: 1, lanes: 3))
    #expect(day.more.isEmpty && day.rows == 4)
    #expect(E.dayRowLimit(days: 7, lanes: 3) == 3)
  }

  @Test func nowLineOnlyInsideItsDay() {
    // 지금이 그 날 안일 때만 분을 준다 — 오늘 표시와 시계가 어긋나도 칸 밖에 그리지 않는다
    #expect(E.nowMinute(day: "2026-11-27", now: "2026-11-27T09:30") == 570)
    #expect(E.nowMinute(day: "2026-11-27", now: "2026-11-28T00:10") == nil)
    #expect(E.nowMinute(day: "2026-11-27", now: "2026-11-26T23:59") == nil)
    #expect(E.nowMinute(day: "2026-11-27", now: nil) == nil)
  }

  @Test func dayNamesCountEventsOnlyWhenThereAreSome() {
    let t = TenseigoMessages.builtin(.ko).ui
    #expect(E.dayName("2026-11-26", count: 0, today: nil, t) == "2026년 11월 26일 (목)")
    #expect(E.dayName("2026-11-26", count: 2, today: "2026-11-26", t) == "2026년 11월 26일 (목) (오늘), 일정 2개")
  }

  @Test func zeroSnapDragOfAnISOEventIsNoChange() {
    // 원래 값이 시간대 붙은 ISO 여도 벽시계로 견준다 — 눈금 0 끌기에 바인딩을 다시 쓰지 않는다
    let ev = TCalendarEvent(id: "a", title: "가", start: "2026-11-27T00:00:00Z", end: "2026-11-27T01:00:00Z")
    #expect(E.isSame(ev, ("2026-11-27T09:00", "2026-11-27T10:00"), seoul))
    #expect(!E.isSame(ev, ("2026-11-27T09:15", "2026-11-27T10:15"), seoul))
  }
}

@Suite struct EventCalendarBadDates {
  typealias E = TEventCalendar
  let seoul = TimeZone(identifier: "Asia/Seoul")!

  /// 없는 날 · 틀린 모양의 종일 끝 날짜는 시작 날로 — 그 달 · 주를 열어도 앱이 죽지 않는다
  @Test(arguments: ["2027-02-30", "2027-01-9x", "abcdefghij"])
  func badAllDayEndFallsBackToTheStart(_ end: String) {
    let p = E.place(TCalendarEvent(id: "x", title: "잘못된 끝", start: "2027-01-05", end: end, allDay: true), seoul)
    #expect(p.endDay == "2027-01-05")
    let month = E.monthWeeks("2027-01-05", .sunday)
    for week in month {
      let laid = E.layoutSpans(days: week, events: [p], maxRows: 3)
      #expect(laid.bars.allSatisfy { $0.span >= 1 })
    }
  }

  /// 시작이 읽을 수 없는 날이어도 칸 범위가 거꾸로 되지 않는다
  @Test func unreadableStartDoesNotTrap() {
    let p = E.place(TCalendarEvent(id: "y", title: "이상한 시작", start: "2027-13-40", end: "2027-01-07", allDay: true), seoul)
    let laid = E.layoutSpans(days: E.weekOf("2027-01-05", .sunday), events: [p], maxRows: 3)
    #expect(laid.bars.allSatisfy { $0.span >= 1 })
  }
}
