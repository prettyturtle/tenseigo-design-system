import SwiftUI
import Testing
@testable import TenseigoUI

@Suite struct Truncate {
  @Test func toggleShowsOnlyWhenOverflowingOrExpanded() {
    #expect(!TTruncate<Text>.showsToggle(clipped: 78, full: 78, expanded: false))
    #expect(!TTruncate<Text>.showsToggle(clipped: 78, full: 78.5, expanded: false))
    #expect(TTruncate<Text>.showsToggle(clipped: 78, full: 130, expanded: false))
    // 펼친 동안은 늘 — 접기 단추
    #expect(TTruncate<Text>.showsToggle(clipped: 0, full: 0, expanded: true))
  }

  /// 실제로 그려 보면 — 짧은 글은 단추 없이 한 줄 높이, 접힌 긴 글은 펼친 글보다 낮다
  @MainActor @Test func collapsedIsShorterThanExpanded() {
    func fit(_ v: some View) -> CGSize { UIHostingController(rootView: v).sizeThatFits(in: CGSize(width: 240, height: 2000)) }
    let long = String(repeating: "긴 글을 세 줄로 자르고 더 보기 단추를 둡니다. ", count: 12)
    let collapsed = fit(TTruncate(long, lines: 2))
    let expanded = fit(TTruncate(long, lines: 2, expanded: .constant(true)))
    #expect(collapsed.height < expanded.height)
    // 단추 줄(32 + space.1)이 없으면 한 줄 높이 — 화면 픽셀에 맞춘 반올림만큼은 봐준다
    #expect(abs(fit(TTruncate("짧은 글", lines: 3)).height - TenseigoTypeScale.resolve(.app).body.lineHeight) < 1)
  }
}
