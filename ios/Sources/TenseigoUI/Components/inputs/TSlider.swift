import SwiftUI
#if os(iOS)
import UIKit
#endif

/// 범위 고르기(재생 속도 등). 채운 길은 accentStrong, 남은 길은 borderInput, 손잡이는 누르는 동안 1.15배.
/// 길 아무 곳이나 누르면 그 값으로 가고, 가로로 끌면 따라간다(세로 끌기는 바깥 스크롤로). 칸이 20개 이하면 한 칸마다, 더 촘촘하면 양 끝에서만 진동한다. 읽기 프로그램에서는 위아래로 쓸어 한 칸씩 바꾼다. 비활성은 `.disabled(true)`.
public struct TSlider: View {
  private let label: String
  private let value: Binding<Double>
  private let bounds: SliderMath.Bounds
  private let format: (Double) -> String
  private let hideLabel: Bool
  private let hideValue: Bool
  @State private var dragging = false
  @State private var tick = 0
  @Environment(\.tenseigo) private var ts
  @Environment(\.isEnabled) private var isEnabled

  /// `format` 은 보이고 읽어 주는 값(예: `{ String(format: "%.1f×", $0) }`) — 주지 않으면 숫자 그대로. `hideLabel` 은 눈에서만 숨긴다(읽어 주는 이름은 그대로)
  public init(_ label: String, value: Binding<Double>, min: Double = 0, max: Double = 100, step: Double = 1, format: ((Double) -> String)? = nil, hideLabel: Bool = false, hideValue: Bool = false) {
    self.label = label
    self.value = value
    bounds = SliderMath.Bounds(min: min, max: max, step: step)
    self.format = format ?? SliderMath.plain
    self.hideLabel = hideLabel
    self.hideValue = hideValue
  }

  public var body: some View {
    let v = value.wrappedValue
    let text = format(v)
    VStack(alignment: .leading, spacing: TenseigoSpace.s1) {
      SliderHeader(label: label, value: text, hideLabel: hideLabel, hideValue: hideValue)
      GeometryReader { g in
        let thumb = TenseigoComponent.Slider.thumb
        let x = SliderMath.thumbCenter(SliderMath.fraction(v, bounds), width: g.size.width, thumb: thumb)
        ZStack {
          SliderTrack(from: 0, to: x)
          SliderThumb(pressed: dragging)
            .focusable(isEnabled)
            .tenseigoFocusRing(cornerRadius: TenseigoRadius.full)
            .onKeyPress(keys: SliderMath.keys) { press in
              guard isEnabled, let key = SliderMath.Key(press.key) else { return .ignored }
              set(SliderMath.target(key, current: value.wrappedValue, bounds, bigStep: SliderMath.bigStep(bounds)))
              return .handled
            }
            .position(x: x, y: g.size.height / 2)
        }
        .contentShape(Rectangle())
        #if os(iOS)
        // 누르는 순간 손잡이를 키운다(끌기는 조금 움직인 뒤에 시작하므로 따로) — 세로 스크롤을 막지 않고, 스크롤이 시작되면 원래 크기로
        .gesture(TouchDown { down, _ in dragging = down && isEnabled })
        // 세로 끌기는 바깥 스크롤에 넘긴다(웹 touch-action: pan-y) — 누름은 따로 받아 그 자리 값으로
        .gesture(HorizontalDrag { _, at in
          // UIKit 끌기는 .disabled 가 막는지 장담할 수 없어 직접 본다
          guard isEnabled else { return }
          dragging = true
          set(SliderMath.value(atX: at.x, width: g.size.width, thumb: thumb, bounds))
        } onEnd: {
          dragging = false
        })
        .gesture(SpatialTapGesture().onEnded { e in
          guard isEnabled else { return }
          set(SliderMath.value(atX: e.location.x, width: g.size.width, thumb: thumb, bounds))
        })
        #else
        // 맥은 손가락 스크롤과 겹치지 않는다 — 누르는 순간부터 끈다
        .gesture(
          DragGesture(minimumDistance: 0)
            .onChanged { d in
              dragging = true
              set(SliderMath.value(atX: d.location.x, width: g.size.width, thumb: thumb, bounds))
            }
            .onEnded { _ in dragging = false }
        )
        #endif
      }
      .frame(height: TenseigoSize.touch)
    }
    // 웹 opacity 처럼 한 장으로 흐리게 — 겹친 면 · 선이 서로 비쳐 보이지 않게
    .compositingGroup()
    .opacity(isEnabled ? 1 : TenseigoState.disabled)
    .tenseigoHaptic(.selection, trigger: tick)
    // hako-debt: 꺼진 슬라이더가 VoiceOver 에서 「흐리게 표시됨」으로 읽히는지 실기로 확인하지 못했다(테스트에서는 읽기 나무가 만들어지지 않는다). 안 읽히면 값 뒤에 꺼짐 안내를 붙인다 — TRating 도 같다
    .accessibilityElement(children: .ignore)
    .accessibilityLabel(label)
    .accessibilityValue(text)
    .accessibilityAdjustableAction { direction in
      guard isEnabled else { return }
      switch direction {
      case .increment: set(v + bounds.step)
      case .decrement: set(v - bounds.step)
      @unknown default: break
      }
    }
  }

  /// 칸에 맞춰 넣고, 한 칸 넘어갔을 때 진동한다(촘촘한 칸은 양 끝에서만)
  private func set(_ raw: Double) {
    let next = SliderMath.snap(raw, bounds)
    guard next != value.wrappedValue else { return }
    value.wrappedValue = next
    if SliderMath.ticks(at: next, bounds) { tick += 1 }
  }
}

// MARK: - Slider · RangeSlider 가 같이 쓰는 계산과 그림

/// 칸 맞추기 · 위치 ↔ 값 · 키 — 웹 Slider · RangeSlider 와 같은 규칙
enum SliderMath {
  struct Bounds: Equatable {
    let min: Double
    let max: Double
    let step: Double
  }

  /// 소수 자릿수 — 0.25 → 2 · 1 → 0 · 1e-05 → 5 (웹 decimals 와 같다)
  static func decimals(_ x: Double) -> Int {
    let s = String(describing: abs(x))
    if let e = s.range(of: "e-") {
      let mantissa = s[..<e.lowerBound].split(separator: ".").dropFirst().first?.count ?? 0
      return mantissa + (Int(s[e.upperBound...]) ?? 0)
    }
    let fraction = s.split(separator: ".").dropFirst().first.map(String.init) ?? ""
    return fraction == "0" ? 0 : fraction.count
  }

  /// 가장 가까운 칸(min 부터 step 간격)에 맞추고 범위 안으로. 소수 칸도 떠다니는 오차를 남기지 않는다(웹 snapToStep 과 같다)
  static func snap(_ v: Double, _ b: Bounds) -> Double {
    guard b.max > b.min else { return b.min }
    let clamped = Swift.min(b.max, Swift.max(b.min, v))
    guard b.step > 0 else { return clamped }
    let n = ((clamped - b.min) / b.step).rounded()
    let scale = pow(10, Double(Swift.max(decimals(b.step), decimals(b.min))))
    let snapped = ((b.min + n * b.step) * scale).rounded() / scale
    return Swift.min(b.max, Swift.max(b.min, snapped))
  }

  /// value 가 min~max 의 어디쯤인지 0–1. 범위가 없거나 값이 수가 아니면 0
  static func fraction(_ v: Double, _ b: Bounds) -> Double {
    guard b.max > b.min, v.isFinite else { return 0 }
    return Swift.min(1, Swift.max(0, (v - b.min) / (b.max - b.min)))
  }

  /// 손잡이 가운데 자리 — 길 양끝에서 손잡이 반지름만큼 들어간다(웹 브라우저 range 와 같다)
  static func thumbCenter(_ fraction: Double, width: CGFloat, thumb: CGFloat) -> CGFloat {
    thumb / 2 + Swift.max(0, width - thumb) * fraction
  }

  /// 누른 자리의 값(칸에 맞추기 전)
  static func value(atX x: CGFloat, width: CGFloat, thumb: CGFloat, _ b: Bounds) -> Double {
    let p = width > thumb ? (x - thumb / 2) / (width - thumb) : 0
    return b.min + Swift.min(1, Swift.max(0, p)) * (b.max - b.min)
  }

  /// PageUp · PageDown 한 번의 폭 — 범위의 1/10 을 step 의 배수로(웹 RangeSlider bigStep 기본값과 같다)
  static func bigStep(_ b: Bounds) -> Double {
    guard b.step > 0 else { return (b.max - b.min) / 10 }
    return Swift.max(b.step, ((b.max - b.min) / 10 / b.step).rounded() * b.step)
  }

  /// 칸이 이보다 많으면 칸마다 울리지 않는다 — 끄는 내내 진동이 이어지지 않게
  static let hapticStepLimit = 20 // tokens-only: 진동 문턱(칸 수) — 디자인 토큰이 아닌 촉각 규칙

  /// 이 값에서 진동할까 — 양 끝은 늘, 그 사이는 칸이 hapticStepLimit 이하일 때만(칸 없는 연속 값은 양 끝만)
  static func ticks(at v: Double, _ b: Bounds) -> Bool {
    if v <= b.min || v >= b.max { return true }
    guard b.step > 0 else { return false }
    return ((b.max - b.min) / b.step).rounded() <= Double(hapticStepLimit)
  }

  /// 숫자 그대로 — 끝의 0 · 자리 구분 없이, 언어 설정과 상관없이 같은 모양(웹 String(n) 처럼 50 · 0.7)
  static func plain(_ v: Double) -> String {
    v.formatted(.number.precision(.fractionLength(0...6)).grouping(.never).locale(Locale(identifier: "en_US_POSIX")))
  }

  /// 키 하나가 하는 일 — 오른쪽 · 위 올림, 왼쪽 · 아래 내림, PageUp · PageDown 큰 폭, Home · End 처음 · 끝
  enum Key: Equatable {
    case up, down, pageUp, pageDown, home, end

    init?(_ key: KeyEquivalent) {
      switch key {
      case .rightArrow, .upArrow: self = .up
      case .leftArrow, .downArrow: self = .down
      case .pageUp: self = .pageUp
      case .pageDown: self = .pageDown
      case .home: self = .home
      case .end: self = .end
      default: return nil
      }
    }
  }

  static let keys: Set<KeyEquivalent> = [.rightArrow, .upArrow, .leftArrow, .downArrow, .pageUp, .pageDown, .home, .end]

  /// 키가 보내는 목표 값(범위 · 칸 맞추기는 받는 쪽이 건다)
  static func target(_ key: Key, current: Double, _ b: Bounds, bigStep: Double) -> Double {
    switch key {
    case .up: current + b.step
    case .down: current - b.step
    case .pageUp: current + bigStep
    case .pageDown: current - bigStep
    case .home: b.min
    case .end: b.max
    }
  }
}

/// 라벨 줄 — 왼쪽 라벨, 오른쪽 값(고정폭 caption). 둘 다 숨기면 줄을 그리지 않는다
struct SliderHeader: View {
  let label: String
  let value: String
  let hideLabel: Bool
  let hideValue: Bool
  @Environment(\.tenseigo) private var ts

  var body: some View {
    if !(hideLabel && hideValue) {
      HStack(alignment: .firstTextBaseline, spacing: TenseigoSpace.s3) {
        if !hideLabel { Text(label).tenseigoText(ts.type.label).foregroundStyle(ts.colors.text) }
        Spacer(minLength: 0)
        if !hideValue {
          Text(value).tenseigoText(ts.type.caption, family: .mono).monospacedDigit().foregroundStyle(ts.colors.textMuted)
        }
      }
    }
  }
}

/// 6pt 길 — 전체는 borderInput, from~to 사이만 accentStrong. 세로 가운데에 놓인다
struct SliderTrack: View {
  let from: CGFloat
  let to: CGFloat
  @Environment(\.tenseigo) private var ts

  var body: some View {
    let h = TenseigoComponent.Slider.trackHeight
    ZStack(alignment: .leading) {
      Capsule().fill(ts.colors.borderInput).frame(height: h)
      Capsule().fill(ts.colors.accentStrong).frame(width: max(0, to - from), height: h).offset(x: from)
    }
    .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
    .accessibilityHidden(true)
  }
}

/// 24pt 손잡이 — color.knob + elevation.2 + 1pt borderInput. 누르는 동안 1.15배(동작 줄이기는 확대 없음)
struct SliderThumb: View {
  let pressed: Bool
  @Environment(\.tenseigo) private var ts

  var body: some View {
    let size = TenseigoComponent.Slider.thumb
    let e = ts.elevation[1]
    Circle().fill(ts.colors.knob)
      .overlay { Circle().strokeBorder(ts.colors.borderInput, lineWidth: 1) }
      .shadow(color: .black.opacity(e.opacity), radius: e.blur / 2, y: e.y)
      .frame(width: size, height: size)
      .animation(ts.springs.snappy) { $0.scaleEffect(Self.scale(pressed: pressed, reduceMotion: ts.reduceMotion)) }
  }

  nonisolated static func scale(pressed: Bool, reduceMotion: Bool) -> CGFloat {
    pressed && !reduceMotion ? TenseigoComponent.Slider.thumbPressedScale : 1
  }
}

#if os(iOS)
/// 가로 끌기만 잡는다 — 세로로 먼저 움직이면 시작하지 않아 바깥 세로 스크롤이 가져간다(웹 touch-action: pan-y).
/// 끌기는 조금 움직인 뒤에 시작하므로, 누르자마자 값을 옮기는 일은 따로 거는 누름(SpatialTapGesture)이 한다
struct HorizontalDrag: UIGestureRecognizerRepresentable {
  /// 끌기를 시작한 자리 · 지금 자리(뷰 안 좌표)
  let onChange: (_ start: CGPoint, _ location: CGPoint) -> Void
  let onEnd: () -> Void

  func makeCoordinator(converter: CoordinateSpaceConverter) -> Coordinator { Coordinator() }

  func makeUIGestureRecognizer(context: Context) -> UIPanGestureRecognizer {
    let pan = UIPanGestureRecognizer()
    pan.delegate = context.coordinator
    return pan
  }

  func handleUIGestureRecognizerAction(_ recognizer: UIPanGestureRecognizer, context: Context) {
    switch recognizer.state {
    case .began, .changed:
      let at = context.converter.localLocation
      let moved = context.converter.localTranslation ?? .zero
      onChange(CGPoint(x: at.x - moved.x, y: at.y - moved.y), at)
    case .ended, .cancelled, .failed:
      onEnd()
    default:
      break
    }
  }

  @MainActor
  final class Coordinator: NSObject, UIGestureRecognizerDelegate {
    func gestureRecognizerShouldBegin(_ g: UIGestureRecognizer) -> Bool {
      guard let pan = g as? UIPanGestureRecognizer else { return true }
      return HorizontalDrag.isHorizontal(pan.translation(in: pan.view))
    }
  }

  /// 가로가 세로보다 더 움직였나 — 같으면 스크롤에 넘긴다
  nonisolated static func isHorizontal(_ t: CGPoint) -> Bool {
    abs(t.x) > abs(t.y)
  }
}

/// 끌기 부품의 누름 추적기 — 이름표 구실을 한다. 밀어서 뒤로(SwipeBackGate)가 이 위에서는 끌기처럼 양보한다.
/// SwiftUI DragGesture 는 UIKit 에서 pan 이 아닌 SwiftUI 전용 인식기로 보여 판정자가 끌기인지 알 수 없다 — 그래서 이름표를 따로 단다(`swipeBackYield()`)
final class TouchDownRecognizer: UILongPressGestureRecognizer {}

/// 누름만 알린다 — 손이 닿는 순간 true, 뗄 때 false. 다른 몸짓(바깥 스크롤 · 끌기 · 누름)과 함께 인식되고 터치를 막지 않는다.
/// 함께 인식되므로 바깥 스크롤이 시작해도 저절로 풀리지 않는다 — 손가락이 움직일 때 조상 스크롤의 끌기가 시작됐으면 스스로 취소해 false 를 알린다
struct TouchDown: UIGestureRecognizerRepresentable {
  /// 꺼 두면 누름을 알리지 않고 이름표 구실도 하지 않는다(끌기가 꺼진 부품)
  var enabled = true
  /// 눌렸나 · 누른 자리(뷰 안 좌표)
  let onChange: (_ down: Bool, _ location: CGPoint) -> Void

  func makeCoordinator(converter: CoordinateSpaceConverter) -> Coordinator { Coordinator() }

  func makeUIGestureRecognizer(context: Context) -> TouchDownRecognizer {
    let press = TouchDownRecognizer()
    press.minimumPressDuration = 0
    press.cancelsTouchesInView = false
    press.delaysTouchesBegan = false
    press.delegate = context.coordinator
    press.isEnabled = enabled
    return press
  }

  func updateUIGestureRecognizer(_ recognizer: TouchDownRecognizer, context: Context) {
    if recognizer.isEnabled != enabled { recognizer.isEnabled = enabled }
  }

  func handleUIGestureRecognizerAction(_ recognizer: TouchDownRecognizer, context: Context) {
    if recognizer.state == .changed, Self.scrollTookOver(Self.ancestorScrollStates(of: recognizer.view)) {
      // 끄고 켜서 이번 누름을 끝낸다(.cancelled 로 한 번 더 false 가 올 수 있다 — 같은 값이라 무해)
      onChange(false, context.converter.localLocation)
      recognizer.isEnabled = false
      recognizer.isEnabled = true
      return
    }
    guard let down = Self.isDown(recognizer.state) else { return }
    onChange(down, context.converter.localLocation)
  }

  /// 조상 스크롤 뷰들의 끌기 인식 상태(가까운 것부터)
  private static func ancestorScrollStates(of view: UIView?) -> [UIGestureRecognizer.State] {
    var states: [UIGestureRecognizer.State] = []
    var v = view?.superview
    while let current = v {
      if let scroll = current as? UIScrollView { states.append(scroll.panGestureRecognizer.state) }
      v = current.superview
    }
    return states
  }

  /// 바깥 스크롤이 손가락을 가져갔나 — 조상 스크롤 중 하나라도 끌기를 시작했거나 끄는 중이면
  nonisolated static func scrollTookOver(_ scrollStates: [UIGestureRecognizer.State]) -> Bool {
    scrollStates.contains { $0 == .began || $0 == .changed }
  }

  /// 인식 상태 → 눌림(시작 true · 끝 · 취소 · 실패 false, 그 밖은 알리지 않음)
  nonisolated static func isDown(_ state: UIGestureRecognizer.State) -> Bool? {
    switch state {
    case .began: true
    case .ended, .cancelled, .failed: false
    default: nil
    }
  }

  @MainActor
  final class Coordinator: NSObject, UIGestureRecognizerDelegate {
    func gestureRecognizer(_ g: UIGestureRecognizer, shouldRecognizeSimultaneouslyWith other: UIGestureRecognizer) -> Bool { true }
  }
}
#endif
