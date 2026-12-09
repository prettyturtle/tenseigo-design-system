import SwiftUI

/// 레이더 그래프의 계열 하나 — 범례 · 값 목록에 쓰는 이름과, 축과 같은 순서의 값
public struct TRadarSeries: Sendable, Hashable {
  public let name: String
  public let values: [Double]

  public init(name: String, values: [Double]) {
    self.name = name
    self.values = values
  }
}

/// 거미줄(레이더) 그래프 — 항목별 고르기(듣기 · 말하기 · 읽기 · 쓰기)를 한눈에. 축 3~8개, 계열 1~2개(둘째는 점선 — 지난 기간과 견주기).
/// 그림은 장식이고 같은 값을 읽기 프로그램에 항목마다 읽어 준다(오디오 그래프로도). 움직임 없음.
public struct TRadarChart: View {
  private let axes: [String]
  private let series: [TRadarSeries]
  private let max: Double
  private let rings: Int?
  private let size: CGFloat
  private let label: String?
  private let legend: Bool
  private let format: (Double) -> String
  @Environment(\.tenseigo) private var ts

  /// `max` 는 바깥 고리의 값(0..max 밖은 잘라 낸다), `rings` 는 눈금 고리 수(기본: 정수 max 가 10 이하면 max, 아니면 4),
  /// `size` 는 한 변(축 이름 자리 포함 — 부모가 좁으면 비율대로 줄어든다), `format` 은 읽어 주는 값 글자
  public init(axes: [String], series: [TRadarSeries], max: Double, rings: Int? = nil, size: CGFloat = TRadarChart.defaultSize, label: String? = nil, legend: Bool = true, format: ((Double) -> String)? = nil) {
    self.axes = axes
    self.series = series
    self.max = max
    self.rings = rings
    self.size = size
    self.label = label
    self.legend = legend
    self.format = format ?? { SliderMath.plain($0) }
  }

  /// 기본 한 변 — 웹과 같은 280(space.16 × 4 + space.6)
  public static var defaultSize: CGFloat { TenseigoSpace.s16 * 4 + TenseigoSpace.s6 }

  public var body: some View {
    let shown = Array(series.prefix(2))
    let name = label ?? ts.messages.ui.radarLabel
    VStack(spacing: TenseigoSpace.s3) {
      if axes.count >= 3, max > 0 {
        chart(shown)
          .frame(maxWidth: size, maxHeight: size)
          .aspectRatio(1, contentMode: .fit)
          .accessibilityHidden(true)
      }
      if legend, shown.count > 1 {
        HStack(spacing: TenseigoSpace.s4) {
          ForEach(Array(shown.enumerated()), id: \.offset) { i, s in
            HStack(spacing: TenseigoSpace.s2) {
              SeriesSwatch(dashed: i == 1, color: Self.stroke(i, ts.colors))
              Text(s.name).tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted)
            }
          }
        }
        .accessibilityHidden(true)
      }
    }
    // 그림 대신 항목마다 값을 읽는다 — 웹의 보이지 않는 표와 같은 내용
    .accessibilityElement(children: .ignore)
    .accessibilityLabel(name)
    .accessibilityValue(Self.spokenValues(axes: axes, series: shown, format: format))
    .accessibilityChartDescriptor(RadarDescriptor(title: name, axisTitle: ts.messages.ui.radarAxis, axes: axes, series: shown, max: max))
  }

  private func chart(_ shown: [TRadarSeries]) -> some View {
    GeometryReader { g in
      let side = Swift.min(g.size.width, g.size.height)
      // 축 이름 자리 — 웹 PAD 48 을 한 변 280 에 대한 비율로
      let pad = side * Self.padRatio
      let r = side / 2 - pad
      let c = CGPoint(x: g.size.width / 2, y: g.size.height / 2)
      let n = axes.count
      ZStack {
        Canvas { ctx, _ in
          for v in Self.rings(max: max, rings: rings) {
            ctx.stroke(Self.polygon(Array(repeating: v, count: n), max: max, radius: r, center: c), with: .color(ts.colors.border), lineWidth: 1)
          }
          for i in 0..<n {
            var spoke = Path()
            spoke.move(to: c)
            spoke.addLine(to: Self.point(i, of: n, ratio: 1, radius: r, center: c))
            ctx.stroke(spoke, with: .color(ts.colors.border), lineWidth: 1)
          }
          for (si, s) in shown.enumerated() {
            let values = (0..<n).map { s.values.indices.contains($0) ? s.values[$0] : 0 }
            let shape = Self.polygon(values, max: max, radius: r, center: c)
            let color = Self.stroke(si, ts.colors)
            if si == 0 { ctx.fill(shape, with: .color(color.opacity(TenseigoState.dimmed))) }
            ctx.stroke(shape, with: .color(color), style: StrokeStyle(lineWidth: Self.seriesLine, lineJoin: .round, dash: si == 1 ? Self.dash : []))
          }
        }
        ForEach(Array(axes.enumerated()), id: \.offset) { i, a in
          let p = Self.point(i, of: n, ratio: 1, radius: r + TenseigoSpace.s3, center: c)
          // 축 끝 점에 크기 0 틀을 두고 글자를 그 바깥쪽으로 붙인다(웹 textAnchor start · middle · end) — 글자 폭을 재지 않는다
          Color.clear.frame(width: 0, height: 0)
            .overlay(alignment: Self.anchor(p.x - c.x)) {
              Text(a).tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted).fixedSize()
            }
            .position(p)
        }
      }
    }
  }

  // MARK: - 화면과 테스트가 같이 쓰는 규칙

  /// 축 이름 자리 — 웹 PAD 48 / 한 변 280
  nonisolated static let padRatio: CGFloat = 48 / 280 // tokens-only: 웹 RadarChart 의 PAD(축 이름 자리) 비율
  nonisolated static let seriesLine: CGFloat = 2 // tokens-only: 웹 계열 선 굵기 strokeWidth 2
  nonisolated static let dash: [CGFloat] = [4, 3] // tokens-only: 웹 둘째 계열 점선 4 3

  /// 첫째는 accent, 둘째는 textSubtle(점선) — 색만으로 가르지 않는다
  nonisolated static func stroke(_ index: Int, _ c: TenseigoColors) -> Color {
    index == 0 ? c.accent : c.textSubtle
  }

  /// index 번째 축(count 개 중)에서 중심으로부터 ratio(0..1) 만큼 떨어진 점. 첫 축은 위, 시계 방향(웹 radarPoint 와 같다)
  nonisolated static func point(_ index: Int, of count: Int, ratio: Double, radius: CGFloat, center: CGPoint) -> CGPoint {
    let a = -Double.pi / 2 + Double(index) * 2 * Double.pi / Double(Swift.max(1, count))
    return CGPoint(x: center.x + cos(a) * radius * ratio, y: center.y + sin(a) * radius * ratio)
  }

  /// 값들을 다각형으로 — 0..max 밖은 잘라 내고, 숫자가 아니면 0
  nonisolated static func polygon(_ values: [Double], max: Double, radius: CGFloat, center: CGPoint) -> Path {
    var p = Path()
    for (i, v) in values.enumerated() {
      let ratio = max > 0 && v.isFinite ? Swift.min(1, Swift.max(0, v / max)) : 0
      let pt = point(i, of: values.count, ratio: ratio, radius: radius, center: center)
      if i == 0 { p.move(to: pt) } else { p.addLine(to: pt) }
    }
    p.closeSubpath()
    return p
  }

  /// 눈금 고리의 값 — 정수 max 가 10 이하면 한 칸씩(5단계 성적이면 1~5), 아니면 rings 칸(기본 4)(웹 radarRings 와 같다)
  nonisolated static func rings(max: Double, rings: Int?) -> [Double] {
    let n = rings ?? (max == max.rounded() && max > 0 && max <= 10 ? Int(max) : 4)
    return (0..<Swift.max(0, n)).map { (max * Double($0 + 1) / Double(n) * 10).rounded() / 10 }
  }

  /// 축 이름이 붙는 쪽 — 오른쪽 축은 글자가 오른쪽으로(start), 왼쪽 축은 왼쪽으로(end), 위아래 가운데 축은 가운데(웹 textAnchor 와 같다)
  nonisolated static func anchor(_ dx: CGFloat) -> Alignment {
    abs(dx) < 1 ? .center : dx > 0 ? .leading : .trailing
  }

  /// 「듣기 5, 4 · 말하기 4, 3 …」 — 항목마다 계열 값
  nonisolated static func spokenValues(axes: [String], series: [TRadarSeries], format: (Double) -> String) -> String {
    axes.enumerated().map { i, a in
      let vs = series.map { s in (series.count > 1 ? "\(s.name) " : "") + format(s.values.indices.contains(i) ? s.values[i] : 0) }
      return "\(a) \(vs.joined(separator: ", "))"
    }.joined(separator: " · ")
  }
}

/// 범례 한 칸 — 계열 선(둘째는 점선)
private struct SeriesSwatch: View {
  let dashed: Bool
  let color: Color

  var body: some View {
    Canvas { ctx, size in
      var line = Path()
      line.move(to: CGPoint(x: 0, y: size.height / 2))
      line.addLine(to: CGPoint(x: size.width, y: size.height / 2))
      ctx.stroke(line, with: .color(color), style: StrokeStyle(lineWidth: TRadarChart.seriesLine, dash: dashed ? TRadarChart.dash : []))
    }
    .frame(width: TenseigoSpace.s4, height: TenseigoSpace.s2)
  }
}

/// 오디오 그래프 · 그래프 설명 — 항목(범주 축) × 값(0..max)
struct RadarDescriptor: AXChartDescriptorRepresentable {
  let title: String
  let axisTitle: String
  let axes: [String]
  let series: [TRadarSeries]
  let max: Double

  /// 값 축의 끝 — 유한한 양수가 아니면 1(NaN 이면 0...nan 범위가 크래시한다)
  nonisolated static func axisTop(_ max: Double) -> Double { max.isFinite && max > 0 ? max : 1 }

  func makeChartDescriptor() -> AXChartDescriptor {
    let x = AXCategoricalDataAxisDescriptor(title: axisTitle, categoryOrder: axes)
    // 화면 읽기가 메인 밖에서 부를 수 있어 격리 없는 클로저로 — 앱이 넘긴 format 대신 보통 숫자 글자
    let y = AXNumericDataAxisDescriptor(title: "", range: 0...Self.axisTop(max), gridlinePositions: []) { @Sendable v in SliderMath.plain(v) }
    let data = series.map { s in
      AXDataSeriesDescriptor(name: s.name, isContinuous: false, dataPoints: axes.enumerated().map { i, a in
        AXDataPoint(x: a, y: s.values.indices.contains(i) ? s.values[i] : 0)
      })
    }
    return AXChartDescriptor(title: title, summary: nil, xAxis: x, yAxis: y, additionalAxes: [], series: data)
  }
}
