import SwiftUI

/// 반원 게이지 — 범위 안의 값(점수 · 정확도 · 사용량)을 왼쪽에서 오른쪽으로 채운다. 양 끝 아래에 최소 · 최대, 원하면 기준 눈금.
/// 바뀔 때 gentle 스프링으로 따라가고(동작 줄이기는 짧은 페이드 길이), 바탕은 surface2. 얼마나 끝났는지(진행)는 TProgress 를 쓴다.
public struct TGauge: View {
  /// 폭 96 · 160 · 224, 선 8 · 12 · 16
  public enum Size: Sendable, CaseIterable {
    case sm, md, lg
  }

  /// accent 기본(accentStrong) · 그 밖은 상태 색 — 좋음 · 나쁨은 색만이 아니라 valueText 에도 글로 적는다
  public enum Tone: Sendable, CaseIterable {
    case accent, success, warning, danger
  }

  private let value: Double
  private let range: ClosedRange<Double>
  private let label: String
  private let valueText: String?
  private let showValue: Bool
  private let minLabel: String?
  private let maxLabel: String?
  private let showRange: Bool
  private let thresholds: [Double]
  private let tone: Tone
  private let size: Size
  private let center: AnyView?
  @Environment(\.tenseigo) private var ts

  /// `label` 은 읽어 주는 이름(반드시), `valueText` 는 읽어 주는 값이자 가운데 글자(기본은 숫자 그대로, 예: 「72점」).
  /// `minLabel` · `maxLabel` 은 양 끝 아래 글자(기본 범위의 숫자), `showRange: false` 면 숨긴다
  public init(value: Double, in range: ClosedRange<Double> = 0...100, label: String, valueText: String? = nil, showValue: Bool = true, minLabel: String? = nil, maxLabel: String? = nil, showRange: Bool = true, thresholds: [Double] = [], tone: Tone = .accent, size: Size = .md) {
    self.init(value: value, range: range, label: label, valueText: valueText, showValue: showValue, minLabel: minLabel, maxLabel: maxLabel, showRange: showRange, thresholds: thresholds, tone: tone, size: size, center: nil)
  }

  /// 가운데 자리를 바꾼다(기본은 valueText)
  public init(value: Double, in range: ClosedRange<Double> = 0...100, label: String, valueText: String? = nil, minLabel: String? = nil, maxLabel: String? = nil, showRange: Bool = true, thresholds: [Double] = [], tone: Tone = .accent, size: Size = .md, @ViewBuilder center: () -> some View) {
    self.init(value: value, range: range, label: label, valueText: valueText, showValue: true, minLabel: minLabel, maxLabel: maxLabel, showRange: showRange, thresholds: thresholds, tone: tone, size: size, center: AnyView(center()))
  }

  private init(value: Double, range: ClosedRange<Double>, label: String, valueText: String?, showValue: Bool, minLabel: String?, maxLabel: String?, showRange: Bool, thresholds: [Double], tone: Tone, size: Size, center: AnyView?) {
    self.value = value
    self.range = range
    self.label = label
    self.valueText = valueText
    self.showValue = showValue
    self.minLabel = minLabel
    self.maxLabel = maxLabel
    self.showRange = showRange
    self.thresholds = thresholds
    self.tone = tone
    self.size = size
    self.center = center
  }

  public var body: some View {
    let m = Self.metrics(size)
    let ratio = Self.ratio(value, in: range)
    let text = valueText ?? TProgress.jsNumber(Self.clamped(value, in: range))
    let height = m.side / 2 + m.stroke / 2
    let radius = (m.side - m.stroke) / 2
    let follow = ts.reduceMotion ? TenseigoEase.standard(TenseigoDuration.fast) : ts.springs.gentle
    VStack(spacing: TenseigoSpace.s1) {
      ZStack(alignment: .bottom) {
        GaugeArc(radius: radius)
          .stroke(ts.colors.surface2, style: StrokeStyle(lineWidth: m.stroke, lineCap: .round))
        GaugeArc(radius: radius)
          .trim(from: 0, to: ratio)
          .stroke(color, style: StrokeStyle(lineWidth: m.stroke, lineCap: .round))
          // 0 이면 둥근 끝 점이 남지 않게 숨긴다
          .opacity(ratio > 0 ? 1 : 0)
          .animation(follow, value: ratio)
        ForEach(Self.ticks(thresholds, in: range), id: \.self) { t in
          let k = Self.ratio(t, in: range)
          GaugeTick(ratio: k, radius: radius, inner: radius - m.stroke / 2, outer: radius + m.stroke / 2 + m.stroke / 3)
            .stroke(ts.colors.surface, style: StrokeStyle(lineWidth: TProgress.markHalo, lineCap: .round))
          GaugeTick(ratio: k, radius: radius, inner: radius - m.stroke / 2, outer: radius + m.stroke / 2 + m.stroke / 3)
            .stroke(ts.colors.textSubtle, style: StrokeStyle(lineWidth: TProgress.markLine, lineCap: .round))
        }
        if let center {
          center
        } else if showValue {
          // 반원 크기는 고정이라 큰 글자에서는 값 글이 반원 안에 맞게 줄어든다(잘리지 않게)
          Text(text).monospacedDigit().modifier(GaugeValueText(size: size)).foregroundStyle(ts.colors.text)
            .lineLimit(1)
            .minimumScaleFactor(TProgress.centerMinScale)
        }
      }
      .frame(width: m.side, height: height)
      if showRange {
        HStack(spacing: TenseigoSpace.s2) {
          Text(minLabel ?? TProgress.jsNumber(range.lowerBound))
          Spacer(minLength: 0)
          Text(maxLabel ?? TProgress.jsNumber(range.upperBound))
        }
        .monospacedDigit()
        .tenseigoText(ts.type.caption)
        .foregroundStyle(ts.colors.textSubtle)
      }
    }
    .frame(width: m.side)
    // 반원 · 눈금 · 글자는 장식 — 같은 뜻을 이름 · 값으로 읽는다(웹 role=meter)
    .accessibilityElement(children: .ignore)
    .accessibilityLabel(label)
    .accessibilityValue(text)
  }

  private var color: Color {
    switch tone {
    case .accent: ts.colors.accentStrong
    case .success: ts.colors.success
    case .warning: ts.colors.warning
    case .danger: ts.colors.danger
    }
  }

  /// 기준 눈금 값 — 범위 안 값만, 같은 값은 하나로(ForEach 의 id 가 겹치지 않게)
  nonisolated static func ticks(_ thresholds: [Double], in range: ClosedRange<Double>) -> [Double] {
    Array(Set(thresholds.filter(range.contains))).sorted()
  }

  /// value 가 범위의 어디쯤인지 0–1. 범위가 없거나 숫자가 아니면 0 — 웹 `gaugeRatio`
  nonisolated static func ratio(_ value: Double, in range: ClosedRange<Double>) -> Double {
    let span = range.upperBound - range.lowerBound
    guard span > 0, value.isFinite, span.isFinite else { return 0 }
    return Swift.min(1, Swift.max(0, (value - range.lowerBound) / span))
  }

  nonisolated static func clamped(_ value: Double, in range: ClosedRange<Double>) -> Double {
    Swift.min(range.upperBound, Swift.max(range.lowerBound, value))
  }

  /// 반원 위의 점 — 0 은 왼쪽 끝, 0.5 는 맨 위, 1 은 오른쪽 끝(y 는 아래로) — 웹 `gaugePoint`
  nonisolated static func point(_ ratio: Double, cx: CGFloat, cy: CGFloat, r: CGFloat) -> CGPoint {
    let a = Double.pi * ratio
    return CGPoint(x: cx - r * cos(a), y: cy - r * sin(a))
  }

  /// 한 변(폭)과 선 굵기 — 웹 Gauge 의 px 표
  nonisolated static func metrics(_ size: Size) -> (side: CGFloat, stroke: CGFloat) {
    switch size {
    case .sm: (96, TenseigoSpace.s2) // tokens-only: 웹 Gauge sm 폭(토큰 없음)
    case .md: (160, TenseigoSpace.s3) // tokens-only: 웹 Gauge md 폭(토큰 없음)
    case .lg: (224, TenseigoSpace.s4) // tokens-only: 웹 Gauge lg 폭(토큰 없음)
    }
  }
}

/// 왼쪽 끝에서 맨 위를 지나 오른쪽 끝까지의 반원 — 바닥(중심)은 칸 아래에서 선 굵기의 절반 위
private struct GaugeArc: Shape {
  let radius: CGFloat

  func path(in rect: CGRect) -> Path {
    let cx = rect.midX
    let cy = rect.maxY - (rect.width / 2 - radius)
    var p = Path()
    // 각도가 커지는 쪽(y 가 아래인 좌표에서 화면 시계 방향) — 180° 왼쪽 → 270° 위 → 360° 오른쪽
    p.addArc(center: CGPoint(x: cx, y: cy), radius: radius, startAngle: .degrees(180), endAngle: .degrees(360), clockwise: false)
    return p
  }
}

/// 기준 눈금 — 길 안쪽 끝에서 바깥으로 조금 넘게
private struct GaugeTick: Shape {
  let ratio: Double
  let radius: CGFloat
  let inner: CGFloat
  let outer: CGFloat

  func path(in rect: CGRect) -> Path {
    let cx = rect.midX
    let cy = rect.maxY - (rect.width / 2 - radius)
    var p = Path()
    p.move(to: TGauge.point(ratio, cx: cx, cy: cy, r: inner))
    p.addLine(to: TGauge.point(ratio, cx: cx, cy: cy, r: outer))
    return p
  }
}

/// 가운데 값 — sm label · md headline · lg title
private struct GaugeValueText: ViewModifier {
  let size: TGauge.Size
  @Environment(\.tenseigo) private var ts

  func body(content: Content) -> some View {
    switch size {
    case .sm: content.tenseigoText(ts.type.label)
    case .md: content.tenseigoText(ts.type.headline)
    case .lg: content.tenseigoText(ts.type.title)
    }
  }
}
