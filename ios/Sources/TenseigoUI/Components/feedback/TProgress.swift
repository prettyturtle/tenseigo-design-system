import SwiftUI

/// 진행 막대 · 고리. 채워질 때 gentle 스프링으로 따라가고, 얼마나 남았는지 모르면(indeterminate) 조각이 흐른다 — 동작 줄이기면 흐르는 대신 투명도가 숨 쉰다.
/// 채움은 accentStrong, 바탕은 surface2. 100% 에 닿으면 성공 진동. 범위 안의 값(점수)은 TGauge 를 쓴다.
public struct TProgress: View {
  public enum Variant: Sendable, CaseIterable {
    case bar, ring
  }

  /// 막대 두께 4 · 8 · 12, 고리 24(글자 없음) · 48 · 72
  public enum Size: Sendable, CaseIterable {
    case sm, md, lg
  }

  private let variant: Variant
  private let size: Size
  private let label: String
  private let value: Double
  private let max: Double
  private let indeterminate: Bool
  private let thresholds: [Double]
  private let valueText: String?
  private let showLabel: Bool
  private let center: AnyView?
  @Environment(\.tenseigo) private var ts

  /// `label` 은 읽어 주는 이름(반드시). `valueText` 는 읽어 주는 값(기본 「3 / 8」) — 기준 눈금(`thresholds`)의 뜻도 여기에 적는다.
  /// `showLabel` 은 막대 위에 이름과 값을 글자로 보인다
  public init(variant: Variant = .bar, size: Size = .md, label: String, value: Double = 0, max: Double = 100, indeterminate: Bool = false, thresholds: [Double] = [], valueText: String? = nil, showLabel: Bool = false) {
    self.init(variant: variant, size: size, label: label, value: value, max: max, indeterminate: indeterminate, thresholds: thresholds, valueText: valueText, showLabel: showLabel, center: nil)
  }

  /// 고리 가운데 자리를 바꾼다(기본은 백분율)
  public init(variant: Variant = .ring, size: Size = .md, label: String, value: Double = 0, max: Double = 100, indeterminate: Bool = false, thresholds: [Double] = [], valueText: String? = nil, @ViewBuilder center: () -> some View) {
    self.init(variant: variant, size: size, label: label, value: value, max: max, indeterminate: indeterminate, thresholds: thresholds, valueText: valueText, showLabel: false, center: AnyView(center()))
  }

  private init(variant: Variant, size: Size, label: String, value: Double, max: Double, indeterminate: Bool, thresholds: [Double], valueText: String?, showLabel: Bool, center: AnyView?) {
    self.variant = variant
    self.size = size
    self.label = label
    self.value = value
    self.max = max
    self.indeterminate = indeterminate
    self.thresholds = thresholds
    self.valueText = valueText
    self.showLabel = showLabel
    self.center = center
  }

  public var body: some View {
    let ratio = Self.ratio(value, max: max)
    let marks = indeterminate ? [] : Self.marks(thresholds, max: max)
    let spoken = valueText ?? Self.defaultValueText(value, max: max)
    // 폭 변화는 정보라서 동작 줄이기에서도 남기되 짧은 페이드 길이로
    let follow = ts.reduceMotion ? TenseigoEase.standard(TenseigoDuration.fast) : ts.springs.gentle
    Group {
      switch variant {
      case .bar: bar(ratio: ratio, marks: marks, spoken: spoken, follow: follow)
      case .ring: ring(ratio: ratio, marks: marks, follow: follow)
      }
    }
    .tenseigoHaptic(.success, trigger: !indeterminate && ratio >= 1) { old, new in !old && new }
  }

  // MARK: 막대

  private func bar(ratio: Double, marks: [Double], spoken: String, follow: Animation) -> some View {
    let height = Self.barHeight(size)
    return VStack(alignment: .leading, spacing: TenseigoSpace.s2) {
      if showLabel {
        HStack(alignment: .firstTextBaseline, spacing: TenseigoSpace.s3) {
          Text(label).tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted)
            .frame(maxWidth: .infinity, alignment: .leading)
          if !indeterminate {
            // 값 글자가 바뀌어도 폭이 그대로이도록 가장 넓은 값의 자리를 잡아 둔다
            ZStack(alignment: .trailing) {
              if valueText == nil { Text(Self.defaultValueText(max, max: max)).hidden() }
              Text(spoken)
            }
            .monospacedDigit()
            .tenseigoText(ts.type.caption, weight: .semibold)
            .foregroundStyle(ts.colors.text)
          }
        }
        .accessibilityHidden(true)
      }
      ZStack(alignment: .leading) {
        Capsule().fill(ts.colors.surface2)
        if indeterminate {
          IndeterminateBarView(reduceMotion: ts.reduceMotion, color: ts.colors.accentStrong)
        } else {
          // 폭을 바꾸지 않고 꽉 찬 막대를 왼쪽으로 밀어 둔다(웹과 같은 모양 — 적을 때 오른쪽 끝만 둥글게 보인다)
          SlidBar(ratio: ratio).fill(ts.colors.accentStrong)
            .animation(follow, value: ratio)
        }
      }
      .frame(height: height)
      .clipShape(Capsule())
      .overlay { BarMarks(marks: marks) }
      .modifier(ProgressSemantics(label: label))
      .accessibilityValue(indeterminate ? ts.messages.ui.loading : spoken)
      .accessibilityAddTraits(indeterminate ? .updatesFrequently : [])
    }
  }

  // MARK: 고리

  private func ring(ratio: Double, marks: [Double], follow: Animation) -> some View {
    let m = Self.ringMetrics(size)
    let inset = m.stroke / 2
    return ZStack {
      Circle().inset(by: inset).stroke(ts.colors.surface2, lineWidth: m.stroke)
      Group {
        if indeterminate {
          Circle().inset(by: inset).trim(from: 0, to: Self.ringSegment)
            .stroke(ts.colors.accentStrong, style: StrokeStyle(lineWidth: m.stroke, lineCap: .round))
            .rotationEffect(.degrees(-90))
            .modifier(RingSpin(reduceMotion: ts.reduceMotion))
        } else {
          Circle().inset(by: inset).trim(from: 0, to: ratio)
            .stroke(ts.colors.accentStrong, style: StrokeStyle(lineWidth: m.stroke, lineCap: .round))
            .rotationEffect(.degrees(-90))
            // 0 이면 둥근 끝 점이 남지 않게 숨긴다
            .opacity(ratio > 0 ? 1 : 0)
            .animation(follow, value: ratio)
        }
      }
      ForEach(marks, id: \.self) { k in
        RadialMark(ratio: k, inner: m.side / 2 - m.stroke, outer: m.side / 2 + m.stroke / 3)
          .stroke(ts.colors.surface, style: StrokeStyle(lineWidth: TProgress.markHalo, lineCap: .round))
        RadialMark(ratio: k, inner: m.side / 2 - m.stroke, outer: m.side / 2 + m.stroke / 3)
          .stroke(ts.colors.textSubtle, style: StrokeStyle(lineWidth: TProgress.markLine, lineCap: .round))
      }
      if size != .sm {
        if let center {
          center
        } else if !indeterminate {
          ZStack {
            Text("100%").hidden()
            Text("\(Int((ratio * 100).rounded()))%")
          }
          .monospacedDigit()
          .modifier(RingText(size: size))
          // 고리 크기는 고정이라 큰 글자에서는 백분율이 고리 안에 맞게 줄어든다(잘리지 않게)
          .lineLimit(1)
          .minimumScaleFactor(Self.centerMinScale)
          .foregroundStyle(ts.colors.text)
        }
      }
    }
    .frame(width: m.side, height: m.side)
    // 고리는 막대와 달리 읽기 칸을 넓히지 않는다 — 넓히면 가운데 백분율 글의 칸도 고리 전체가 되어 고리 색을 글자색으로 잰다
    .accessibilityElement(children: .ignore)
    .accessibilityLabel(label)
    .accessibilityValue(indeterminate ? ts.messages.ui.loading : valueText ?? Self.defaultValueText(value, max: max))
    .accessibilityAddTraits(indeterminate ? .updatesFrequently : [])
  }

  // MARK: 규칙

  /// 기준 눈금 자리(0–1) — 범위 안 값만, 같은 값은 하나로(ForEach 의 id 가 겹치지 않게)
  nonisolated static func marks(_ thresholds: [Double], max: Double) -> [Double] {
    Array(Set(thresholds.filter { $0 >= 0 && $0 <= max })).sorted().map { ratio($0, max: max) }
  }

  /// value / max 를 0–1 로 자른다(max 가 0 이하거나 값이 수가 아니면 0) — 웹 `progressRatio`
  nonisolated static func ratio(_ value: Double, max: Double) -> Double {
    guard max > 0, value.isFinite, max.isFinite else { return 0 }
    return Swift.min(1, Swift.max(0, value / max))
  }

  /// 읽어 주는 기본 값 「3 / 8」 — 값은 0~max 로 자르고 반올림(웹 `${Math.round(clamp(value))} / ${max}`)
  nonisolated static func defaultValueText(_ value: Double, max: Double) -> String {
    let clamped = Swift.min(max, Swift.max(0, value.isFinite ? value : 0))
    return "\(jsNumber((clamped + 0.5).rounded(.down))) / \(jsNumber(max))"
  }

  /// JS 숫자 글자처럼 — 정수면 소수점 없이(8), 아니면 그대로(7.5)
  nonisolated static func jsNumber(_ n: Double) -> String {
    n == n.rounded() && abs(n) < 1e15 ? String(Int(n)) : String(n)
  }

  nonisolated static func barHeight(_ size: Size) -> CGFloat {
    switch size {
    case .sm: TenseigoSpace.s1
    case .md: TenseigoSpace.s2
    case .lg: TenseigoSpace.s3
    }
  }

  /// 고리 한 변과 선 굵기 — 웹 Progress 의 ring 표
  nonisolated static func ringMetrics(_ size: Size) -> (side: CGFloat, stroke: CGFloat) {
    switch size {
    case .sm: (TenseigoSpace.s6, 3) // tokens-only: 웹 Progress 고리 sm 선 굵기(토큰 없음)
    case .md: (TenseigoSpace.s12, 5) // tokens-only: 웹 Progress 고리 md 선 굵기(토큰 없음)
    case .lg: (72, 6) // tokens-only: 웹 Progress 고리 lg 크기 · 선 굵기(토큰 없음)
    }
  }

  /// 모를 때 고리에서 도는 호(둘레 비율) · 막대에서 흐르는 조각(폭 비율)
  nonisolated static let ringSegment: CGFloat = 0.3 // tokens-only: 웹 Progress 모름 고리의 호 길이
  nonisolated static let barSegment: CGFloat = 0.4 // tokens-only: 웹 Progress 모름 막대의 조각 폭(w-2/5)
  /// 동작 줄이기의 숨쉬기 바닥 — 웹 opacity [1, 0.4, 1]
  nonisolated static let reducedFloor = 0.4 // tokens-only: 웹 Progress 동작 줄이기 숨쉬기 값
  /// 기준 눈금 — 2pt textSubtle 선에 둘레 1pt surface 테(그래서 바탕 선은 4)
  nonisolated static let markLine: CGFloat = 2 // tokens-only: 웹 기준 눈금 선 굵기(Gauge 와 같다)
  nonisolated static let markHalo: CGFloat = 4 // tokens-only: 웹 기준 눈금 바탕 테 굵기
  /// 고리 · 반원 가운데 값 글이 큰 글자에서 줄어드는 하한 — 그림 크기가 고정이라 글이 넘치지 않게
  nonisolated static let centerMinScale: CGFloat = 0.5 // tokens-only: 고정 크기 그림 안 값 글의 축소 하한(TIndexBar 와 같은 값)

  /// 모를 때 막대 조각의 왼쪽 끝 자리(막대 폭 비율) — 웹 x: -100% → 250%(조각 폭 기준)
  nonisolated static func segmentStart(phase: CGFloat) -> CGFloat {
    -barSegment + phase * barSegment * 3.5
  }
}

/// 읽기 요소 하나(이름 · 값은 부르는 쪽이 붙인다). 막대가 4–12pt 로 얇아도 읽기 요소의 칸은 최소 44 — 누름에는 걸지 않는다
struct ProgressSemantics: ViewModifier {
  let label: String

  func body(content: Content) -> some View {
    content
      .contentShape(.accessibility, HitAreaShape())
      .accessibilityElement(children: .ignore)
      .accessibilityLabel(label)
  }
}

/// 꽉 찬 막대를 (ratio - 1) × 폭만큼 왼쪽으로 민 모양 — 값이 바뀌면 움직임으로 따라간다
private struct SlidBar: Shape {
  var ratio: Double
  var animatableData: Double {
    get { ratio }
    set { ratio = newValue }
  }

  func path(in rect: CGRect) -> Path {
    Capsule().path(in: rect.offsetBy(dx: (ratio - 1) * rect.width, dy: 0))
  }
}

/// 모를 때 흐르는 40% 조각의 모양 — phase 0 → 1 에 왼쪽 밖에서 오른쪽 밖으로. 동작 줄이기면 왼쪽에 머문다
private struct IndeterminateBar: Shape {
  let reduceMotion: Bool
  var phase: CGFloat = 0
  var animatableData: CGFloat {
    get { phase }
    set { phase = newValue }
  }

  func path(in rect: CGRect) -> Path {
    let start = reduceMotion ? 0 : TProgress.segmentStart(phase: phase)
    return Capsule().path(in: CGRect(x: rect.minX + start * rect.width, y: rect.minY, width: rect.width * TProgress.barSegment, height: rect.height))
  }
}

/// 1.4초(deliberate × 2)마다 흐른다. 동작 줄이기면 제자리에서 투명도가 숨 쉰다
private struct IndeterminateBarView: View {
  let reduceMotion: Bool
  let color: Color

  var body: some View {
    if reduceMotion {
      IndeterminateBar(reduceMotion: true).fill(color)
        .phaseAnimator([1, TProgress.reducedFloor]) { view, opacity in
          view.opacity(opacity)
        } animation: { _ in
          TenseigoEase.standard(TenseigoDuration.deliberate)
        }
    } else {
      FlowingBar(color: color)
    }
  }
}

/// 흐르는 조각 — 0 → 1 을 흐르고 0 으로 바로 돌아가기를 되풀이한다. 동작 줄이기를 껐다 켜면 새로 만들어져 0 부터 다시 흐른다
/// onAppear 의 repeatForever 는 그 순간 아직 자리 잡는 중인 폭 · 위치까지 영원히 되풀이해 막대와 이웃이 흔들린다 — 단계 움직임은 조각 모양에만 걸린다
private struct FlowingBar: View {
  let color: Color

  var body: some View {
    Color.clear.phaseAnimator([CGFloat(0), 1]) { _, phase in
      IndeterminateBar(reduceMotion: false, phase: phase).fill(color)
    } animation: { phase in
      // 처음 자리로는 바로 — nil 은 다음 단계로 넘어가지 않을 수 있어 길이 0 의 곡선으로(tenseigoPop 과 같다)
      phase == 1 ? TenseigoEase.standard(TenseigoDuration.deliberate * 2) : TenseigoEase.standard(0)
    }
  }
}

/// 모를 때 고리 — deliberate × 1.5 에 한 바퀴 일정한 속도로. 동작 줄이기면 돌지 않고 숨쉬기
private struct RingSpin: ViewModifier {
  let reduceMotion: Bool

  func body(content: Content) -> some View {
    if reduceMotion {
      content.phaseAnimator([1, TProgress.reducedFloor]) { view, opacity in
        view.opacity(opacity)
      } animation: { _ in
        TenseigoEase.standard(TenseigoDuration.deliberate)
      }
    } else {
      content.keyframeAnimator(initialValue: Angle.zero, repeating: true) { view, angle in
        view.rotationEffect(angle)
      } keyframes: { _ in
        LinearKeyframe(Angle.degrees(360), duration: TenseigoDuration.deliberate * 1.5)
      }
    }
  }
}

/// 고리 가운데 백분율 — md caption 600 · lg label
private struct RingText: ViewModifier {
  let size: TProgress.Size
  @Environment(\.tenseigo) private var ts

  func body(content: Content) -> some View {
    if size == .lg {
      content.tenseigoText(ts.type.label)
    } else {
      content.tenseigoText(ts.type.caption, weight: .semibold)
    }
  }
}

/// 막대의 기준 눈금 — 막대 위아래로 space.1 넘치는 2pt 선(둘레 1pt surface 테)
private struct BarMarks: View {
  let marks: [Double]
  @Environment(\.tenseigo) private var ts

  var body: some View {
    GeometryReader { geo in
      ForEach(marks, id: \.self) { k in
        Capsule().fill(ts.colors.textSubtle)
          .frame(width: TProgress.markLine, height: geo.size.height + TenseigoSpace.s1 * 2)
          .padding(TProgress.markLine / 2)
          .background(Capsule().fill(ts.colors.surface))
          .position(x: k * geo.size.width, y: geo.size.height / 2)
      }
    }
    .allowsHitTesting(false)
    .accessibilityHidden(true)
  }
}

/// 고리 위 반지름 방향 짧은 선 — 12시에서 시계 방향으로 ratio 만큼
struct RadialMark: Shape {
  let ratio: Double
  let inner: CGFloat
  let outer: CGFloat

  func path(in rect: CGRect) -> Path {
    let a = 2 * Double.pi * ratio
    let c = CGPoint(x: rect.midX, y: rect.midY)
    var p = Path()
    p.move(to: CGPoint(x: c.x + inner * sin(a), y: c.y - inner * cos(a)))
    p.addLine(to: CGPoint(x: c.x + outer * sin(a), y: c.y - outer * cos(a)))
    return p
  }
}
