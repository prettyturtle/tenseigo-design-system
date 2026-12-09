import SwiftUI

// 부품이 함께 쓰는 누름 · 포커스 고리 · 누르는 영역 · 진동 · 등장. 웹의 pressable · hit-area · 목록 등장과 같은 규칙(DESIGN.md 4장).

/// 누름 — 누르면 instant 로 줄고 snappy 스프링으로 돌아온다. 확대가 없는 밀도(관리 화면)는 내용 색을 state.pressed 만큼 덮고,
/// 동작 줄이기는 크기 대신 투명도(motion.pressOpacityReduced)만 바꾼다. 웹 `pressable` 과 같다.
/// - 겹은 둘레의 글자색(`.foreground`)으로 칠한다 — 글자색은 label 안이 아니라 Button 바깥에 `.foregroundStyle` 로 건다.
/// - 웹은 겹을 내용 아래에 깔지만 SwiftUI 는 배경이 label 안에 있어 내용 위에 덮는다(여러 색 그림은 살짝 물든다).
public struct TPressStyle: ButtonStyle {
  /// 줄어드는 정도 — 보통 부품은 standard(0.97), 아이콘 버튼은 icon(0.9)
  public enum Scale: Sendable {
    case standard, icon
  }

  nonisolated private let scale: Scale
  nonisolated private let shape: AnyShape

  /// `shape` 는 확대 없는 밀도에서 누름 겹을 깔 모양 — 부품 모서리와 같게(웹은 border-radius 를 물려받는다)
  nonisolated public init(_ scale: Scale = .standard, shape: some Shape) {
    self.scale = scale
    self.shape = AnyShape(shape)
  }

  public func makeBody(configuration: Configuration) -> some View {
    PressBody(configuration: configuration, scale: scale, shape: shape)
  }

  /// 누름 상태 → 크기 · 투명도 · 겹. 화면과 테스트가 같은 규칙을 쓴다
  struct Effect: Equatable {
    var scale: CGFloat = 1
    var opacity: Double = 1
    var overlay: Double = 0
  }

  /// `hovered` 는 포인터가 올라간 상태(아이패드 트랙패드 · 마우스) — 누르지 않을 때 내용 색을 state.hover 만큼 덮는다(웹 :hover 와 같다)
  nonisolated static func effect(pressed: Bool, reduceMotion: Bool, pressScale: CGFloat, hovered: Bool = false) -> Effect {
    let hover = hovered ? TenseigoState.hover : 0
    guard pressed else { return Effect(overlay: hover) }
    // 확대 없는 밀도는 겹, 동작 줄이기는 투명도 — 둘이 겹치면 둘 다(웹은 두 규칙이 함께 걸린다). 확대하는 밀도는 누르는 동안에도 hover 겹 그대로
    let overlay = pressScale < 1 ? hover : TenseigoState.pressed
    if reduceMotion { return Effect(opacity: TenseigoMotion.pressOpacityReduced, overlay: overlay) }
    return pressScale < 1 ? Effect(scale: pressScale, overlay: overlay) : Effect(overlay: overlay)
  }

  /// 누를 때는 바로(instant), 뗄 때 크기는 snappy 스프링, 투명도 · 겹은 fast + standard(웹과 같다)
  enum Motion: Equatable {
    case instant, snappy, fade
  }

  nonisolated static func motion(pressed: Bool, pressScale: CGFloat, reduceMotion: Bool) -> Motion {
    if pressed { return .instant }
    return pressScale < 1 && !reduceMotion ? .snappy : .fade
  }

  private struct PressBody: View {
    let configuration: Configuration
    let scale: Scale
    let shape: AnyShape
    @Environment(\.tenseigo) private var ts
    @Environment(\.isEnabled) private var isEnabled
    @State private var hovered = false

    var body: some View {
      let pressScale = scale == .icon ? CGFloat(TenseigoMotion.pressScaleIcon(ts.density)) : ts.springs.pressScale
      let e = TPressStyle.effect(pressed: configuration.isPressed, reduceMotion: ts.reduceMotion, pressScale: pressScale, hovered: hovered && isEnabled)
      let animation: Animation =
        switch TPressStyle.motion(pressed: configuration.isPressed, pressScale: pressScale, reduceMotion: ts.reduceMotion) {
        case .instant: TenseigoEase.standard(TenseigoDuration.instant)
        case .snappy: ts.springs.snappy
        case .fade: TenseigoEase.standard(TenseigoDuration.fast)
        }
      // 움직임은 누름 효과에만 — 뗄 때 action 이 바꾼 label 내용(하트 · 숫자)까지 따라 움직이지 않게
      configuration.label.animation(animation) { label in
        label
          .overlay { shape.fill(.foreground).opacity(e.overlay).allowsHitTesting(false) }
          .scaleEffect(e.scale)
          .opacity(e.opacity)
      }
      // 터치에는 hover 가 없어 겹이 뜨지 않는다 — 포인터가 올라가면 fast 로 옅게 덮는다
      .onHover { now in withAnimation(TenseigoEase.standard(TenseigoDuration.fast)) { hovered = now } }
    }
  }
}

/// 포커스 고리 모양 — 2pt color.focus 를 2pt 띄워(웹 outline-2 · outline-offset-2). 선 한가운데가 바깥 3pt 에 온다
enum FocusRingGeometry {
  static let width: CGFloat = 2 // tokens-only: 웹 focus-visible:outline-2 와 같은 고정 값(포커스 고리 토큰 없음)
  static let outset: CGFloat = 3 // tokens-only: outline-offset-2 + 굵기의 절반 — 선 한가운데 자리

  /// 모서리가 각지면 고리도 각지게(웹 outline 처럼), 둥글면 띄운 만큼 더 둥글게
  static func cornerRadius(for corner: CGFloat) -> CGFloat { corner == 0 ? 0 : corner + outset }
}

extension View {
  /// 포커스가 오면 고리를 그린다. Button 하나에 건다 — 그림 · 묶음에 걸면 고리는 뜨지 않고 안쪽 부품의 시스템 포커스 표시까지 꺼지며,
  /// 입력칸은 앱이 건 .focused 와 겹치므로 입력칸 부품이 스스로 그린다. 시스템 포커스 효과는 끈다(두 겹이 되지 않게).
  /// 고리는 바깥 3pt 에 그려지므로 잘라 내는 부모(clipShape) 가장자리에서는 잘린다.
  // hako-debt: 전체 키보드 접근(FKA) 커서와 겹쳐 보이는지 실기기로 확인하지 못했다 — 카탈로그 UI 테스트(C4)에서 Tab 으로 확인
  public func tenseigoFocusRing(cornerRadius: CGFloat = 0) -> some View {
    modifier(FocusRing(cornerRadius: cornerRadius))
  }

  /// 보이는 크기가 작아도 누르는 영역을 size.touch(44) 이상으로 — 레이아웃은 그대로(웹 hit-area 와 같다). Button 에 건다.
  /// 넓힌 영역끼리 겹치면 나중 것이 누름을 가져가므로, 이렇게 넓힌 작은 컨트롤끼리는 가운데 사이를 44 이상 둔다.
  /// 넓히는 것은 누름(.interaction)뿐 — 포인터 hover 모양 · 길게 눌러 띄운 그림은 보이는 칸 그대로 둔다
  public func tenseigoHitArea() -> some View {
    contentShape(.interaction, HitAreaShape())
  }

  /// trigger 가 바뀔 때 진동 — haptic 토큰(selection · success · error)을 시스템 피드백으로
  public func tenseigoHaptic(_ haptic: TenseigoHaptic, trigger: some Equatable) -> some View {
    sensoryFeedback(haptic.feedback, trigger: trigger)
  }

  /// 바뀐 방향이 맞을 때만 진동 — 맞힌 수가 0 으로 돌아갈 때 「성공」이 울리지 않게(`when: { old, new in new > old }`)
  public func tenseigoHaptic<T: Equatable>(_ haptic: TenseigoHaptic, trigger: T, when condition: @escaping (T, T) -> Bool) -> some View {
    sensoryFeedback(haptic.feedback, trigger: trigger, condition: condition)
  }

  /// 목록 등장 — 아래에서 space.2 만큼 올라오며 나타난다. base + enter, index 마다 motion.stagger 만큼 늦게. 동작 줄이기는 투명도만.
  /// index 는 처음 한 번에 보이는 순서 — 늦춤은 duration.slow 를 넘지 않는다(긴 목록 뒤쪽이 몇 초씩 빈칸이 되지 않게)
  public func tenseigoAppear(index: Int = 0) -> some View {
    modifier(Appear(index: index))
  }
}

extension TenseigoHaptic {
  /// SwiftUI 시스템 피드백(iosAPI 와 같은 UIKit 피드백)
  public var feedback: SensoryFeedback {
    switch self {
    case .selection: .selection
    case .success: .success
    case .error: .error
    }
  }
}

/// 누르는 영역 — 그린 칸이 size.touch 보다 작으면 가운데를 기준으로 넓힌다
struct HitAreaShape: Shape {
  func path(in rect: CGRect) -> Path {
    Path(Self.touchRect(rect))
  }

  /// 가로 · 세로가 size.touch 보다 작으면 모자란 만큼 양쪽으로 넓힌 칸 — 키보드 유지 구역도 같은 규칙
  nonisolated static func touchRect(_ rect: CGRect) -> CGRect {
    rect.insetBy(dx: min(0, (rect.width - TenseigoSize.touch) / 2), dy: min(0, (rect.height - TenseigoSize.touch) / 2))
  }
}

private struct FocusRing: ViewModifier {
  let cornerRadius: CGFloat
  @Environment(\.tenseigo) private var ts
  @FocusState private var focused: Bool

  func body(content: Content) -> some View {
    content
      .focused($focused)
      .focusEffectDisabled()
      .overlay {
        RoundedRectangle(cornerRadius: FocusRingGeometry.cornerRadius(for: cornerRadius))
          .stroke(ts.colors.focus, lineWidth: FocusRingGeometry.width)
          .padding(-FocusRingGeometry.outset)
          .opacity(focused ? 1 : 0)
          .allowsHitTesting(false)
      }
  }
}

extension View {
  /// 숨쉬기 — 투명도가 1 → floor → 1 을 step 마다(ease.standard) 되풀이한다.
  /// phaseAnimator 는 앱이 뜨는 첫 화면(NavigationStack 맨 아래)에서 첫 단계 뒤 멈춰, 되풀이는 키프레임으로 건다(이슈 #35 점검)
  func tenseigoBreathing(floor: Double, step: Double) -> some View {
    keyframeAnimator(initialValue: 1.0, repeating: true) { view, opacity in
      view.opacity(opacity)
    } keyframes: { _ in
      LinearKeyframe(floor, duration: step, timingCurve: TenseigoCurve.standard)
      LinearKeyframe(1.0, duration: step, timingCurve: TenseigoCurve.standard)
    }
  }
}

/// 등장 상태 → 투명도 · 올라오는 거리 · 늦추는 시간. 화면과 테스트가 같은 규칙을 쓴다
struct AppearState: Equatable {
  let opacity: Double
  let offsetY: CGFloat

  static func at(shown: Bool, reduceMotion: Bool) -> AppearState {
    AppearState(opacity: shown ? 1 : 0, offsetY: shown || reduceMotion ? 0 : TenseigoSpace.s2)
  }

  // hako-debt: 늦춤 상한을 duration.slow 로 임시로 정했다(웹 목록 등장 · reveal 에는 상한이 없다). 상한 토큰을 정하면 웹과 함께 그 값으로
  static func delay(index: Int) -> Double { min(Double(max(0, index)) * TenseigoMotion.stagger, TenseigoDuration.slow) }
}

private struct Appear: ViewModifier {
  let index: Int
  @Environment(\.tenseigo) private var ts
  @State private var shown = false

  func body(content: Content) -> some View {
    let state = AppearState.at(shown: shown, reduceMotion: ts.reduceMotion)
    content
      .opacity(state.opacity)
      .offset(y: state.offsetY)
      .onAppear {
        withAnimation(TenseigoEase.enter(TenseigoDuration.base).delay(AppearState.delay(index: index))) { shown = true }
      }
  }
}

/// 넣고 빼기 — 들어올 때 아래에서 space.2 올라오며 나타나고, 나갈 때 거꾸로. 동작 줄이기는 투명도만.
/// `.transition(TRiseTransition(reduceMotion: ts.reduceMotion))` 로 쓰고, 움직임은 바꾸는 쪽의 withAnimation 이 정한다
public struct TRiseTransition: Transition {
  nonisolated private let reduceMotion: Bool

  nonisolated public init(reduceMotion: Bool) {
    self.reduceMotion = reduceMotion
  }

  public func body(content: Content, phase: TransitionPhase) -> some View {
    let state = Self.state(phase: phase, reduceMotion: reduceMotion)
    content.opacity(state.opacity).offset(y: state.offsetY)
  }

  nonisolated static func state(phase: TransitionPhase, reduceMotion: Bool) -> AppearState {
    AppearState.at(shown: phase.isIdentity, reduceMotion: reduceMotion)
  }
}

extension View {
  /// 밀어서 뒤로(TTopBar 가 켜는 한가운데 밀기)가 이 위의 끌기에 양보하게 이름표를 단다 — SwiftUI DragGesture 를 쓰는 부품에 붙인다.
  /// 터치를 막지 않고 다른 몸짓과 함께 인식되며 아무 일도 하지 않는다. `active` 가 false 면(끌기가 꺼진 상태) 이름표도 뗀다. iOS 밖에서는 그대로
  func swipeBackYield(_ active: Bool = true) -> some View {
    modifier(SwipeBackYield(active: active))
  }
}

/// 꺼진 부품(.disabled)은 SwiftUI 끌기가 멈추는데 UIKit 인식기는 .disabled 가 끈다는 보장이 없다 — 꺼짐을 직접 읽어 이름표도 뗀다
private struct SwipeBackYield: ViewModifier {
  let active: Bool
  @Environment(\.isEnabled) private var isEnabled

  func body(content: Content) -> some View {
    #if os(iOS)
    content.gesture(TouchDown(enabled: active && isEnabled) { _, _ in })
    #else
    content
    #endif
  }
}
