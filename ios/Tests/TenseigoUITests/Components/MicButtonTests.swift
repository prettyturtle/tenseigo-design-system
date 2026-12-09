import SwiftUI
import Testing
@testable import TenseigoUI

// 0.6.0 #18 — MicButton size. 웹 MicButton 의 box 표와 같은 값
@Suite struct MicButtonSize {
  /// 지름 · 고리 자리 · 아이콘 · 안내 간격을 한 표에서 고르고, 전체 폭은 지름 + 2 × ringRoom(웹과 같다)
  @Test func eachSizePicksItsRow() {
    let c = TenseigoComponent.MicButton.self
    let lg = TMicButton.metrics(.lg), md = TMicButton.metrics(.md), sm = TMicButton.metrics(.sm)
    #expect(lg == .init(diameter: c.size, hit: c.size, room: c.ringRoom, icon: .lg, gap: TenseigoSpace.s3))
    #expect(md == .init(diameter: c.sizeMd, hit: c.sizeMd, room: c.ringRoomMd, icon: .md, gap: TenseigoSpace.s2))
    #expect(sm.diameter == c.sizeSm && sm.icon == .sm && sm.gap == TenseigoSpace.s2)
  }

  /// sm 은 원이 40 이어도 누르는 칸은 44, 고리 자리는 그 칸 바깥으로 10(전체 64)
  @Test func smallKeepsATouchTarget() {
    let sm = TMicButton.metrics(.sm)
    #expect(sm.hit == TenseigoSize.touch)
    #expect(sm.room == 10)
    #expect(sm.hit + 2 * sm.room == 64)
  }
}
