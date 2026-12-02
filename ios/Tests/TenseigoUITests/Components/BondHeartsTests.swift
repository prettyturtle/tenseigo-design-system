import SwiftUI
import Testing
@testable import TenseigoUI

@Suite struct BondHeartsTests {
  @Test func sizesAndNewHearts() {
    #expect(TBondHearts.side(.sm) == 16 && TBondHearts.side(.md) == 24)
    #expect(TBondHearts.newlyFilled(from: 2, to: 4) == [2, 3])
    #expect(TBondHearts.newlyFilled(from: 4, to: 2).isEmpty)
  }

  @Test func heartFitsItsBox() {
    let b = HeartShape().path(in: CGRect(x: 0, y: 0, width: 24, height: 24)).boundingRect
    #expect(b.minX >= 4 && b.maxX <= 20 && b.minY >= 5 && b.maxY <= 20.3)
  }
}
