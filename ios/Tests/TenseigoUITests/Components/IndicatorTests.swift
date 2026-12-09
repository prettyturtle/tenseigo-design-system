import SwiftUI
import Testing
@testable import TenseigoUI

@Suite struct IndicatorTests {
  @Test func visibilityFollowsCountZeroAndHidden() {
    // 점(수 없음)은 늘 보인다
    #expect(TIndicator.isVisible(count: nil, showZero: false, hidden: false))
    #expect(TIndicator.isVisible(count: 3, showZero: false, hidden: false))
    // 0 은 showZero 일 때만
    #expect(!TIndicator.isVisible(count: 0, showZero: false, hidden: false))
    #expect(TIndicator.isVisible(count: 0, showZero: true, hidden: false))
    #expect(!TIndicator.isVisible(count: -1, showZero: false, hidden: false))
    // 숨김이 이긴다
    #expect(!TIndicator.isVisible(count: 5, showZero: true, hidden: true))
    #expect(!TIndicator.isVisible(count: nil, showZero: false, hidden: true))
  }

  @Test func roundSitsOnTheCircleEdgeSquareOnTheCorner() {
    // 원의 45° 가장자리 — 상자 모서리에서 지름의 14.64% 안쪽(웹과 같은 값)
    #expect(abs(TIndicator.insetRatio(.round) - 0.1464) < 0.0001)
    #expect(TIndicator.insetRatio(.square) == 0)
  }
}
