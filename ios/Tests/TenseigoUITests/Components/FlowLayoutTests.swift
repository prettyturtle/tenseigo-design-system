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

  /// 금칙 — 붙은 칸이 넘치면 앞 칸까지 함께 다음 줄로(「一緒に行きまし|ょう」 가 아니라 「一緒に行きま|しょう」)
  @Test func gluedItemPullsItsPredecessorDown() {
    let s = CGSize(width: 10, height: 10)
    let free = TFlowLayout.arrange(sizes: Array(repeating: s, count: 5), maxWidth: 30, spacing: 0, lineSpacing: 0)
    #expect(free.lines == [[0, 1, 2], [3, 4]])
    let glued = TFlowLayout.arrange(sizes: Array(repeating: s, count: 5), maxWidth: 30, spacing: 0, lineSpacing: 0, glued: [false, false, false, true, false])
    #expect(glued.lines == [[0, 1], [2, 3, 4]])
    // 줄 전체가 한 덩이면 나누어 둔다(줄 밖으로 밀지 않는다)
    let chain = TFlowLayout.arrange(sizes: Array(repeating: s, count: 4), maxWidth: 30, spacing: 0, lineSpacing: 0, glued: [false, true, true, true])
    #expect(chain.lines == [[0, 1, 2], [3]])
    // 옮길 덩이가 줄보다 넓으면 금칙을 지키지 않는다 — 넘치지 않는 것이 먼저
    let wide = TFlowLayout.arrange(sizes: [CGSize(width: 5, height: 10), s, s, s], maxWidth: 25, spacing: 0, lineSpacing: 0, glued: [false, false, true, true])
    #expect(wide.lines == [[0, 1, 2], [3]])
  }

  /// 안쪽 여백은 가장 넓은 자식이 들어갈 만큼만 — 큰 글자에서 넓은 후리가나 자리 때문에 글자가 잘리지 않게
  @Test func insetNeverSqueezesTheWidestChild() {
    #expect(TFlowLayout.usedInset(16, width: 120, widest: 40) == 16)
    #expect(TFlowLayout.usedInset(38, width: 106, widest: 51) == 27.5)
    #expect(TFlowLayout.usedInset(16, width: 40, widest: 51) == 0)
    // 폭을 모르면(이상적 크기) 여백 그대로
    #expect(TFlowLayout.usedInset(16, width: nil, widest: 51) == 16)
  }
}
