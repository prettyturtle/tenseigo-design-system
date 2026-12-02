import SwiftUI
import Testing
@testable import TenseigoUI

@Suite struct BrandTests {
  @Test func markSizesAreBrandTokens() {
    #expect(TBrand.markSide(.sm) == 24 && TBrand.markSide(.md) == 28)
    // 점은 14, 칸 밖으로 6 나간다(DESIGN.md 3장 「로고 표식」)
    #expect(TenseigoComponent.Brand.dot == 14 && TenseigoComponent.Brand.dotOffset == -6)
    #expect(TBrand.defaultMark == "転" && TBrand.defaultBrand == "Tenseigo")
  }
}
