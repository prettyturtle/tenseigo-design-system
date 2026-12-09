import SwiftUI
import Testing
@testable import TenseigoUI

@Suite struct SidebarTests {
  /// 접으면 아이콘 칸만 남게 좁아진다 — 펼친 폭보다 좁고, 누르는 칸(44)보다는 넓다
  @Test func collapsedIsNarrowerButStillTouchable() {
    #expect(TSidebar.width(collapsed: true) < TSidebar.width(collapsed: false))
    #expect(TSidebar.width(collapsed: true) >= TenseigoSize.touch)
  }

  /// 접힌 막대만 포인터 이름을 띄운다
  @Test func pointerHelpOnlyWhenCollapsed() {
    let item = TSidebarItem(id: "home", label: "홈")
    #expect(TSidebar.pointerHelp(item, collapsed: true) == "홈")
    #expect(TSidebar.pointerHelp(item, collapsed: false).isEmpty)
  }

  @Test func countAcceptsNumbersAndText() {
    #expect(TSidebarItem(id: "a", label: "장면", count: 128).count == "128")
    #expect(TSidebarItem(id: "b", label: "작업", count: "실패 2", countTone: .danger).count == "실패 2")
    #expect(TSidebarItem(id: "c", label: "홈").count == nil)
  }
}
