import SwiftUI
import Testing
@testable import TenseigoUI

@Suite struct Slider {
  let speed = SliderMath.Bounds(min: 0.6, max: 1.4, step: 0.1)
  let percent = SliderMath.Bounds(min: 0, max: 100, step: 1)

  @Test func decimalsLikeTheWeb() {
    #expect(SliderMath.decimals(1) == 0 && SliderMath.decimals(0.25) == 2 && SliderMath.decimals(0.1) == 1)
    #expect(SliderMath.decimals(10) == 0 && SliderMath.decimals(0.00001) == 5 && SliderMath.decimals(-0.5) == 1)
  }

  @Test func snapsToStepsWithoutFloatingError() {
    #expect(SliderMath.snap(0.6 + 0.1 + 0.1, speed) == 0.8)
    #expect(SliderMath.snap(1.04, speed) == 1.0)
    #expect(SliderMath.snap(2, speed) == 1.4 && SliderMath.snap(-3, speed) == 0.6)
    #expect(SliderMath.snap(49.6, percent) == 50)
    // 범위가 step 으로 나누어지지 않으면 가까운 칸, 칸이 범위를 넘으면 끝에서 멈춘다(웹 snapToStep 과 같다)
    #expect(SliderMath.snap(9.9, SliderMath.Bounds(min: 0, max: 10, step: 3)) == 9)
    #expect(SliderMath.snap(10, SliderMath.Bounds(min: 0, max: 10, step: 4)) == 10)
    #expect(SliderMath.snap(9, SliderMath.Bounds(min: 0, max: 10, step: 4)) == 8)
    // 범위가 없으면 min
    #expect(SliderMath.snap(5, SliderMath.Bounds(min: 3, max: 3, step: 1)) == 3)
  }

  @Test func positionAndValueRoundTrip() {
    // 손잡이 가운데는 길 양끝에서 반지름만큼 들어간다
    #expect(SliderMath.thumbCenter(0, width: 224, thumb: 24) == 12)
    #expect(SliderMath.thumbCenter(1, width: 224, thumb: 24) == 212)
    #expect(SliderMath.thumbCenter(0.5, width: 224, thumb: 24) == 112)
    #expect(SliderMath.value(atX: 112, width: 224, thumb: 24, percent) == 50)
    // 길 바깥을 눌러도 범위 안
    #expect(SliderMath.value(atX: -40, width: 224, thumb: 24, percent) == 0)
    #expect(SliderMath.value(atX: 400, width: 224, thumb: 24, percent) == 100)
    #expect(abs(SliderMath.fraction(1.0, speed) - 0.5) < 1e-9)
    #expect(SliderMath.fraction(.nan, speed) == 0 && SliderMath.fraction(3, SliderMath.Bounds(min: 3, max: 3, step: 1)) == 0)
  }

  @Test func keysMoveByStepPageAndEnds() {
    #expect(SliderMath.Key(.rightArrow) == .up && SliderMath.Key(.upArrow) == .up)
    #expect(SliderMath.Key(.leftArrow) == .down && SliderMath.Key(.downArrow) == .down)
    #expect(SliderMath.Key(.home) == .home && SliderMath.Key(.end) == .end && SliderMath.Key(.space) == nil)
    let big = SliderMath.bigStep(percent)
    #expect(big == 10)
    #expect(SliderMath.target(.up, current: 50, percent, bigStep: big) == 51)
    #expect(SliderMath.target(.pageDown, current: 50, percent, bigStep: big) == 40)
    #expect(SliderMath.target(.home, current: 50, percent, bigStep: big) == 0)
    #expect(SliderMath.target(.end, current: 50, percent, bigStep: big) == 100)
    // 큰 폭은 step 의 배수, 적어도 한 칸
    #expect(SliderMath.bigStep(SliderMath.Bounds(min: 0, max: 60, step: 5)) == 5)
    #expect(SliderMath.bigStep(SliderMath.Bounds(min: 0, max: 200, step: 5)) == 20)
  }

  @Test func plainFormatLikeJavaScriptString() {
    #expect(SliderMath.plain(50) == "50" && SliderMath.plain(0.7) == "0.7" && SliderMath.plain(12345) == "12345")
  }

  /// 진동 — 칸이 20개 이하면 칸마다, 더 촘촘하거나 칸이 없으면 양 끝에서만
  @Test func hapticsOnlyWhereTheyMeanSomething() {
    #expect(SliderMath.ticks(at: 1.0, speed))
    #expect(SliderMath.ticks(at: 50, SliderMath.Bounds(min: 0, max: 100, step: 5)))
    #expect(!SliderMath.ticks(at: 50, percent))
    #expect(SliderMath.ticks(at: 0, percent) && SliderMath.ticks(at: 100, percent))
    #expect(!SliderMath.ticks(at: 0.5, SliderMath.Bounds(min: 0, max: 1, step: 0)))
    #expect(SliderMath.ticks(at: 1, SliderMath.Bounds(min: 0, max: 1, step: 0)))
  }

  #if os(iOS)
  /// 끌기 — 가로가 더 움직였을 때만 잡고, 세로 · 대각선 반반은 스크롤에 넘긴다
  @Test func dragStartsOnlyHorizontally() {
    #expect(HorizontalDrag.isHorizontal(CGPoint(x: 12, y: 3)))
    #expect(HorizontalDrag.isHorizontal(CGPoint(x: -12, y: 3)))
    #expect(!HorizontalDrag.isHorizontal(CGPoint(x: 3, y: 12)))
    #expect(!HorizontalDrag.isHorizontal(CGPoint(x: 8, y: -8)))
  }

  /// 누름 — 닿는 순간 커지고, 떼기 · 스크롤에 빼앗김 · 실패에서 돌아온다
  @Test func pressShowsFromTouchDownToLift() {
    #expect(TouchDown.isDown(.began) == true)
    #expect(TouchDown.isDown(.ended) == false && TouchDown.isDown(.cancelled) == false && TouchDown.isDown(.failed) == false)
    #expect(TouchDown.isDown(.changed) == nil && TouchDown.isDown(.possible) == nil)
  }

  /// 바깥 스크롤이 끌기를 시작하면 누름을 푼다 — 스크롤하는 동안 손잡이가 커진 채로 남지 않게
  @Test func pressEndsWhenTheScrollTakesOver() {
    #expect(TouchDown.scrollTookOver([.possible, .began]))
    #expect(TouchDown.scrollTookOver([.changed]))
    #expect(!TouchDown.scrollTookOver([.possible, .failed]))
    #expect(!TouchDown.scrollTookOver([]))
  }
  #endif

  @Test func thumbGrowsWhilePressedUnlessReducedMotion() {
    #expect(SliderThumb.scale(pressed: false, reduceMotion: false) == 1)
    #expect(SliderThumb.scale(pressed: true, reduceMotion: false) == CGFloat(TenseigoComponent.Slider.thumbPressedScale))
    #expect(SliderThumb.scale(pressed: true, reduceMotion: true) == 1)
  }

  /// 실제로 그려 보면 — 누르는 줄은 44, 라벨 줄을 숨기면 그만큼 낮아진다
  @MainActor @Test func touchRowIsFortyFour() {
    func fit(_ v: some View) -> CGSize { UIHostingController(rootView: v).sizeThatFits(in: CGSize(width: 300, height: 500)) }
    #expect(fit(TSlider("밝기", value: .constant(30), hideLabel: true, hideValue: true)).height == TenseigoSize.touch)
    #expect(fit(TSlider("밝기", value: .constant(30))).height > TenseigoSize.touch)
  }
}
