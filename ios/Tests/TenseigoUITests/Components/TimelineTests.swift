import SwiftUI
import Testing
@testable import TenseigoUI

@Suite struct TimelineTests {
  /// 시각이 하나라도 있으면 모든 줄에 시각 칸, 마지막 점은 아래로 잇지 않는다
  @Test func timeColumnAndConnectors() {
    let a = TTimelineItem(id: "a", title: "주문"), b = TTimelineItem(id: "b", time: "14:05", title: "배송 시작")
    #expect(TTimelineRules.showsTime([a, b]) && !TTimelineRules.showsTime([a]))
    #expect((0..<3).map { TTimelineRules.connects(index: $0, count: 3) } == [true, true, false])
  }

  @Test func tonePalette() {
    let c = TenseigoColors.resolve(.light, .winter, .app)
    #expect(TTimelineItem.Tone.allCases.map { TTimelineRules.palette($0, colors: c).bg } == [c.surface2, c.accentSoft, c.successSoft, c.warningSoft, c.dangerSoft])
    #expect(TTimelineItem.Tone.allCases.map { TTimelineRules.palette($0, colors: c).fg } == [c.textMuted, c.accentStrong, c.success, c.warning, c.danger])
  }
}
