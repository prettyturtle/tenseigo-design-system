import SwiftUI
import Testing
@testable import TenseigoUI

@Suite struct SkeletonTests {
  @Test func lastLineIsShortOnlyWhenSeveral() {
    #expect(TSkeleton.lineWidths(lines: 1) == [1])
    #expect(TSkeleton.lineWidths(lines: 3) == [1, 1, 0.6])
    // 0 이하도 한 줄
    #expect(TSkeleton.lineWidths(lines: 0) == [1])
  }

  @Test func boxDefaultsMatchTheWeb() {
    // circle: 지름 40, 높이는 지름
    #expect(TSkeleton.boxSize(shape: .circle, width: nil, height: nil) == (TenseigoSpace.s10, TenseigoSpace.s10))
    #expect(TSkeleton.boxSize(shape: .circle, width: TenseigoSpace.s8, height: nil) == (TenseigoSpace.s8, TenseigoSpace.s8))
    // rect: 너비를 비우면 부모 폭(nil), 높이는 width 또는 40
    let rect = TSkeleton.boxSize(shape: .rect, width: nil, height: nil)
    #expect(rect.width == nil && rect.height == TenseigoSpace.s10)
    let sized = TSkeleton.boxSize(shape: .rect, width: TenseigoSpace.s16, height: nil)
    #expect(sized.width == TenseigoSpace.s16 && sized.height == TenseigoSpace.s16)
  }

  @Test func breathesWithOpacityOnly() {
    #expect(TSkeleton.breatheFloor == 0.55)
    #expect(TSkeleton.barRatio == 0.6)
  }
}
