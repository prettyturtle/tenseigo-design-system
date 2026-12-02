import SwiftUI
import Testing
@testable import TenseigoUI

@Suite struct MarqueeTests {
  typealias M = TMarquee<EmptyView>

  @Test func copiesCoverTheViewportPlusOne() {
    #expect(M.copies(set: 200, viewport: 390) == 3)
    #expect(M.copies(set: 400, viewport: 390) == 2)
    #expect(M.copies(set: 0, viewport: 390) == 0)
  }

  @Test func copiesAreCappedLikeTheWeb() {
    // 웹 MAX_COPIES 24(첫 벌 포함) — 보이는 폭이 한 벌보다 훨씬 넓어도 복사본은 23 을 넘지 않는다
    #expect(M.copies(set: 1, viewport: 10_000) == 23)
    #expect(M.copies(set: 1, viewport: .infinity) == 23)
  }

  @Test func offsetLoopsWithinOneSet() {
    #expect(M.offset(travelled: 50, set: 200, direction: .start) == -50)
    #expect(M.offset(travelled: 250, set: 200, direction: .start) == -50)
    // 뒤쪽으로 흐르면 한 벌 왼쪽에서 오른쪽으로 들어온다
    #expect(M.offset(travelled: 50, set: 200, direction: .end) == -150)
    #expect(TMarqueeDefaults.speed == 40)
  }
}
