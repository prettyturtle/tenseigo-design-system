import SwiftUI
import Testing
@testable import TenseigoUI

@Suite struct IndexBarTests {
  let kana = ["あ", "か", "さ", "た", "な", "は", "ま", "や", "ら", "わ"]

  @Test func pickMatchesTheWeb() {
    // 칸 10개 — 0.05 는 첫 칸, 0.95 는 끝 칸, 범위 밖은 양 끝으로
    #expect(TIndexBar.pick(ratio: 0.05, keys: kana, disabled: []) == 0)
    #expect(TIndexBar.pick(ratio: 0.95, keys: kana, disabled: []) == 9)
    #expect(TIndexBar.pick(ratio: -1, keys: kana, disabled: []) == 0)
    #expect(TIndexBar.pick(ratio: 2, keys: kana, disabled: []) == 9)
    // 빈 구역은 가장 가까운 글자, 같은 거리면 위쪽
    #expect(TIndexBar.pick(ratio: 0.75, keys: kana, disabled: ["や"]) == 6)
    #expect(TIndexBar.pick(ratio: 0.75, keys: kana, disabled: ["や", "ま"]) == 8)
    #expect(TIndexBar.pick(ratio: 0.5, keys: kana, disabled: Set(kana)) == nil)
    #expect(TIndexBar.pick(ratio: 0.5, keys: [], disabled: []) == nil)
  }

  @Test func naturalHeightIsSixteenPerKey() {
    // 위아래 여백은 padding 이 한 번만 더한다(예전에는 여기서 한 번 더 더해 여백이 겹쳤다)
    #expect(TIndexBar.naturalHeight(count: 10) == 10 * TenseigoSpace.s4)
  }
}
