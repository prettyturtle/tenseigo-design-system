import SwiftUI
import Testing
@testable import TenseigoUI

@Suite struct StreakCounterTests {
  let m = TenseigoMessages.builtin(.ko)

  @Test func labelAndDayReading() {
    #expect(TStreakCounter.label(days: 5, todayDone: false, learn: m.learn) == TenseigoMessages.fill(m.learn.streakLabel, ["n": 5]))
    #expect(TStreakCounter.label(days: 5, todayDone: true, learn: m.learn).hasSuffix(m.learn.streakToday))
    #expect(TStreakCounter.dayText(.rest, label: "火", messages: m) == "火, \(m.ui.restDay)")
    #expect(TStreakCounter.dayText(.done, label: "水", messages: m) == "水, \(m.learn.dayDone)")
  }

  @Test func countKeepsTwoDigitsOfRoom() {
    #expect(TStreakCounter.placeholder(9) == "00")
    #expect(TStreakCounter.placeholder(128) == "000")
    #expect(TStreakCounter.defaultWeekLabels.count == 7)
  }
}
