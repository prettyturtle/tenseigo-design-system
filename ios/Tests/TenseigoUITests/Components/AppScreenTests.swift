import SwiftUI
import Testing
@testable import TenseigoUI

@Suite struct AppScreenTests {
  @Test func contentPaddingLikeTheWeb() {
    #expect(TAppScreenRules.contentInsets(padded: true) == EdgeInsets(top: TenseigoSpace.s4, leading: TenseigoSpace.s5, bottom: TenseigoSpace.s8, trailing: TenseigoSpace.s5))
    #expect(TAppScreenRules.contentInsets(padded: false) == EdgeInsets())
  }

  @Test func scrolledOnlyWhenContentPassesUnderTheBar() {
    // 맨 위(위 막대 높이만큼 음수 자리) · 끌어 내려 튕김은 아직 아님
    #expect(!TAppScreenRules.isScrolled(offset: -56, topInset: 56))
    #expect(!TAppScreenRules.isScrolled(offset: -80, topInset: 56))
    #expect(TAppScreenRules.isScrolled(offset: -40, topInset: 56))
  }

  /// 휴대폰 가로만 — 세로 화면에 키보드가 열려 낮아진 것 · 아이패드 · 아직 재지 않은 0 은 아니다(웹 phoneLandscape 와 같다)
  @Test func phoneLandscapeLikeTheWeb() {
    #expect(TAppScreenRules.phoneLandscape(width: 750, height: 369))
    #expect(TAppScreenRules.phoneLandscape(width: 750, height: 170))
    #expect(!TAppScreenRules.phoneLandscape(width: 390, height: 320))
    #expect(!TAppScreenRules.phoneLandscape(width: 1180, height: 800))
    #expect(!TAppScreenRules.phoneLandscape(width: 0, height: 0))
    #expect(!TAppScreenRules.phoneLandscape(width: 700, height: 480))
    #expect(TAppScreenRules.wide(width: TenseigoBreakpoint.lg) && !TAppScreenRules.wide(width: TenseigoBreakpoint.lg - 1))
  }

  /// 가로면 위 막대는 굴린 만큼 올라가 사라지고, 아래 칸은 본문 끝에 닿아야 올라온다
  @Test func landscapeBarsFlowWithTheContent() {
    let insets = EdgeInsets(top: 0, leading: 0, bottom: 21, trailing: 0)
    func flow(_ offset: CGFloat) -> TAppScreenRules.Flow {
      TAppScreenRules.flow(landscape: true, offset: offset, insets: insets, content: 1000, container: 369, top: 44, bottom: 80, aside: nil)
    }
    #expect(flow(0).topLift == 0)
    #expect(flow(30).topLift == 30)
    #expect(flow(500).topLift == 44)
    // 맨 위에서는 아래 칸이 끝까지 내려가 있고(칸 + 홈 표시줄), 끝에 닿으면 제자리
    #expect(flow(0).bottomDrop == 101)
    #expect(flow(1000 + 21 - 369 - 50).bottomDrop == 50)
    #expect(flow(1000 + 21 - 369).bottomDrop == 0)
    // 세로는 붙어 있어 움직이지 않는다
    let portrait = TAppScreenRules.flow(landscape: false, offset: 300, insets: insets, content: 1000, container: 700, top: 44, bottom: 80, aside: nil)
    #expect(portrait == TAppScreenRules.Flow())
  }

  /// 넓은 화면 옆 패널 — 위 막대 아래 space.6 에 멈춰 따라오고, 두 칸 줄 바닥을 넘지 않는다
  @Test func asideSticksBelowTheTopBar() {
    let insets = EdgeInsets(top: 56, leading: 0, bottom: 0, trailing: 0)
    func lift(_ offset: CGFloat) -> CGFloat {
      TAppScreenRules.flow(
        landscape: false, offset: offset, insets: insets, content: 2000, container: 900, top: 56, bottom: 0,
        aside: .init(row: 1500, height: 300), asideStart: TenseigoSpace.s4
      ).asideLift
    }
    // 맨 위에서도 웹 sticky 처럼 위 막대 아래 space.6 자리(본문 여백 space.4 보다 조금 아래)
    #expect(lift(-56) == TenseigoSpace.s6 - TenseigoSpace.s4)
    #expect(lift(-56 + 100) == 100 - TenseigoSpace.s4 + TenseigoSpace.s6)
    #expect(lift(5000) == 1200)
  }
}
