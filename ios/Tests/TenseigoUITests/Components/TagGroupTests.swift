import SwiftUI
import Testing
@testable import TenseigoUI

@Suite struct TagGroupTests {
  /// 태그 자리 — 웹 tagGroupFit 테스트와 같은 값(top · right 를 minY · maxX 로)
  private func rect(top: CGFloat, right: CGFloat, width: CGFloat = 30) -> CGRect {
    CGRect(x: right - width, y: top, width: width, height: TenseigoSpace.s8)
  }

  @Test func fitLeavesRoomForMoreLikeTheWeb() {
    // 폭 100, 태그 폭 30, 사이 8 → 한 줄에 둘씩
    let rects = [rect(top: 0, right: 30), rect(top: 0, right: 68), rect(top: 40, right: 30), rect(top: 40, right: 68), rect(top: 80, right: 30)]
    #expect(TTagGroup.fit(rects: rects, lines: 3, width: 100, moreWidth: 24, gap: 8) == 5)
    // 둘째(68) + 8 + 24 = 100 ≤ 100 이라 둘 다 남는다
    #expect(TTagGroup.fit(rects: rects, lines: 1, width: 100, moreWidth: 24, gap: 8) == 2)
    // 「+N」 이 30 이면 둘째를 뺀다
    #expect(TTagGroup.fit(rects: rects, lines: 1, width: 100, moreWidth: 30, gap: 8) == 1)
    #expect(TTagGroup.fit(rects: rects, lines: 2, width: 100, moreWidth: 24, gap: 8) == 4)
  }

  @Test func fitLetsMoreDropToAnAllowedLine() {
    let wide = [rect(top: 0, right: 100, width: 100), rect(top: 40, right: 100, width: 100), rect(top: 80, right: 30)]
    #expect(TTagGroup.fit(rects: wide, lines: 2, width: 100, moreWidth: 24, gap: 8) == 1)
    #expect(TTagGroup.fit(rects: [], lines: 1, width: 100, moreWidth: 24, gap: 8) == 0)
  }

  @Test func linesAreAtLeastOne() {
    #expect(TTagGroup.rows(0) == 1 && TTagGroup.rows(-3) == 1 && TTagGroup.rows(2) == 2)
  }

  @Test func flowWrapsWhenTheNextTagDoesNotFit() {
    let s = CGSize(width: 30, height: 24)
    let tall = CGSize(width: 30, height: 32)
    let arranged = TTagFlow.arrange(sizes: [s, tall, s, s, s], width: 100, spacing: 8)
    #expect(arranged.rows.map(\.items) == [[0, 1], [2, 3], [4]])
    // 줄 높이는 가장 큰 태그, 줄 폭은 사이를 넣은 합
    #expect(arranged.rows[0].height == 32 && arranged.rows[0].width == 68)
    // 묶음보다 넓은 태그도 줄의 첫 칸이면 그 줄에 홀로
    let wide = TTagFlow.arrange(sizes: [CGSize(width: 140, height: 24), s], width: 100, spacing: 8)
    #expect(wide.rows.map(\.items) == [[0], [1]])
    #expect(TTagFlow.arrange(sizes: [], width: 100, spacing: 8).count == 0)
  }

  @Test func itemsTakeStringsAndUseTheGroupTone() {
    let tags: [TTagItem] = [TTagItem("계절 이벤트", tone: .accent, icon: .sparkles), "문형"]
    #expect(tags[1].label == "문형" && tags[1].tone == nil && tags[1].icon == nil)
    #expect(tags[0].tone == .accent && tags[0].icon == .sparkles)
  }

  @Test func moreTextsComeFromTheDictionary() {
    let ui = TenseigoMessages.builtin(.ko).ui
    #expect(TenseigoMessages.fill(ui.tagGroupMore, ["n": 3]) == "+3")
    #expect(TenseigoMessages.fill(ui.tagGroupMoreLabel, ["n": 3]) == "태그 3개 더 보기")
    #expect(TenseigoMessages.fill(ui.tagGroupRest, ["n": 3]) == "나머지 태그 3개")
  }
}
