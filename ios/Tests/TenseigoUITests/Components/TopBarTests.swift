import SwiftUI
import Testing
@testable import TenseigoUI

@Suite struct TopBarTests {
  @Test func centeredTitleClearsTheWiderSide() {
    // 폭 390, 뒤로 44 · 동작 두 개 92, 사이 4 → 넓은 쪽(92 + 4)만큼 양쪽을 비워 진짜 가운데
    let slot = TopBarLayout.titleSlot(width: 390, lead: 44, actions: 92, gap: 4, align: .center, startInset: 0)
    #expect(slot.minX == 96 && slot.width == 390 - 96 * 2)
    // 양옆이 비면 전체 폭
    #expect(TopBarLayout.titleSlot(width: 390, lead: 0, actions: 0, gap: 4, align: .center, startInset: 0) == (0, 390))
    // 좁아도 음수 폭은 없다
    #expect(TopBarLayout.titleSlot(width: 100, lead: 60, actions: 60, gap: 4, align: .center, startInset: 0).width == 0)
  }

  @Test func startAlignedTitleFollowsTheLeading() {
    // 뒤로 버튼 뒤는 4(버튼 자체 여백), 아바타 같은 앞 칸 뒤는 12
    #expect(TTopBar<EmptyView, EmptyView, EmptyView>.titleStartInset(align: .start, hasBack: true) == 0)
    #expect(TTopBar<EmptyView, EmptyView, EmptyView>.titleStartInset(align: .start, hasBack: false) == TenseigoSpace.s2)
    #expect(TTopBar<EmptyView, EmptyView, EmptyView>.titleStartInset(align: .center, hasBack: false) == 0)
    let slot = TopBarLayout.titleSlot(width: 390, lead: 28, actions: 44, gap: 4, align: .start, startInset: TenseigoSpace.s2)
    #expect(slot.minX == 28 + 4 + 8 && slot.width == 390 - 40 - 48)
  }

  @Test func barHeightAndBackLabel() {
    #expect(TenseigoComponent.TopBar.height == 56)
    #expect(TenseigoMessages.builtin(.ko).ui.back == "뒤로")
  }

  @MainActor @Test func trailingClosureIsTheCenter() {
    // 뒤 클로저는 제목 자리 내용, 동작은 actions:
    #expect(TTopBar(title: "문제 풀기", onBack: {}) { Text("2/6") } actions: { Text("설정") } is TTopBar<EmptyView, Text, Text>)
    #expect(TTopBar(title: "홈", actions: { Text("설정") }) is TTopBar<EmptyView, EmptyView, Text>)
  }
}
