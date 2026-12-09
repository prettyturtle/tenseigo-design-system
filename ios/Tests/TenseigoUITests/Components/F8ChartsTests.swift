import SwiftUI
import Testing
@testable import TenseigoUI

@Suite struct RadarChart {
  @Test func pointsStartAtTopClockwise() {
    let c = CGPoint(x: 100, y: 100)
    let top = TRadarChart.point(0, of: 4, ratio: 1, radius: 50, center: c)
    #expect(abs(top.x - 100) < 0.001 && abs(top.y - 50) < 0.001)
    let right = TRadarChart.point(1, of: 4, ratio: 1, radius: 50, center: c)
    #expect(abs(right.x - 150) < 0.001 && abs(right.y - 100) < 0.001)
    let half = TRadarChart.point(2, of: 4, ratio: 0.5, radius: 50, center: c)
    #expect(abs(half.y - 125) < 0.001)
  }

  @Test func ringsLikeTheWeb() {
    #expect(TRadarChart.rings(max: 5, rings: nil) == [1, 2, 3, 4, 5])
    #expect(TRadarChart.rings(max: 100, rings: nil) == [25, 50, 75, 100])
    #expect(TRadarChart.rings(max: 3.5, rings: nil) == [0.9, 1.8, 2.6, 3.5])
    #expect(TRadarChart.rings(max: 10, rings: 2) == [5, 10])
  }

  @Test func valuesOutsideRangeAreClipped() {
    let c = CGPoint(x: 0, y: 0)
    let p = TRadarChart.polygon([10, -3, .nan], max: 5, radius: 10, center: c)
    // 첫 꼭짓점은 바깥 고리(위), 0 아래 · NaN 은 가운데
    var points: [CGPoint] = []
    p.forEach { e in
      switch e {
      case .move(let pt), .line(let pt): points.append(pt)
      default: break
      }
    }
    #expect(points.count == 3)
    #expect(abs(points[0].x) < 0.001 && abs(points[0].y + 10) < 0.001)
    #expect(points[1] == c && points[2] == c)
  }

  @Test func descriptorRangeSurvivesBadMax() {
    // 화면 읽기 · 오디오 그래프가 묻는 범위 — NaN · 0 · 음수 · 무한이면 0...1
    #expect(RadarDescriptor.axisTop(5) == 5)
    #expect(RadarDescriptor.axisTop(.nan) == 1)
    #expect(RadarDescriptor.axisTop(0) == 1)
    #expect(RadarDescriptor.axisTop(-2) == 1)
    #expect(RadarDescriptor.axisTop(.infinity) == 1)
  }

  @Test func readsEveryAxis() {
    let s = [TRadarSeries(name: "이번 학기", values: [5, 4]), TRadarSeries(name: "지난 학기", values: [4])]
    #expect(TRadarChart.spokenValues(axes: ["듣기", "말하기"], series: s, format: { SliderMath.plain($0) }) == "듣기 이번 학기 5, 지난 학기 4 · 말하기 이번 학기 4, 지난 학기 0")
    #expect(TRadarChart.spokenValues(axes: ["듣기"], series: [s[0]], format: { SliderMath.plain($0) }) == "듣기 5")
    #expect(TRadarChart.anchor(0) == .center && TRadarChart.anchor(30) == .leading && TRadarChart.anchor(-30) == .trailing)
  }
}

@Suite struct CalendarHeatmap {
  typealias H = TCalendarHeatmap

  @Test func placeholderColumnsNeverCrashOnNegativeWeeks() {
    // 오늘을 모르는 첫 그림 — 주 수가 음수여도 빈 칸 0줄
    #expect(H.columns(today: nil, weeks: -3, weekStart: .monday).isEmpty)
    #expect(H.columns(today: nil, weeks: 2, weekStart: .monday).map(\.count) == [7, 7])
  }

  @Test func todayAcceptsAnISODateTime() {
    // 웹 normalizeDate 처럼 앞 10자(날짜)만 본다
    #expect(H.day(key: "2026-12-02T09:30:00+09:00") == CalendarDay(key: "2026-12-02"))
    #expect(H.day(key: "2026-12-02") == CalendarDay(key: "2026-12-02"))
    #expect(H.day(key: nil) == nil)
  }

  @Test func levelsFollowThresholds() {
    #expect([0, -1, 5, 15, 29, 30, 99].map { H.level($0, thresholds: (15, 30)) } == [0, 0, 1, 2, 2, 3, 3])
  }

  @Test func monthCellsPadToWeeks() {
    // 2026-11-01 은 일요일
    let nov = H.monthCells(year: 2026, month: 11, weekStart: .sunday, fixedWeeks: false)
    #expect(nov.first??.key == "2026-11-01" && nov.count == 35)
    let mon = H.monthCells(year: 2026, month: 11, weekStart: .monday, fixedWeeks: false)
    #expect(mon.prefix(6).allSatisfy { $0 == nil } && mon[6]?.key == "2026-11-01")
    #expect(H.monthCells(year: 2026, month: 2, weekStart: .sunday, fixedWeeks: true).count == 42)
  }

  @Test func weekColumnsEndAtToday() {
    let today = CalendarDay(key: "2026-11-05")! // 목요일
    let cols = H.weekColumns(end: today, weeks: 2, weekStart: .sunday)
    #expect(cols.count == 2 && cols[1][0]?.key == "2026-11-01" && cols[1][4]?.key == "2026-11-05" && cols[1][5] == nil)
    #expect(cols[0][0]?.key == "2026-10-25")
  }

  @Test func colorsAndReading() {
    let c = TenseigoColors.resolve(.light, .spring, .app)
    #expect(H.look(level: 3, future: false, colors: c).fill == c.accentStrong && H.look(level: 3, future: false, colors: c).text == c.onAccent)
    #expect(H.look(level: 0, future: false, colors: c).fill == c.surface2)
    #expect(H.look(level: 2, future: true, colors: c).text == c.textSubtle)
    let t = TenseigoMessages.builtin(.ko).ui
    #expect(H.dayName(CalendarDay(key: "2026-11-05")!, value: 25, today: true, future: false, rest: true, unit: "분", t: t) == "11월 5일 (오늘), 25분 학습, 보건실 쉬는 날")
    #expect(H.dayName(CalendarDay(key: "2026-11-09")!, value: 0, today: false, future: true, rest: false, unit: "분", t: t) == "11월 9일, 아직")
    let days = ["2026-11-01", "2026-11-02", "2026-11-03"].compactMap { CalendarDay(key: $0) }
    #expect(H.summary(days: days, values: ["2026-11-01": 20, "2026-11-03": 10], rest: ["2026-11-02"], label: "학습 기록", weeks: 1, unit: "분", t: t) == "학습 기록: 최근 1주 중 2일 학습, 합계 30분, 보건실 쉬는 날 1일")
  }
}

@Suite struct CommentThread {
  @Test func remainingRepliesAndCompactCounts() {
    let reply = TCommentData(id: "r", authorName: "다이치", date: .distantPast, body: "네")
    #expect(TCommentThread<EmptyView, EmptyView>.remainingReplies(TCommentData(id: "a", authorName: "하루", date: .distantPast, body: "안녕", replies: [reply], replyCount: 4)) == 3)
    #expect(TCommentThread<EmptyView, EmptyView>.remainingReplies(TCommentData(id: "a", authorName: "하루", date: .distantPast, body: "안녕", replies: [reply])) == 0)
    #expect(TCommentThread<EmptyView, EmptyView>.compact(12, .ko) == "12")
    #expect(TCommentThread<EmptyView, EmptyView>.compact(1200, .ko) == "1.2천")
    #expect(TCommentThread<EmptyView, EmptyView>.compact(12000, .ja) == "1.2万")
  }
}
