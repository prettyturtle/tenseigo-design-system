import SwiftUI

/// 별점 — 1 ~ max(기본 5) 개 중 고르거나(`value: $stars`), 평균처럼 보여 주기만(`value: 4.3` — 반 별까지) 한다.
/// 고르는 별은 하나하나가 44 누름 칸이고, 읽기 프로그램에서는 별점 하나로 읽고 위아래로 쓸어 바꾼다. 한 번 고르면 0 으로 되돌리지 않는다. 비활성은 `.disabled(true)`.
public struct TRating: View {
  /// 별 그림 크기 — sm 16 · md 24. 고르는 별의 누름 칸은 늘 44
  public enum Size: Sendable {
    case sm, md
  }

  private let label: String
  private let binding: Binding<Int>?
  private let shownValue: Double
  private let max: Int
  private let size: Size
  @State private var tick = 0
  @Environment(\.tenseigo) private var ts
  @Environment(\.isEnabled) private var isEnabled

  /// 고르는 별점 — 0 은 아직 안 고름
  public init(_ label: String, value: Binding<Int>, max: Int = 5, size: Size = .md) {
    self.label = label
    binding = value
    shownValue = 0
    self.max = max
    self.size = size
  }

  /// 보여 주기만 하는 별점(평균 평가) — 소수는 가까운 0.5 로 맞춰 반 별까지 그리고, 그림 하나로 읽는다
  public init(_ label: String, value: Double, max: Int = 5, size: Size = .md) {
    self.label = label
    binding = nil
    shownValue = value
    self.max = max
    self.size = size
  }

  public var body: some View {
    let side = size == .sm ? TenseigoIcon.sizeSm : TenseigoIcon.sizeLg
    if let binding {
      let checked = Self.checked(binding.wrappedValue, max: max)
      // hako-debt: 별마다 Tab 이 멈춘다(웹은 고른 별 하나만 Tab 멈춤 · 화살표로 옮김). Button 에 .focusable(false) 가 키보드 포커스를 확실히 빼는지 확인되면 고른 별만 남기고 화살표로 포커스를 옮긴다
      HStack(spacing: 0) {
        ForEach(0..<Swift.max(0, max), id: \.self) { i in
          Button {
            select(i + 1)
          } label: {
            RatingStar(fill: i < checked ? 1 : 0, side: side)
              .frame(width: TenseigoSize.touch, height: TenseigoSize.touch)
              .contentShape(Circle())
          }
          .buttonStyle(TPressStyle(.icon, shape: Circle()))
          .tenseigoFocusRing(cornerRadius: TenseigoRadius.full)
        }
      }
      // 웹 opacity 처럼 한 장으로 흐리게 — 겹친 면 · 선이 서로 비쳐 보이지 않게
      .compositingGroup()
      .opacity(isEnabled ? 1 : TenseigoState.disabled)
      .onKeyPress(keys: SliderMath.keys) { press in
        guard isEnabled, let key = SliderMath.Key(press.key), let n = Self.keyTarget(key, value: checked, max: max) else { return .ignored }
        select(n)
        return .handled
      }
      .tenseigoHaptic(.selection, trigger: tick)
      // hako-debt: 꺼진 별점이 VoiceOver 에서 「흐리게 표시됨」으로 읽히는지 실기로 확인하지 못했다. 안 읽히면 값 뒤에 꺼짐 안내를 붙인다(TSlider 와 같이)
      .accessibilityElement(children: .ignore)
      .accessibilityLabel(label)
      .accessibilityValue(checked > 0 ? TenseigoMessages.fill(ts.messages.ui.ratingStar, ["n": checked]) : "")
      .accessibilityAdjustableAction { direction in
        guard isEnabled else { return }
        let key: SliderMath.Key? =
          switch direction {
          case .increment: .up
          case .decrement: .down
          @unknown default: nil
          }
        if let key, let n = Self.keyTarget(key, value: checked, max: max) { select(n) }
      }
    } else {
      HStack(spacing: TenseigoSpace.s1) {
        ForEach(0..<Swift.max(0, max), id: \.self) { i in
          RatingStar(fill: Self.starFill(shownValue, index: i), side: side)
        }
      }
      .accessibilityElement(children: .ignore)
      .accessibilityLabel(Self.readOnlyLabel(template: ts.messages.ui.ratingOf, label: label, value: shownValue, max: max))
      .accessibilityAddTraits(.isImage)
    }
  }

  private func select(_ n: Int) {
    guard let binding, n != Self.checked(binding.wrappedValue, max: max) else { return }
    binding.wrappedValue = n
    tick += 1
  }

  // MARK: - 화면과 테스트가 같이 쓰는 규칙

  /// 고른 별 수 — 0 ~ max 안으로
  nonisolated static func checked(_ value: Int, max: Int) -> Int {
    Swift.min(Swift.max(0, max), Swift.max(0, value))
  }

  /// 보여 줄 값 — 0 ~ max 안에서 가까운 0.5
  nonisolated static func shown(_ value: Double, max: Int) -> Double {
    guard value.isFinite else { return 0 }
    return (Swift.min(Double(max), Swift.max(0, value)) * 2).rounded() / 2
  }

  /// i 번째 별(0부터)을 얼마나 채우나 — 값을 가까운 0.5 로 맞춘 뒤 1 · 0.5 · 0(웹 starFill 과 같다)
  nonisolated static func starFill(_ value: Double, index i: Int) -> Double {
    let v = value.isFinite ? (Swift.max(0, value) * 2).rounded() / 2 : 0
    return v >= Double(i + 1) ? 1 : v >= Double(i) + 0.5 ? 0.5 : 0
  }

  /// 라디오 묶음 키 — 올림 · 내림은 1 ~ max 에서 멈춘다, Home · End 1점 · 만점. 안 골랐으면(0) 화살표는 첫 별. PageUp · PageDown 은 받지 않는다
  nonisolated static func keyTarget(_ key: SliderMath.Key, value: Int, max: Int) -> Int? {
    guard max >= 1 else { return nil }
    switch key {
    case .up: return value < 1 ? 1 : Swift.min(max, value + 1)
    case .down: return value < 1 ? 1 : Swift.max(1, value - 1)
    case .home: return 1
    case .end: return max
    case .pageUp, .pageDown: return nil
    }
  }

  /// 읽기 전용 이름 — 「평균 평가 — 5점 만점에 3.5점」
  nonisolated static func readOnlyLabel(template: String, label: String, value: Double, max: Int) -> String {
    TenseigoMessages.fill(template, ["label": label, "max": max, "n": SliderMath.plain(shown(value, max: max))])
  }
}

/// 별 하나 — 채운 별은 accentStrong 면, 빈 별은 textSubtle 선(색만으로 나누지 않는다). 반 별은 빈 별 위에 채운 별 왼쪽 반을 겹친다
struct RatingStar: View {
  let fill: Double
  let side: CGFloat
  @Environment(\.tenseigo) private var ts

  var body: some View {
    let line = StrokeStyle(lineWidth: TenseigoIcon.stroke * side / 24, lineCap: .round, lineJoin: .round)
    let full = fill >= 1
    ZStack(alignment: .leading) {
      StarShape().fill(full ? ts.colors.accentStrong : .clear)
      StarShape().stroke(full ? ts.colors.accentStrong : ts.colors.textSubtle, style: line)
      if fill > 0, !full {
        ZStack {
          StarShape().fill(ts.colors.accentStrong)
          StarShape().stroke(ts.colors.accentStrong, style: line)
        }
        .mask(alignment: .leading) { Rectangle().frame(width: side / 2) }
      }
    }
    .animation(TenseigoEase.standard(TenseigoDuration.fast), value: fill)
    .frame(width: side, height: side)
    .accessibilityHidden(true)
  }
}

/// lucide star 경로를 그릴 칸 크기에 맞춘 모양(24 격자)
struct StarShape: Shape {
  func path(in rect: CGRect) -> Path {
    TIconGlyph.of(.star).stroke.applying(CGAffineTransform(translationX: rect.minX, y: rect.minY).scaledBy(x: rect.width / 24, y: rect.height / 24))
  }
}
