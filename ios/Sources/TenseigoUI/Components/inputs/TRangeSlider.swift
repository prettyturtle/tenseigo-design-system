import SwiftUI

/// 범위 고르기 — 손잡이 둘로 작은 값 ~ 큰 값을 고른다. 길 · 손잡이 모양은 TSlider 와 같고, 손잡이는 서로 넘어가지 않는다.
/// 길 아무 곳이나 누르면 가까운 손잡이가 그리로 간다. 가로 끌기만 잡고 세로 끌기는 바깥 스크롤로. 손잡이마다 「<라벨> 최소 · 최대」로 읽고 위아래로 쓸어 바꾼다. 비활성은 `.disabled(true)`.
public struct TRangeSlider: View {
  private let label: String
  private let value: Binding<ClosedRange<Double>>
  private let bounds: SliderMath.Bounds
  private let minDistance: Double
  private let bigStep: Double
  private let format: (Double) -> String
  private let hideLabel: Bool
  private let hideValue: Bool
  /// 끄는 손잡이(0 작은 쪽 · 1 큰 쪽) — 손을 떼거나 끌기가 끊기면 비운다
  @State private var dragging: Int?
  @State private var tick = 0
  @Environment(\.tenseigo) private var ts
  @Environment(\.isEnabled) private var isEnabled

  /// `minDistance` 는 두 손잡이 사이 최소 간격(0 이면 겹칠 수 있다), `bigStep` 은 PageUp · PageDown 한 번의 폭(기본 범위의 1/10)
  public init(_ label: String, value: Binding<ClosedRange<Double>>, min: Double = 0, max: Double = 100, step: Double = 1, minDistance: Double = 0, bigStep: Double? = nil, format: ((Double) -> String)? = nil, hideLabel: Bool = false, hideValue: Bool = false) {
    self.label = label
    self.value = value
    bounds = SliderMath.Bounds(min: min, max: max, step: step)
    self.minDistance = minDistance
    self.bigStep = bigStep ?? SliderMath.bigStep(bounds)
    self.format = format ?? SliderMath.plain
    self.hideLabel = hideLabel
    self.hideValue = hideValue
  }

  public var body: some View {
    let range = value.wrappedValue
    let ends = [range.lowerBound, range.upperBound]
    let ui = ts.messages.ui
    VStack(alignment: .leading, spacing: TenseigoSpace.s1) {
      // 손잡이마다 값을 읽어 주므로 이 줄은 눈으로만 본다(라벨은 묶음 이름으로 읽는다)
      SliderHeader(label: label, value: TenseigoMessages.fill(ui.rangeSliderValue, ["from": format(range.lowerBound), "to": format(range.upperBound)]), hideLabel: hideLabel, hideValue: hideValue)
        .accessibilityHidden(true)
      GeometryReader { g in
        let thumb = TenseigoComponent.Slider.thumb
        let xs = ends.map { SliderMath.thumbCenter(SliderMath.fraction($0, bounds), width: g.size.width, thumb: thumb) }
        ZStack {
          SliderTrack(from: xs[0], to: xs[1])
          ForEach(0..<2, id: \.self) { i in
            SliderThumb(pressed: dragging == i)
              .focusable(isEnabled)
              .tenseigoFocusRing(cornerRadius: TenseigoRadius.full)
              .onKeyPress(keys: SliderMath.keys) { press in
                guard isEnabled, let key = SliderMath.Key(press.key) else { return .ignored }
                move(i, to: SliderMath.target(key, current: ends[i], bounds, bigStep: bigStep))
                return .handled
              }
              // 읽기 수식어는 자리 잡기(.position) 앞에 — 뒤에 걸면 읽기 영역이 길 전체가 된다
              .accessibilityElement()
              .accessibilityLabel(TenseigoMessages.fill(i == 0 ? ui.rangeSliderMin : ui.rangeSliderMax, ["label": label]))
              .accessibilityValue(format(ends[i]))
              .accessibilityAdjustableAction { direction in
                guard isEnabled else { return }
                switch direction {
                case .increment: move(i, to: ends[i] + bounds.step)
                case .decrement: move(i, to: ends[i] - bounds.step)
                @unknown default: break
                }
              }
              .position(x: xs[i], y: g.size.height / 2)
              // 끄는 손잡이가 다른 손잡이 위로
              .zIndex(dragging == i ? 1 : 0)
          }
        }
        .contentShape(Rectangle())
        #if os(iOS)
        // 누르는 순간 가까운 손잡이를 키운다(끌기는 조금 움직인 뒤에 시작하므로 따로) — 세로 스크롤을 막지 않고, 스크롤이 시작되면 원래 크기로
        .gesture(TouchDown { down, at in dragging = down && isEnabled ? nearest(at.x, width: g.size.width) : nil })
        // 세로 끌기는 바깥 스크롤에 넘긴다(웹 touch-action: pan-y) — 손잡이는 끌기를 시작한 자리에서 가까운 쪽
        .gesture(HorizontalDrag { start, at in
          // UIKit 끌기는 .disabled 가 막는지 장담할 수 없어 직접 본다
          guard isEnabled else { return }
          let which = dragging ?? nearest(start.x, width: g.size.width)
          dragging = which
          move(which, to: SliderMath.value(atX: at.x, width: g.size.width, thumb: thumb, bounds))
        } onEnd: {
          dragging = nil
        })
        .gesture(SpatialTapGesture().onEnded { e in
          guard isEnabled else { return }
          move(nearest(e.location.x, width: g.size.width), to: SliderMath.value(atX: e.location.x, width: g.size.width, thumb: thumb, bounds))
        })
        #else
        // 맥은 손가락 스크롤과 겹치지 않는다 — 누르는 순간부터 가까운 손잡이를 끈다
        .gesture(
          DragGesture(minimumDistance: 0)
            .onChanged { d in
              let which = dragging ?? nearest(d.startLocation.x, width: g.size.width)
              dragging = which
              move(which, to: SliderMath.value(atX: d.location.x, width: g.size.width, thumb: thumb, bounds))
            }
            .onEnded { _ in dragging = nil }
        )
        #endif
      }
      .frame(height: TenseigoSize.touch)
    }
    // 웹 opacity 처럼 한 장으로 흐리게 — 겹친 면 · 선이 서로 비쳐 보이지 않게
    .compositingGroup()
    .opacity(isEnabled ? 1 : TenseigoState.disabled)
    .tenseigoHaptic(.selection, trigger: tick)
    .accessibilityElement(children: .contain)
    .accessibilityLabel(label)
  }

  private func nearest(_ x: CGFloat, width: CGFloat) -> Int {
    let r = value.wrappedValue
    return Self.nearestThumb(SliderMath.value(atX: x, width: width, thumb: TenseigoComponent.Slider.thumb, bounds), lower: r.lowerBound, upper: r.upperBound, bounds)
  }

  /// 손잡이 하나를 옮기고, 값이 바뀌었을 때 진동한다(촘촘한 칸은 양 끝에서만)
  private func move(_ which: Int, to target: Double) {
    let r = value.wrappedValue
    let next = Self.moveThumb(lower: r.lowerBound, upper: r.upperBound, which: which, to: target, bounds, minDistance: minDistance)
    guard next != r else { return }
    value.wrappedValue = next
    if SliderMath.ticks(at: which == 0 ? next.lowerBound : next.upperBound, bounds) { tick += 1 }
  }

  /// 손잡이 하나를 옮긴다 — 칸에 맞추고, 다른 손잡이를 넘지 않고 minDistance 만큼 떨어져 있다(웹 moveThumb 과 같다)
  nonisolated static func moveThumb(lower: Double, upper: Double, which: Int, to target: Double, _ b: SliderMath.Bounds, minDistance d: Double) -> ClosedRange<Double> {
    let v = SliderMath.snap(target, b)
    if which == 0 {
      let lo = max(b.min, min(v, upper - d))
      return min(lo, upper)...upper
    }
    let hi = min(b.max, max(v, lower + d))
    return lower...max(hi, lower)
  }

  /// 누른 값에서 가까운 손잡이. 두 손잡이가 겹쳐 있으면 누른 쪽 방향의 손잡이 — 단 범위 끝에서 겹치면 움직일 수 있는 쪽(최댓값은 작은 쪽, 최솟값은 큰 쪽). 웹 nearestThumb 과 같다
  nonisolated static func nearestThumb(_ v: Double, lower: Double, upper: Double, _ b: SliderMath.Bounds) -> Int {
    if lower == upper {
      if lower >= b.max { return 0 }
      if lower <= b.min { return 1 }
      return v < lower ? 0 : 1
    }
    return abs(v - lower) <= abs(v - upper) ? 0 : 1
  }
}
