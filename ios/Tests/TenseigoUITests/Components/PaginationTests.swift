import SwiftUI
import Testing
@testable import TenseigoUI

@Suite struct PaginationTests {
  private func text(_ slots: [TPagination.Slot]) -> String {
    slots.map { if case .page(let n) = $0 { String(n) } else { "…" } }.joined(separator: " ")
  }

  @Test func rangeMatchesTheWebPaginationRange() {
    #expect(text(TPagination.range(page: 1, count: 5)) == "1 2 3 4 5")
    #expect(text(TPagination.range(page: 1, count: 20)) == "1 2 3 4 5 … 20")
    #expect(text(TPagination.range(page: 4, count: 20)) == "1 2 3 4 5 … 20")
    #expect(text(TPagination.range(page: 5, count: 20)) == "1 … 4 5 6 … 20")
    #expect(text(TPagination.range(page: 16, count: 20)) == "1 … 15 16 17 … 20")
    #expect(text(TPagination.range(page: 17, count: 20)) == "1 … 16 17 18 … 20")
    #expect(text(TPagination.range(page: 18, count: 20)) == "1 … 16 17 18 19 20")
    #expect(text(TPagination.range(page: 20, count: 20)) == "1 … 16 17 18 19 20")
    // 범위 밖 쪽은 양 끝으로
    #expect(text(TPagination.range(page: 99, count: 20)) == "1 … 16 17 18 19 20")
    #expect(text(TPagination.range(page: 10, count: 30, siblings: 2)) == "1 … 8 9 10 11 12 … 30")
  }

  @Test func slotCountNeverChanges() {
    for page in 1...20 { #expect(TPagination.range(page: page, count: 20).count == 7) }
  }
}

@Suite struct PaginationSiblings {
  /// 음수 · 아주 큰 siblings 도 앱이 죽지 않게 0 ~ 상한으로
  @Test func siblingsAreClamped() {
    #expect(TPagination.clampSiblings(-3) == 0)
    #expect(TPagination.clampSiblings(2) == 2)
    #expect(TPagination.clampSiblings(Int.max) == TPagination.maxSiblings)
    #expect(TPagination.range(page: 5, count: 20, siblings: -3).count == 5)
    #expect(TPagination.range(page: 50, count: 100, siblings: Int.max).count == TPagination.maxSiblings * 2 + 5)
  }

  /// 압축형은 보이는 그대로 읽는다
  @Test func compactValueReadsLikeTheScreen() {
    #expect(TPagination.compactValue(page: 3, count: 12) == "3 / 12")
  }
}
