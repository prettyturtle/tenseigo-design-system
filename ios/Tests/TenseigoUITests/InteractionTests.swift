import SwiftUI
import Testing
@testable import TenseigoUI

@Suite struct Interaction {
  @Test func pressShrinksOrTintsOrFadesLikeTheWeb() {
    // 손 떼면 그대로
    #expect(TPressStyle.effect(pressed: false, reduceMotion: false, pressScale: 0.97) == .init())
    // 앱 · 사이트: 줄어든다
    #expect(TPressStyle.effect(pressed: true, reduceMotion: false, pressScale: 0.97) == .init(scale: 0.97))
    // 관리 화면(확대 없음): 내용 색을 state.pressed 만큼 덮는다
    #expect(TPressStyle.effect(pressed: true, reduceMotion: false, pressScale: 1) == .init(overlay: TenseigoState.pressed))
    // 동작 줄이기: 크기 대신 투명도 — 관리 화면이면 겹도 함께(웹은 두 규칙이 같이 걸린다)
    #expect(TPressStyle.effect(pressed: true, reduceMotion: true, pressScale: 0.97) == .init(opacity: TenseigoMotion.pressOpacityReduced))
    #expect(TPressStyle.effect(pressed: true, reduceMotion: true, pressScale: 1) == .init(opacity: TenseigoMotion.pressOpacityReduced, overlay: TenseigoState.pressed))
  }

  /// 포인터 hover — 내용 색을 state.hover 만큼(웹 :hover), 확대 밀도는 누르는 동안에도 그대로, 관리 화면 누름은 state.pressed 가 이긴다
  @Test func pointerHoverTintsLikeTheWeb() {
    #expect(TPressStyle.effect(pressed: false, reduceMotion: false, pressScale: 0.97, hovered: true) == .init(overlay: TenseigoState.hover))
    #expect(TPressStyle.effect(pressed: false, reduceMotion: false, pressScale: 1, hovered: true) == .init(overlay: TenseigoState.hover))
    #expect(TPressStyle.effect(pressed: true, reduceMotion: false, pressScale: 0.97, hovered: true) == .init(scale: 0.97, overlay: TenseigoState.hover))
    #expect(TPressStyle.effect(pressed: true, reduceMotion: false, pressScale: 1, hovered: true) == .init(overlay: TenseigoState.pressed))
    #expect(TPressStyle.effect(pressed: true, reduceMotion: true, pressScale: 0.97, hovered: true) == .init(opacity: TenseigoMotion.pressOpacityReduced, overlay: TenseigoState.hover))
  }

  @Test func pressMotionIsInstantInAndSpringOrFadeOut() {
    #expect(TPressStyle.motion(pressed: true, pressScale: 0.97, reduceMotion: false) == .instant)
    #expect(TPressStyle.motion(pressed: false, pressScale: 0.97, reduceMotion: false) == .snappy)
    // 크기가 안 바뀌는 경우(관리 화면 · 동작 줄이기)는 투명도 · 겹이 fast + standard 로 돌아온다
    #expect(TPressStyle.motion(pressed: false, pressScale: 1, reduceMotion: false) == .fade)
    #expect(TPressStyle.motion(pressed: false, pressScale: 0.97, reduceMotion: true) == .fade)
  }

  @Test func focusRingSitsTwoPointsOutside() {
    // 2pt 띄우고 2pt 굵기 — 선 가운데가 바깥 3pt
    #expect(FocusRingGeometry.width == 2 && FocusRingGeometry.outset == 3)
    #expect(FocusRingGeometry.cornerRadius(for: 0) == 0)
    #expect(FocusRingGeometry.cornerRadius(for: TenseigoRadius.md) == TenseigoRadius.md + 3)
  }

  @Test func pressScalesComeFromTokens() {
    #expect(TenseigoSprings.resolve(.app).pressScale == 0.97)
    #expect(TenseigoMotion.pressScaleIcon(.app) == 0.9)
    #expect(TenseigoSprings.resolve(.admin).pressScale == 1 && TenseigoMotion.pressScaleIcon(.admin) == 1)
  }

  @Test func hitAreaGrowsSmallTargetsToTheTouchSize() {
    let shape = HitAreaShape()
    // 20 짜리 아이콘 → 가운데를 기준으로 44
    #expect(shape.path(in: CGRect(x: 10, y: 10, width: 20, height: 20)).boundingRect == CGRect(x: -2, y: -2, width: 44, height: 44))
    // 이미 큰 칸은 그대로, 한쪽만 작으면 그쪽만
    #expect(shape.path(in: CGRect(x: 0, y: 0, width: 120, height: 30)).boundingRect == CGRect(x: 0, y: -7, width: 120, height: 44))
    #expect(shape.path(in: CGRect(x: 0, y: 0, width: 60, height: 60)).boundingRect == CGRect(x: 0, y: 0, width: 60, height: 60))
  }

  @Test func hapticsMapToSystemFeedback() {
    #expect(TenseigoHaptic.allCases.map(\.feedback) == [.selection, .success, .error])
  }

  @Test func appearRisesBySpace2AndStaggers() {
    #expect(AppearState.at(shown: false, reduceMotion: false) == AppearState(opacity: 0, offsetY: TenseigoSpace.s2))
    #expect(AppearState.at(shown: true, reduceMotion: false) == AppearState(opacity: 1, offsetY: 0))
    // 동작 줄이기: 움직이지 않고 투명도만
    #expect(AppearState.at(shown: false, reduceMotion: true) == AppearState(opacity: 0, offsetY: 0))
    #expect(AppearState.delay(index: 0) == 0 && AppearState.delay(index: 3) == 3 * TenseigoMotion.stagger && AppearState.delay(index: -1) == 0)
    // 긴 목록 뒤쪽도 duration.slow 를 넘겨 기다리지 않는다
    #expect(AppearState.delay(index: 100) == TenseigoDuration.slow)
  }

  @Test func riseTransitionUsesTheAppearRule() {
    #expect(TRiseTransition.state(phase: .identity, reduceMotion: false) == AppearState(opacity: 1, offsetY: 0))
    #expect(TRiseTransition.state(phase: .willAppear, reduceMotion: false) == AppearState(opacity: 0, offsetY: TenseigoSpace.s2))
    #expect(TRiseTransition.state(phase: .didDisappear, reduceMotion: true) == AppearState(opacity: 0, offsetY: 0))
  }

  /// 실제로 그려 보면 — 누름 스타일 · 포커스 고리 · 누르는 영역이 레이아웃 크기를 바꾸지 않는다
  @MainActor @Test func helpersKeepTheLayoutSize() {
    func fit(_ v: some View) -> CGSize { UIHostingController(rootView: v).sizeThatFits(in: CGSize(width: 500, height: 500)) }
    let base = fit(Color.red.frame(width: 20, height: 20))
    #expect(fit(Button {} label: { Color.red.frame(width: 20, height: 20) }.buttonStyle(TPressStyle(.icon, shape: Circle()))) == base)
    #expect(fit(Color.red.frame(width: 20, height: 20).tenseigoHitArea()) == base)
    #expect(fit(Button {} label: { Color.red.frame(width: 20, height: 20) }.tenseigoFocusRing(cornerRadius: TenseigoRadius.md)) == base)
    #expect(fit(Color.red.frame(width: 20, height: 20).tenseigoAppear(index: 2).tenseigoHaptic(.success, trigger: 1)) == base)
    #expect(fit(Color.red.frame(width: 20, height: 20).tenseigoHaptic(.success, trigger: 1, when: { $1 > $0 })) == base)
  }
}
