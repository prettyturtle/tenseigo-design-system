import SwiftUI

/// 칩 — 선택 칩(고르면 체크) · 필터 칩(고르면 채워짐, 개수). 골라도 바깥 너비가 변하지 않는다.
/// 고름은 `selected: $on` 으로 제어하거나 `defaultSelected:` 로 칩이 스스로 들고 있게 한다. 비활성은 `.disabled(true)`.
public struct TChip: View {
  /// 선택 칩(고르면 accentSoft + 체크) · 필터 칩(고르면 color.text 로 채움)
  public enum Variant: Sendable {
    case choice, filter
  }

  /// md 34 · sm 28(글자 caption — 표 위 필터 막대처럼 촘촘한 곳)
  public enum Size: Sendable {
    case md, sm
  }

  private let label: String
  private let variant: Variant
  private let icon: TIcon?
  private let size: Size
  private let count: String?
  private let toggle: Bool
  private let binding: Binding<Bool>?
  private let action: (() -> Void)?
  @State private var own: Bool
  /// 사용자가 눌러 바꿀 때만 늘린다 — 앱이 값을 바꿀 때는 울리지 않게
  @State private var tick = 0
  @Environment(\.tenseigo) private var ts
  @Environment(\.isEnabled) private var isEnabled
  @Environment(\.dynamicTypeSize) private var dynamicTypeSize
  @Environment(\.tenseigoChipTruncates) private var truncates

  /// 고름을 앱이 들고 있는 칩. `count` 는 필터 칩 오른쪽 개수 — 자리 구분을 넣은 글자로 줘도 된다
  public init(_ label: String, variant: Variant = .choice, icon: TIcon? = nil, size: Size = .md, selected: Binding<Bool>, count: (any CustomStringConvertible)? = nil) {
    self.label = label
    self.variant = variant
    self.icon = icon
    self.size = size
    self.count = count?.description
    toggle = true
    binding = selected
    action = nil
    _own = State(initialValue: false)
  }

  /// 고름을 칩이 들고 있는 칩. `toggle: false` 면 고름 없이 누르면 `action` 만 하는 행동 칩(답변 예시 등)
  public init(_ label: String, variant: Variant = .choice, icon: TIcon? = nil, size: Size = .md, defaultSelected: Bool = false, count: (any CustomStringConvertible)? = nil, toggle: Bool = true, action: (() -> Void)? = nil) {
    self.label = label
    self.variant = variant
    self.icon = icon
    self.size = size
    self.count = count?.description
    self.toggle = toggle
    binding = nil
    self.action = action
    _own = State(initialValue: defaultSelected)
  }

  public var body: some View {
    let selected = toggle && (binding?.wrappedValue ?? own)
    let m = Self.metrics(size: size, variant: variant)
    let p = Self.palette(variant: variant, selected: selected, colors: ts.colors)
    // 웹 font-medium — label · caption 모두 500
    let style = size == .sm ? ts.type.caption : ts.type.label
    let check = Self.checkMark(selected: selected, reduceMotion: ts.reduceMotion)
    let iconMark = Self.checkMark(selected: !selected, reduceMotion: ts.reduceMotion)
    let wraps = Self.wrapsText(dynamicTypeSize)
    Button {
      if toggle {
        tick += 1
        if let binding { binding.wrappedValue.toggle() } else { own.toggle() }
      }
      action?()
    } label: {
      HStack(spacing: TenseigoSpace.s2) {
        Text(label).tenseigoText(style, weight: .medium).lineLimit(wraps ? nil : 1).fixedSize(horizontal: Self.holdsLabelWidth(wraps: wraps, truncates: truncates), vertical: true)
        if let count {
          Text(count).tenseigoText(style, weight: .medium).monospacedDigit().lineLimit(1).fixedSize()
            .foregroundStyle(selected ? AnyShapeStyle(p.fg.opacity(Self.countSelectedOpacity)) : AnyShapeStyle(ts.colors.textMuted))
        }
      }
      // 옮김은 레이아웃 밖(offset) — 칩 너비와 이웃 칩이 그대로. 동작 줄이기는 바로 옮긴다
      .animation(ts.reduceMotion ? nil : ts.springs.snappy) {
        $0.offset(x: Self.isShifted(variant: variant, selected: selected, hasIcon: icon != nil) ? m.shift : 0)
      }
      .padding(.horizontal, m.paddingX)
      .frame(minHeight: m.height)
      .overlay(alignment: .leading) {
        if variant == .choice {
          ZStack {
            if let icon {
              icon.size(.sm)
                .animation(TenseigoEase.standard(TenseigoDuration.fast)) { $0.scaleEffect(iconMark.scale).opacity(iconMark.opacity) }
            }
            TIcon(.check, size: .sm)
              .animation(ts.springs.snappy) { $0.scaleEffect(check.scale).opacity(check.opacity) }
          }
          .padding(.leading, TenseigoSpace.s2)
        }
      }
      .foregroundStyle(p.fg)
      .background { Capsule().fill(p.bg) }
      .overlay { Capsule().strokeBorder(p.ring, lineWidth: 1) }
      .animation(TenseigoEase.standard(TenseigoDuration.fast), value: selected)
      // 웹 opacity 처럼 한 장으로 흐리게 — 겹친 면 · 선이 서로 비쳐 보이지 않게(포커스 고리가 Button 에 바로 걸리도록 label 안에서)
      .compositingGroup()
      .opacity(isEnabled ? 1 : TenseigoState.disabled)
      .contentShape(Capsule())
    }
    .buttonStyle(TPressStyle(shape: Capsule()))
    .tenseigoHitArea()
    .tenseigoFocusRing(cornerRadius: TenseigoRadius.full)
    .tenseigoHaptic(.selection, trigger: tick)
    .accessibilityLabel(Self.accessibilityText(label: label, count: count))
    .accessibilityAddTraits(Self.traits(toggle: toggle, selected: selected))
    .accessibilityShowsLargeContentViewer()
  }

  // MARK: - 화면과 테스트가 같이 쓰는 규칙

  /// 높이 · 좌우 여백 · 고르면 글자가 옮겨 가는 거리
  struct Metrics: Equatable {
    let height: CGFloat
    let paddingX: CGFloat
    let shift: CGFloat
  }

  /// 체크 자리(왼쪽 space.2 + 아이콘 16 + 간격 space.1 = space.3 + 16)만큼 글자를 옮긴다 — 왼쪽 여백 안에서 모자란 만큼만(md 7 · sm 10).
  /// sm 은 웹처럼 간격 단위(space.1)의 배수 — 높이 7칸 · 선택 칩 여백 4.5칸 · 필터 칩 여백 2.5칸
  nonisolated static func metrics(size: Size, variant: Variant) -> Metrics {
    let height = size == .md ? TenseigoComponent.Chip.height : TenseigoSpace.s1 * 7
    let paddingX =
      switch (size, variant) {
      case (.md, _): TenseigoComponent.Chip.paddingX
      case (.sm, .choice): TenseigoSpace.s1 * 4.5
      case (.sm, .filter): TenseigoSpace.s1 * 2.5
      }
    let shift = variant == .choice ? TenseigoSpace.s3 + TenseigoIcon.sizeSm - paddingX : 0
    return Metrics(height: height, paddingX: paddingX, shift: shift)
  }

  /// 선택 칩은 체크(또는 앞 아이콘) 자리만큼 글자를 옮긴다. 아이콘이 있으면 처음부터 그 자리에 있다
  nonisolated static func isShifted(variant: Variant, selected: Bool, hasIcon: Bool) -> Bool {
    variant == .choice && (selected || hasIcon)
  }

  struct Palette: Equatable {
    let bg: Color
    let fg: Color
    let ring: Color
  }

  /// 고른 선택 칩의 테두리 — 웹 inset-ring-accent-strong/40
  nonisolated static let selectedRingOpacity: Double = 0.4 // tokens-only: 웹 inset-ring-accent-strong/40 과 같은 값(테두리 투명도 토큰 없음)
  /// 고른 필터 칩의 개수 — 웹 opacity-80
  nonisolated static let countSelectedOpacity: Double = 0.8 // tokens-only: 웹 opacity-80 과 같은 값(개수 흐림 토큰 없음)

  nonisolated static func palette(variant: Variant, selected: Bool, colors c: TenseigoColors) -> Palette {
    switch (variant, selected) {
    case (.choice, true): Palette(bg: c.accentSoft, fg: c.accentStrong, ring: c.accentStrong.opacity(selectedRingOpacity))
    case (.filter, true): Palette(bg: c.text, fg: c.bg, ring: c.text)
    case (_, false): Palette(bg: .clear, fg: c.text, ring: c.borderInput)
    }
  }

  struct Mark: Equatable {
    let scale: CGFloat
    let opacity: Double
  }

  /// 체크는 0.5 → 1배로 나타난다. 동작 줄이기는 크기 그대로 투명도만
  nonisolated static func checkMark(selected: Bool, reduceMotion: Bool) -> Mark {
    // 0.5 는 웹 scale-50 — 나타나기 시작하는 크기
    Mark(scale: selected || reduceMotion ? 1 : 0.5, opacity: selected ? 1 : 0)
  }

  /// 큰 글자(AX 크기)에서는 글을 줄 바꿔 칩이 화면 밖으로 넘치지 않게 — 그 밖에는 한 줄 제 폭 그대로
  nonisolated static func wrapsText(_ size: DynamicTypeSize) -> Bool {
    size.isAccessibilitySize
  }

  /// 글자를 제 폭 그대로 둘지 — 큰 글자에서 줄을 바꾸거나, 감는 줄(tenseigoChipTruncates)에서 줄 폭에 맞춰 말줄임할 때만 줄어든다
  nonisolated static func holdsLabelWidth(wraps: Bool, truncates: Bool) -> Bool {
    !wraps && !truncates
  }

  /// 읽어 주는 이름 — 글자 + 개수
  /// 읽어 주는 특성 — 고르는 칩은 늘 토글 단추(웹 aria-pressed), 골랐으면 선택됨도. 행동 칩은 그냥 단추
  nonisolated static func traits(toggle: Bool, selected: Bool) -> AccessibilityTraits {
    guard toggle else { return [] }
    return selected ? [.isToggle, .isSelected] : .isToggle
  }

  nonisolated static func accessibilityText(label: String, count: String?) -> String {
    [label, count].compactMap(\.self).joined(separator: " ")
  }
}

extension EnvironmentValues {
  /// 칩이 받은 폭보다 길면 글을 한 줄 말줄임(…)으로 자른다 — 감는 칩 줄(TChatComposer wrapSuggestions)이 켠다. 기본은 제 폭 그대로
  @Entry var tenseigoChipTruncates = false
}
