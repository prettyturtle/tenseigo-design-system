import SwiftUI
import Testing
@testable import TenseigoUI

@Suite struct BottomCTATests {
  @Test func bottomPaddingTopsUpTheSafeAreaToSpace5() {
    // 홈 버튼 기기(안전 영역 0) — space.5
    #expect(TBottomCTA.bottomPadding(safeBottom: 0, aboveTabs: false) == TenseigoSpace.s5)
    // 홈 표시줄 34 — 안전 영역이 이미 더 크므로 더하지 않는다(웹 max(space.5, 안전 영역))
    #expect(TBottomCTA.bottomPadding(safeBottom: 34, aboveTabs: false) == 0)
    #expect(TBottomCTA.bottomPadding(safeBottom: 12, aboveTabs: false) == TenseigoSpace.s5 - 12)
    // 탭 막대 위 — space.3
    #expect(TBottomCTA.bottomPadding(safeBottom: 34, aboveTabs: true) == TenseigoSpace.s3)
  }

  /// 키보드 위 — 안전 영역이 키보드 높이가 되어도 단추가 키보드에 붙지 않게 space.3(탭 위와 같다)
  @Test func bottomPaddingAboveTheKeyboardIsSpace3() {
    #expect(TBottomCTA.keyboardUp(safeBottom: 336, homeBottom: 34))
    #expect(!TBottomCTA.keyboardUp(safeBottom: 34, homeBottom: 34))
    #expect(!TBottomCTA.keyboardUp(safeBottom: 34.5, homeBottom: 34))
    #expect(TBottomCTA.bottomPadding(safeBottom: 336, homeBottom: 34, aboveTabs: false) == TenseigoSpace.s3)
    // 홈 버튼 기기 · 시트 안(홈 표시줄 0)에서 키보드가 떠도 같다
    #expect(TBottomCTA.bottomPadding(safeBottom: 260, homeBottom: 0, aboveTabs: false) == TenseigoSpace.s3)
    // 키보드가 없으면 지금 규칙 그대로
    #expect(TBottomCTA.bottomPadding(safeBottom: 34, homeBottom: 34, aboveTabs: false) == 0)
    #expect(TBottomCTA.bottomPadding(safeBottom: 0, homeBottom: 0, aboveTabs: false) == TenseigoSpace.s5)
  }
}

/// 입력 중 바깥 누르면 키보드 내림 — 글 칸 · 유지 구역(보기 단추 · 제안 목록 등)은 빼고, 입력 중일 때만
@Suite struct KeyboardDismissTests {
  @Test func dismissesOnlyOutsideWhileEditing() {
    #expect(KeyboardDismissRules.dismisses(editing: true, onTextInput: false, inKeepZone: false))
    #expect(!KeyboardDismissRules.dismisses(editing: false, onTextInput: false, inKeepZone: false))
    #expect(!KeyboardDismissRules.dismisses(editing: true, onTextInput: true, inKeepZone: false))
    #expect(!KeyboardDismissRules.dismisses(editing: true, onTextInput: false, inKeepZone: true))
  }

  @Test func innerTenseigoFollowsTheOuterValueUnlessGiven() {
    #expect(KeyboardDismissRules.resolved(own: nil, outer: nil))
    #expect(!KeyboardDismissRules.resolved(own: nil, outer: false))
    #expect(KeyboardDismissRules.resolved(own: nil, outer: true))
    #expect(!KeyboardDismissRules.resolved(own: false, outer: true))
    #expect(KeyboardDismissRules.resolved(own: true, outer: false))
  }

  /// 화면 컨트롤러 사슬 대신 — 부모 · 띄운 화면만 있는 마디
  final class Node {
    let parent: Node?
    var presented: Node?
    init(_ parent: Node? = nil) { self.parent = parent }
  }

  @Test func keepZoneCountsOnlyOnTheSameLayer() {
    let root = Node(), child = Node(root), grandchild = Node(child), sheet = Node()
    root.presented = sheet
    #expect(KeyboardDismissRules.sameLayer(root, root, parent: { $0.parent }))
    #expect(KeyboardDismissRules.sameLayer(root, grandchild, parent: { $0.parent }))
    #expect(KeyboardDismissRules.sameLayer(grandchild, child, parent: { $0.parent }))
    // 시트 아래 화면의 구역은 시트 위 누름을 막지 않는다
    #expect(!KeyboardDismissRules.sameLayer(child, sheet, parent: { $0.parent }))
    #expect(!KeyboardDismissRules.sameLayer(child, Node(root), parent: { $0.parent }))
  }

  @Test func onlyAppLayersCount() {
    let root = Node(), child = Node(root), sheet = Node(), inSheet = Node(sheet), stacked = Node(), system = Node()
    root.presented = sheet
    sheet.presented = stacked
    let inApp = { (n: Node) in KeyboardDismissRules.inAppLayers(n, root: root, parent: { $0.parent }, presented: { $0.presented }) }
    #expect(inApp(child))
    #expect(inApp(inSheet))
    #expect(inApp(stacked))
    // 편집 메뉴처럼 앱이 띄우지 않은 겹
    #expect(!inApp(system))
  }

  @Test func keepZoneGrowsToTheTouchSize() {
    let touch = TenseigoSize.touch
    // 관리 밀도 36 칸 — 세로만 44 로 넓힌다
    let row = HitAreaShape.touchRect(CGRect(x: 0, y: 0, width: 300, height: 36))
    #expect(row == CGRect(x: 0, y: (36 - touch) / 2, width: 300, height: touch))
    // 이미 넉넉하면 그대로
    let big = CGRect(x: 10, y: 10, width: 100, height: 60)
    #expect(HitAreaShape.touchRect(big) == big)
  }
}
