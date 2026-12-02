import SwiftUI
import Testing
@testable import TenseigoUI

@Suite struct ButtonGroupTests {
  @Test func attachedFlattensTheTouchingCorners() {
    // 가로 셋(폭 80, 1pt 겹침) — 묶음 폭 238
    let size = CGSize(width: 238, height: 40)
    let h0 = RoundedCorners.attached(frame: CGRect(x: 0, y: 0, width: 80, height: 40), in: size, axis: .horizontal)
    #expect(h0 == RoundedCorners(topLeading: true, bottomLeading: true, bottomTrailing: false, topTrailing: false))
    let h1 = RoundedCorners.attached(frame: CGRect(x: 79, y: 0, width: 80, height: 40), in: size, axis: .horizontal)
    #expect(h1 == RoundedCorners(topLeading: false, bottomLeading: false, bottomTrailing: false, topTrailing: false))
    let h2 = RoundedCorners.attached(frame: CGRect(x: 158, y: 0, width: 80, height: 40), in: size, axis: .horizontal)
    #expect(h2 == RoundedCorners(topLeading: false, bottomLeading: false, bottomTrailing: true, topTrailing: true))
    // 세로 둘(높이 32) — 묶음 높이 63
    let tall = CGSize(width: 120, height: 63)
    let v0 = RoundedCorners.attached(frame: CGRect(x: 0, y: 0, width: 120, height: 32), in: tall, axis: .vertical)
    #expect(v0 == RoundedCorners(topLeading: true, bottomLeading: false, bottomTrailing: false, topTrailing: true))
    let v1 = RoundedCorners.attached(frame: CGRect(x: 0, y: 31, width: 120, height: 32), in: tall, axis: .vertical)
    #expect(v1 == RoundedCorners(topLeading: false, bottomLeading: true, bottomTrailing: true, topTrailing: false))
    // 하나뿐이면(또는 아직 재기 전이면) 네 모서리 모두 둥글게
    #expect(RoundedCorners.attached(frame: CGRect(x: 0, y: 0, width: 80, height: 40), in: CGSize(width: 80, height: 40), axis: .horizontal) == RoundedCorners())
    #expect(RoundedCorners.attached(frame: .zero, in: .zero, axis: .horizontal) == RoundedCorners())
  }

  /// 한 줄 크기들을 폭 width 에 정렬대로 놓은 앞 끝
  private func xs(_ widths: [CGFloat], in width: CGFloat, _ alignment: TFlowLayout.RowAlignment) -> [CGFloat] {
    let sizes = widths.map { CGSize(width: $0, height: 10) }
    let r = TFlowLayout.arrange(sizes: sizes, maxWidth: width, spacing: 8, lineSpacing: 8)
    return TFlowLayout.aligned(r.frames, lines: r.lines, width: width, spacing: 8, alignment: alignment).map(\.minX)
  }

  @Test func alignPutsLeftoverSpaceBeforeOrBetween() {
    #expect(TButtonGroupAlign.allCases.map(\.row) == [.start, .center, .end, .between])
    // 폭 200 에 60 · 40 두 개, 간격 8 → 남는 폭 92
    #expect(xs([60, 40], in: 200, .start) == [0, 68])
    #expect(xs([60, 40], in: 200, .end) == [92, 160])
    #expect(xs([60, 40], in: 200, .center) == [46, 114])
    #expect(xs([60, 40], in: 200, .between) == [0, 160])
    // 하나뿐인 between 은 앞에
    #expect(xs([60], in: 200, .between) == [0])
  }

  @Test func spacedGroupWrapsWhenTooWide() {
    func lines(_ widths: [CGFloat], _ maxWidth: CGFloat) -> [[Int]] {
      TFlowLayout.arrange(sizes: widths.map { CGSize(width: $0, height: 10) }, maxWidth: maxWidth, spacing: 8, lineSpacing: 8).lines
    }
    #expect(lines([60, 60, 60], 200) == [[0, 1, 2]])
    #expect(lines([60, 60, 60], 150) == [[0, 1], [2]])
    // 한 줄보다 넓은 버튼도 한 줄을 차지한다(버리지 않는다)
    #expect(lines([300, 60], 150) == [[0], [1]])
    #expect(lines([], 150).isEmpty)
  }
}
