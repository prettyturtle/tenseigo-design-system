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

  /// 번호 줄이 굴러가도 지금 쪽 칸이 보이게 — 그 칸 번호로 굴린다
  @Test func scrollsToTheCurrentPageSlot() {
    #expect(TPagination.slotIndex(page: 10, in: TPagination.range(page: 10, count: 20)) == 3)
    #expect(TPagination.slotIndex(page: 20, in: TPagination.range(page: 20, count: 20)) == 6)
    #expect(TPagination.slotIndex(page: 1, in: TPagination.range(page: 1, count: 20)) == 0)
  }

  /// 번호 줄은 들어가면 내용 폭, 넘치면 남은 폭까지만(아이폰 350 에 392 짜리 줄)
  @Test func pageRowTakesContentWidthUpToTheSpaceLeft() {
    #expect(ContentWidthLayout.width(proposed: 350, ideal: 392) == 350)
    #expect(ContentWidthLayout.width(proposed: 600, ideal: 392) == 392)
    #expect(ContentWidthLayout.width(proposed: nil, ideal: 392) == 392)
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
