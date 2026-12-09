import SwiftUI
import Testing
@testable import TenseigoUI

@Suite struct Popover {
  #if !os(iOS)
  /// 시스템 .popover 로 여는 곳(iOS 밖) — 앵커는 원하는 쪽 가장자리에서 맞추는 쪽으로
  @Test func anchorFollowsPlacementAndAlign() {
    typealias P = TPopover<EmptyView, EmptyView>
    #expect(P.anchor(.bottom, .center) == .bottom)
    #expect(P.anchor(.bottom, .start) == .bottomLeading && P.anchor(.bottom, .end) == .bottomTrailing)
    #expect(P.anchor(.top, .center) == .top && P.anchor(.top, .start) == .topLeading && P.anchor(.top, .end) == .topTrailing)
  }

  /// 화살표는 패널의 앵커 쪽 가장자리 — 아래로 열면 .top, 위로 열면 .bottom(iOS 시뮬레이터에서 연 방향을 재서 정한 값)
  @Test func arrowEdgeIsThePanelEdgeFacingTheAnchor() {
    typealias P = TPopover<EmptyView, EmptyView>
    #expect(P.arrowEdge(.bottom) == .top)
    #expect(P.arrowEdge(.top) == .bottom)
  }
  #endif

  // UIKit 팝오버(PanelPopover) · UIHostingController 를 쓰는 검사는 iOS 만
  #if os(iOS)
  /// 웹 placeFloating 과 같다 — 원하는 쪽이 모자라고 반대쪽이 더 넓을 때만 뒤집는다(gap 8 · margin 12)
  @Test func panelFlipsOnlyWhenTheOtherSideIsRoomier() {
    let viewport = CGRect(x: 0, y: 0, width: 400, height: 800)
    let high = CGRect(x: 20, y: 100, width: 40, height: 20)
    let low = CGRect(x: 20, y: 700, width: 40, height: 20)
    #expect(PanelPopover.side(.bottom, anchor: high, panelHeight: 300, viewport: viewport) == .bottom)
    #expect(PanelPopover.side(.bottom, anchor: low, panelHeight: 300, viewport: viewport) == .top)
    #expect(PanelPopover.side(.top, anchor: low, panelHeight: 300, viewport: viewport) == .top)
    #expect(PanelPopover.side(.top, anchor: high, panelHeight: 300, viewport: viewport) == .bottom)
    // 양쪽 다 모자라도 원하는 쪽이 더 넓으면 그대로
    #expect(PanelPopover.side(.bottom, anchor: CGRect(x: 0, y: 300, width: 40, height: 20), panelHeight: 900, viewport: viewport) == .bottom)
  }

  /// 패널 자리 — 고른 쪽으로 space.2 띄우고, start 는 패널 앞쪽 = 트리거 앞쪽, end 는 뒤쪽끼리, center 는 가운데끼리
  @Test func frameLinesThePanelUpWithTheTrigger() {
    let viewport = CGRect(x: 0, y: 0, width: 400, height: 800)
    let trigger = CGRect(x: 100, y: 100, width: 140, height: 20)
    let size = CGSize(width: 100, height: 80)
    let below = PanelPopover.frame(.bottom, .start, anchor: trigger, panel: size, viewport: viewport)
    #expect(below == CGRect(x: 100, y: 120 + TenseigoSpace.s2, width: 100, height: 80))
    #expect(PanelPopover.frame(.bottom, .center, anchor: trigger, panel: size, viewport: viewport).midX == trigger.midX)
    #expect(PanelPopover.frame(.bottom, .end, anchor: trigger, panel: size, viewport: viewport).maxX == trigger.maxX)
    #expect(PanelPopover.frame(.top, .start, anchor: trigger, panel: size, viewport: viewport).maxY == trigger.minY - TenseigoSpace.s2)
  }

  /// 오른쪽에서 왼쪽으로 쓰는 말이면 start · end 가 뒤바뀐다 — start 는 패널 오른쪽 = 트리거 오른쪽
  @Test func frameFollowsRightToLeft() {
    let viewport = CGRect(x: 0, y: 0, width: 400, height: 800)
    let trigger = CGRect(x: 100, y: 100, width: 140, height: 20)
    let size = CGSize(width: 100, height: 80)
    #expect(PanelPopover.frame(.bottom, .start, anchor: trigger, panel: size, viewport: viewport, layoutDirection: .rightToLeft).maxX == trigger.maxX)
    #expect(PanelPopover.frame(.bottom, .end, anchor: trigger, panel: size, viewport: viewport, layoutDirection: .rightToLeft).minX == trigger.minX)
  }

  /// 칸 가장자리 space.3 안으로 당기고, 그쪽 자리가 모자라면 높이를 자리만큼 줄인다
  @Test func frameStaysInsideTheViewport() {
    let viewport = CGRect(x: 0, y: 0, width: 400, height: 800)
    let size = CGSize(width: 200, height: 80)
    #expect(PanelPopover.frame(.bottom, .end, anchor: CGRect(x: 0, y: 100, width: 40, height: 20), panel: size, viewport: viewport).minX == TenseigoSpace.s3)
    #expect(PanelPopover.frame(.bottom, .start, anchor: CGRect(x: 380, y: 100, width: 20, height: 20), panel: size, viewport: viewport).maxX == 400 - TenseigoSpace.s3)
    let tall = PanelPopover.frame(.bottom, .start, anchor: CGRect(x: 0, y: 700, width: 40, height: 20), panel: CGSize(width: 200, height: 300), viewport: viewport)
    #expect(tall.maxY == 800 - TenseigoSpace.s3 && tall.minY == 720 + TenseigoSpace.s2)
  }

  /// 칸 겹침 폭 — 칸 폭 이상, 내용만큼, 창 안쪽까지(웹 minWidth: 칸 폭 · w-max · maxWidth)
  @Test func fieldPanelWidthIsAtLeastTheField() {
    let limit = PanelPopover.fieldMaxWidth(window: 393)
    #expect(limit == 393 - TenseigoSpace.s3 * 2)
    #expect(FieldPanelWidth.width(ideal: 120, min: 345, max: limit) == 345)
    #expect(FieldPanelWidth.width(ideal: 360, min: 200, max: limit) == 360)
    #expect(FieldPanelWidth.width(ideal: 900, min: 200, max: limit) == limit)
  }

  /// 열림 전 모양 — 칸 겹침은 트리거 쪽 4pt, 팝오버는 0.96 에 트리거 쪽 가장자리를 붙든 채 4pt. 동작 줄이기면 제자리
  @Test func hiddenTransformComesFromTheTriggerSide() {
    let list = PanelPopover.hiddenTransform(side: .bottom, height: 100, field: true, opening: true, reduceMotion: false)
    #expect(list == CGAffineTransform(translationX: 0, y: -TenseigoSpace.s1))
    #expect(PanelPopover.hiddenTransform(side: .top, height: 100, field: true, opening: true, reduceMotion: false).ty == TenseigoSpace.s1)
    #expect(PanelPopover.hiddenTransform(side: .bottom, height: 100, field: true, opening: false, reduceMotion: false) == .identity)
    let pop = PanelPopover.hiddenTransform(side: .bottom, height: 100, field: false, opening: true, reduceMotion: false)
    #expect(pop.a == PanelPopover.openFrom)
    // 위 가장자리(가운데에서 -50)가 트리거 쪽으로 4pt 만 떨어져 있다
    #expect(abs((-50 * pop.d + pop.ty) - (-50 - TenseigoSpace.s1)) < 0.001)
    #expect(PanelPopover.hiddenTransform(side: .bottom, height: 100, field: false, opening: true, reduceMotion: true) == .identity)
  }

  @Test func panelWidthStaysInsideNarrowWindows() {
    #expect(PanelPopover.maxWidth(window: 393) == TenseigoComponent.Popover.maxWidth)
    #expect(PanelPopover.maxWidth(window: 300) == 300 - TenseigoSpace.s6)
  }

  /// 웹 w-max · max-w — 짧은 내용은 내용 폭, 긴 내용은 최대 폭 안에서 줄을 바꾼다
  @MainActor @Test func panelHugsShortContentAndWrapsLongContent() {
    let max = TenseigoComponent.Popover.maxWidth
    let short = UIHostingController(rootView: PopoverPanel(title: nil, label: "뜻", maxWidth: max) { Text("짧은 뜻") })
    let long = UIHostingController(rootView: PopoverPanel(title: nil, label: "뜻", maxWidth: max) { Text(String(repeating: "아주 긴 도움말 문장 ", count: 30)) })
    let room = CGSize(width: 1000, height: 1000)
    let s = short.sizeThatFits(in: room)
    let l = long.sizeThatFits(in: room)
    #expect(s.width < max)
    #expect(l.width <= max && l.width > max - TenseigoSpace.s6)
    #expect(l.height > s.height)
  }
  #endif

  @Test func helpTipTurnsAccentWhileOpen() {
    let c = TenseigoColors.resolve(.light, .spring, .app)
    #expect(THelpTip<EmptyView>.tint(open: false, colors: c) == c.textSubtle)
    #expect(THelpTip<EmptyView>.tint(open: true, colors: c) == c.accentStrong)
  }

  #if os(iOS)
  /// 실제로 그려 보면 — 물음표는 16 이라 줄 높이를 바꾸지 않는다
  @MainActor @Test func helpTipIsIconSized() {
    let host = UIHostingController(rootView: THelpTip(label: "순서 도움말") { Text("도움말") })
    #expect(host.sizeThatFits(in: CGSize(width: 300, height: 300)) == CGSize(width: TenseigoIcon.sizeSm, height: TenseigoIcon.sizeSm))
  }
  #endif
}

@Suite struct PopoverStateAndKeyboard {
  /// 인자 하나 트리거에는 열림을 읽기 값으로 붙이고, 열림을 받는 트리거에는 붙이지 않는다
  @Test func triggerAnnouncesExpandedState() {
    let ui = TenseigoMessages.builtin(.ko).ui
    typealias P = TPopover<EmptyView, EmptyView>
    #expect(P.stateValue(open: true, announces: true, ui) == ui.accordionExpanded)
    #expect(P.stateValue(open: false, announces: true, ui) == ui.accordionCollapsed)
    #expect(P.stateValue(open: true, announces: false, ui) == nil)
  }

  #if os(iOS)
  /// 키보드가 덮은 아래쪽은 패널이 놓일 칸에서 뺀다 — 모자라면 위로 뒤집힌다
  @Test func keyboardShrinksTheViewport() {
    let window = CGRect(x: 0, y: 0, width: 390, height: 844)
    let safe = UIEdgeInsets(top: 59, left: 0, bottom: 34, right: 0)
    #expect(PanelPopover.viewport(window: window, safe: safe, keyboard: nil) == CGRect(x: 0, y: 59, width: 390, height: 751))
    let kb = CGRect(x: 0, y: 508, width: 390, height: 336)
    let v = PanelPopover.viewport(window: window, safe: safe, keyboard: kb)
    #expect(v == CGRect(x: 0, y: 59, width: 390, height: 449))
    // 키보드 위 아래 자리가 모자라면 위로
    let anchor = CGRect(x: 20, y: 400, width: 44, height: 44)
    #expect(PanelPopover.side(.bottom, anchor: anchor, panelHeight: 200, viewport: v) == .top)
    // 화면 밖으로 내려간 키보드는 빼지 않는다
    #expect(PanelPopover.viewport(window: window, safe: safe, keyboard: CGRect(x: 0, y: 844, width: 390, height: 336)) == CGRect(x: 0, y: 59, width: 390, height: 751))
  }
  #endif
}
