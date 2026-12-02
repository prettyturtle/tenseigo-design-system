import CoreGraphics
import Testing
@testable import TenseigoUI

@Suite struct FlowLayout {
  let sizes = [CGSize(width: 60, height: 34), CGSize(width: 80, height: 34), CGSize(width: 50, height: 20), CGSize(width: 100, height: 34)]

  @Test func wrapsWhenTheLineIsFull() {
    // 폭 200: 60 + 8 + 80 + 8 + 50 = 206 → 셋째부터 다음 줄
    let r = TFlowLayout.arrange(sizes: sizes, maxWidth: 200, spacing: 8, lineSpacing: 12)
    #expect(r.frames.map(\.origin) == [CGPoint(x: 0, y: 0), CGPoint(x: 68, y: 0), CGPoint(x: 0, y: 46 + 7), CGPoint(x: 58, y: 46)])
    #expect(r.size == CGSize(width: 158, height: 34 + 12 + 34))
  }

  @Test func exactFitStaysOnOneLine() {
    let r = TFlowLayout.arrange(sizes: sizes, maxWidth: 60 + 8 + 80 + 8 + 50, spacing: 8, lineSpacing: 8)
    #expect(r.frames[2].minY == CGFloat(34 - 20) / 2)
    #expect(r.frames[3].minY == CGFloat(34 + 8))
  }

  @Test func noWidthMeansOneLine() {
    let r = TFlowLayout.arrange(sizes: sizes, maxWidth: nil, spacing: 8, lineSpacing: 8)
    #expect(r.size == CGSize(width: 60 + 80 + 50 + 100 + 8 * 3, height: 34))
  }

  @Test func overwideItemGetsItsOwnLine() {
    let r = TFlowLayout.arrange(sizes: [CGSize(width: 40, height: 10), CGSize(width: 300, height: 10), CGSize(width: 40, height: 10)], maxWidth: 200, spacing: 8, lineSpacing: 4)
    #expect(r.frames.map(\.minY) == [0, 14, 28])
  }

  @Test func emptyIsZero() {
    #expect(TFlowLayout.arrange(sizes: [], maxWidth: 100, spacing: 8, lineSpacing: 8).size == .zero)
  }
}
