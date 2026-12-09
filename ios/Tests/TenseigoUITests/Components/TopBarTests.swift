import SwiftUI
import Testing
#if os(iOS)
import UIKit
#endif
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
    // 뒤로 · 닫기 버튼 뒤는 4(버튼 자체 여백), 아바타 같은 앞 칸 뒤는 12 — 닫기(X)도 뒤로와 같은 버튼이라 여백을 더하지 않는다
    #expect(TTopBar<EmptyView, EmptyView, EmptyView>.titleStartInset(align: .start, hasDismiss: true) == 0)
    #expect(TTopBar<EmptyView, EmptyView, EmptyView>.titleStartInset(align: .start, hasDismiss: false) == TenseigoSpace.s2)
    #expect(TTopBar<EmptyView, EmptyView, EmptyView>.titleStartInset(align: .center, hasDismiss: false) == 0)
    #expect(TTopBar<EmptyView, EmptyView, EmptyView>.titleStartInset(align: .center, hasDismiss: true) == 0)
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

  #if os(iOS)
  @Test func swipeBackStartsOnlyOnPushedScreens() {
    // 첫 화면 · 넘어가는 중에는 시작하지 않는다
    #expect(SwipeBackGate.shouldBegin(depth: 2, transitioning: false))
    #expect(!SwipeBackGate.shouldBegin(depth: 1, transitioning: false))
    #expect(!SwipeBackGate.shouldBegin(depth: 3, transitioning: true))
    // 한가운데 밀기는 오른쪽 · 가로가 더 클 때만
    #expect(SwipeBackGate.shouldBegin(depth: 2, transitioning: false, velocity: CGPoint(x: 300, y: 40)))
    #expect(!SwipeBackGate.shouldBegin(depth: 2, transitioning: false, velocity: CGPoint(x: -300, y: 0)))
    #expect(!SwipeBackGate.shouldBegin(depth: 2, transitioning: false, velocity: CGPoint(x: 100, y: 400)))
  }

  @Test func otherScreensKeepTheSystemDecision() {
    // 우리 화면이 아니면 원래 판정자의 답 그대로, 판정자가 없으면 첫 화면이 아닐 때 시작
    #expect(!SwipeBackGate.fallbackShouldBegin(original: false, depth: 3))
    #expect(SwipeBackGate.fallbackShouldBegin(original: true, depth: 2))
    #expect(SwipeBackGate.fallbackShouldBegin(original: nil, depth: 2))
    #expect(!SwipeBackGate.fallbackShouldBegin(original: nil, depth: 1))
  }

  @MainActor @Test func gateDecidesOnlyWhileARegisteredBarIsOnTop() {
    let root = UIViewController()
    let pushed = UIViewController()
    let nav = UINavigationController(rootViewController: root)
    nav.pushViewController(pushed, animated: false)
    let probe = UIViewController()
    pushed.addChild(probe)
    let gate = SwipeBackGate.attach(to: nav)
    #expect(!gate.ownsTop)
    gate.register(probe)
    #expect(gate.ownsTop)
    // 막대 없는 화면이 위에 올라오면 원래 판정자에게 맡긴다
    nav.pushViewController(UIViewController(), animated: false)
    #expect(!gate.ownsTop)
    _ = nav.popViewController(animated: false)
    #expect(gate.ownsTop)
    // 막대가 사라지면(해제) 그 화면도 맡기지 않는다
    gate.unregister(probe)
    #expect(!gate.ownsTop)
    // 같은 이동 기록에는 판정자 하나
    #expect(SwipeBackGate.attach(to: nav) === gate)
  }

  /// 한가운데 밀기는 화면 안의 끌기만 기다린다 — 스크롤 · 탭 · 버튼 누름 · 이동 기록 자체의 몸짓 · 가장자리 밀기는 기다리지 않는다
  @Test func contentPopYieldsOnlyToDragsInsideTheScreen() {
    #expect(SwipeBackGate.rival(isPan: true, onScrollView: false, isDragPress: false) == .drag)
    #expect(SwipeBackGate.rival(isPan: true, onScrollView: true, isDragPress: false) == .scrollPan)
    #expect(SwipeBackGate.rival(isPan: false, onScrollView: false, isDragPress: true) == .drag)
    #expect(SwipeBackGate.rival(isPan: false, onScrollView: false, isDragPress: false) == .other)

    #expect(SwipeBackGate.popWaits(isContentPop: true, rival: .drag, otherInsideNav: true))
    #expect(!SwipeBackGate.popWaits(isContentPop: true, rival: .scrollPan, otherInsideNav: true))
    #expect(!SwipeBackGate.popWaits(isContentPop: true, rival: .other, otherInsideNav: true))
    #expect(!SwipeBackGate.popWaits(isContentPop: true, rival: .drag, otherInsideNav: false))
    #expect(!SwipeBackGate.popWaits(isContentPop: false, rival: .drag, otherInsideNav: true))
  }

  /// 앱이 꺼 둔 몸짓은 막대가 떠 있는 동안만 켜고, 등록이 모두 풀리면 다시 끈다
  @MainActor @Test func appDisabledGestureIsRestored() {
    #expect(SwipeBackGate.shouldDisableAgain(wasDisabledByApp: true, registered: 0, busy: false))
    #expect(!SwipeBackGate.shouldDisableAgain(wasDisabledByApp: false, registered: 0, busy: false))
    #expect(!SwipeBackGate.shouldDisableAgain(wasDisabledByApp: true, registered: 1, busy: false))
    #expect(!SwipeBackGate.shouldDisableAgain(wasDisabledByApp: true, registered: 0, busy: true))

    let nav = UINavigationController(rootViewController: UIViewController())
    let pushed = UIViewController()
    nav.pushViewController(pushed, animated: false)
    let probe = UIViewController()
    pushed.addChild(probe)
    nav.interactivePopGestureRecognizer?.isEnabled = false
    let gate = SwipeBackGate.attach(to: nav)
    gate.register(probe)
    #expect(nav.interactivePopGestureRecognizer?.isEnabled == true)
    gate.unregister(probe)
    #expect(nav.interactivePopGestureRecognizer?.isEnabled == false)
  }
  #endif
}
