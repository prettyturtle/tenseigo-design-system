import SwiftUI
import Testing
@testable import TenseigoUI

@Suite struct Popover {
  @Test func anchorFollowsPlacementAndAlign() {
    typealias P = TPopover<EmptyView, EmptyView>
    #expect(P.anchor(.bottom, .center) == .bottom)
    #expect(P.anchor(.bottom, .start) == .bottomLeading && P.anchor(.bottom, .end) == .bottomTrailing)
    #expect(P.anchor(.top, .center) == .top && P.anchor(.top, .start) == .topLeading && P.anchor(.top, .end) == .topTrailing)
  }

  /// 화살표는 패널의 앵커 쪽 가장자리 — 아래로 열면 .top, 위로 열면 .bottom(시뮬레이터에서 연 방향을 재서 정한 값)
  @Test func arrowEdgeIsThePanelEdgeFacingTheAnchor() {
    typealias P = TPopover<EmptyView, EmptyView>
    #expect(P.arrowEdge(.bottom) == .top)
    #expect(P.arrowEdge(.top) == .bottom)
  }

  @Test func helpTipTurnsAccentWhileOpen() {
    let c = TenseigoColors.resolve(.light, .spring, .app)
    #expect(THelpTip<EmptyView>.tint(open: false, colors: c) == c.textSubtle)
    #expect(THelpTip<EmptyView>.tint(open: true, colors: c) == c.accentStrong)
  }

  /// 실제로 그려 보면 — 물음표는 16 이라 줄 높이를 바꾸지 않는다
  @MainActor @Test func helpTipIsIconSized() {
    let host = UIHostingController(rootView: THelpTip(label: "순서 도움말") { Text("도움말") })
    #expect(host.sizeThatFits(in: CGSize(width: 300, height: 300)) == CGSize(width: TenseigoIcon.sizeSm, height: TenseigoIcon.sizeSm))
  }
}
