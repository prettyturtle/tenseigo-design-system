import SwiftUI
import Testing
@testable import TenseigoUI

@Suite struct ListTests {
  @Test func textStartsAfterLeadingOrEdge() {
    // 앞 칸이 있으면 그 뒤 space.3, 없으면 가장자리 space.4 — 줄 사이 선도 여기서 시작
    #expect(TListRules.metrics(hasLeading: true, hasTrailingAction: false) == .init(textLeading: TenseigoSpace.s3, trailing: TenseigoSpace.s4))
    #expect(TListRules.metrics(hasLeading: false, hasTrailingAction: false) == .init(textLeading: TenseigoSpace.s4, trailing: TenseigoSpace.s4))
    // 따로 눌리는 뒤 칸이 끝 여백을 가진다
    #expect(TListRules.metrics(hasLeading: false, hasTrailingAction: true).trailing == TenseigoSpace.s3)
  }

  @Test func rowIsAtLeastTheListMinimum() {
    #expect(TenseigoComponent.List.minHeight == 48)
  }

  @MainActor @Test func trailingClosureIsTheRowAction() {
    var opened = 0
    // 설명은 글자 · 직접 그린 칸 둘 다, 뒤 클로저는 줄 누름
    #expect(TListItem("학습 목표", description: "하루 15분") { opened += 1 } is TListItem<EmptyView, Text, EmptyView, EmptyView>)
    #expect(TListItem("알림", description: { Text("매일") }, leading: { TIcon(.bell) }) { opened += 1 } is TListItem<TIcon, Text, EmptyView, EmptyView>)
    #expect(TListItem("先輩", chevron: true, trailingAction: { Text("듣기") }) { opened += 1 } is TListItem<EmptyView, Text, EmptyView, Text>)
    #expect(TListItem("다음 글이 없어요", leading: { Text("다음 글") }, disabled: true) is TListItem<Text, Text, EmptyView, EmptyView>)
    #expect(opened == 0)
  }
}
