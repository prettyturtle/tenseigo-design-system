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

  @Test func fittingValueKeepsItsWidthAndTitleTakesTheRest() {
    // 다 들어가면 값은 제 폭 그대로, 남는 폭은 제목이 — 전과 같은 모양
    #expect(TListRules.valueSplit(room: 300, rowWidth: 340, valueIdeal: 80, widestWord: 40) == .init(title: 220, value: 80))
    // 제목이 길어도 값이 자리를 내줄 필요가 없으면(제목 몫이 최소 폭 이상) 제목이 줄을 바꾼다
    #expect(TListRules.valueSplit(room: 300, rowWidth: 340, valueIdeal: 200, widestWord: 90) == .init(title: 100, value: 200))
  }

  @Test func longValueShrinksDownToTheTitleWidestWord() {
    // 값이 넘치면 제목은 가장 긴 어절(줄 폭의 절반보다 좁으면 그대로)까지만 좁아지고 값이 줄어든다
    #expect(TListRules.valueSplit(room: 300, rowWidth: 340, valueIdeal: 500, widestWord: 60) == .init(title: 60, value: 240))
  }

  @Test func titleFloorIsCappedAtHalfTheRow() {
    // 가장 긴 어절이 줄 폭의 절반보다 넓으면 절반까지만 지킨다
    #expect(TListRules.valueSplit(room: 300, rowWidth: 340, valueIdeal: 500, widestWord: 260) == .init(title: 170, value: 130))
    // 자리가 아예 모자라면 제목이 자리 전부를 받고 값은 0 — 넘치지 않는다
    #expect(TListRules.valueSplit(room: 100, rowWidth: 340, valueIdeal: 500, widestWord: 260) == .init(title: 100, value: 0))
    #expect(TListRules.valueSplit(room: -10, rowWidth: 20, valueIdeal: 50, widestWord: 30) == .init(title: 0, value: 0))
  }

  @Test func titleWordsSplitOnSpacesOnly() {
    #expect(TListRules.words("수업 시작 10분 전에  알림") == ["수업", "시작", "10분", "전에", "알림"])
    // 띄어쓰기 없는 일본어는 통째로 한 어절
    #expect(TListRules.words("授業の通知") == ["授業の通知"])
    #expect(TListRules.words("") == [])
  }

  @MainActor @Test func textTrailingIsAValueRow() {
    // 값 줄은 뒤 칸의 형으로 가른다 — 문서 예제 꼴(trailing: { Text(…) })이 Trailing == Text 로 잡혀야 말줄임한다
    #expect(TListItem("소속", trailing: { Text("세이요 고등학교") }, chevron: true) {} is TListItem<EmptyView, Text, Text, EmptyView>)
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

  /// 실제로 그려 보면 — 긴 값도 한 줄 높이로 줄 폭 안에 들어가고, 다 들어가는 값은 전과 같은 높이
  @MainActor @Test func longValueStaysOneLineInsideTheRow() {
    func fit(_ v: some View, _ w: CGFloat) -> CGSize { UIHostingController(rootView: v).sizeThatFits(in: CGSize(width: w, height: 1000)) }
    let short = fit(TListItem("소속", trailing: { Text("2학년") }, chevron: true) {}, 320)
    let long = fit(TListItem("소속", trailing: { Text("세이요 고등학교 2학년 3반 배구부 매니저 세이요 고등학교 2학년 3반") }, chevron: true) {}, 320)
    #expect(long.height == short.height)
    #expect(long.width <= 320)
  }
}
