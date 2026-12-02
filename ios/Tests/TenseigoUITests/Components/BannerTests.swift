import SwiftUI
import Testing
@testable import TenseigoUI

@Suite struct BannerTests {
  @Test func buttonDropsBelowWhenTheMessageWouldBeTooNarrow() {
    let min = TenseigoSpace.s16 * 3
    // 아이콘 20 + 버튼 묶음 120, 간격 12 두 번 — 문장 몫 = 폭 − 164
    #expect(BannerRow.fitsOneLine(width: 400, fixed: 140, count: 3, spacing: 12, minMessage: min))
    #expect(!BannerRow.fitsOneLine(width: 300, fixed: 140, count: 3, spacing: 12, minMessage: min))
    #expect(BannerRow.fitsOneLine(width: 164 + min, fixed: 140, count: 3, spacing: 12, minMessage: min))
  }
}
