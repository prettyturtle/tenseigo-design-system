import SwiftUI
import Testing
@testable import TenseigoUI

@Suite struct QRCodeTests {
  @Test func matrixIsTheSymbolWithoutMargin() throws {
    // 짧은 글 · M 은 1판(21 × 21)
    let m = try #require(TQRCode.matrix("https://tenseigo.app", level: .M))
    #expect(m.count == m[0].count)
    #expect((m.count - 17) % 4 == 0)
    // 세 모서리의 찾기 무늬 — 왼쪽 위 7 × 7 의 테두리는 모두 검은 칸
    #expect((0..<7).allSatisfy { m[0][$0] && m[6][$0] && m[$0][0] && m[$0][6] })
    #expect(TQRCode.matrix("https://tenseigo.app", level: .M) == m)
  }

  @Test func rowStrideIsAMultipleOfFour() {
    #expect([21, 22, 23, 24, 25].map(TQRCode.rowStride) == [24, 24, 24, 24, 28])
  }

  @Test func higherLevelIsDenser() throws {
    let text = String(repeating: "あ", count: 30)
    let low = try #require(TQRCode.matrix(text, level: .L))
    let high = try #require(TQRCode.matrix(text, level: .H))
    #expect(high.count > low.count)
  }

  @Test func tooLongIsRefusedBeforeDrawing() {
    let long = String(repeating: "가", count: 800)  // 2400 바이트
    #expect(TQRCode.fits(long, level: .L) && !TQRCode.fits(long, level: .M))
    #expect(TQRCode.matrix(long, level: .M) == nil)
    #expect(TQRCode.quietZone == 4)
  }
}

@Suite struct QRCodeCache {
  /// 같은 값 · 수준은 기억한 표를 그대로 — 다시 만든 표와 같다
  @Test func cachedMatrixMatchesAFreshOne() {
    let a = TQRCode.matrix("https://tenseigo.app/join/ab12", level: .M)
    let b = TQRCode.matrix("https://tenseigo.app/join/ab12", level: .M)
    #expect(a != nil && a == b)
    #expect(a == TQRCode.makeMatrix("https://tenseigo.app/join/ab12", level: .M))
  }
}
