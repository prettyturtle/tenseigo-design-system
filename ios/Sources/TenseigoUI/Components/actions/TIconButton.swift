import SwiftUI

/// 아이콘 하나짜리 버튼 — 채움 · 옅은 채움 · 테두리 · 투명 네 종류, 지름 32 · 40 · 48. 누르면 0.9배로 눌린다.
/// `pressed`(제어) 나 `defaultPressed`(비제어) 를 주면 켜고 끄는 토글이 된다 — 이름은 상태와 무관하게 고정(예: 좋아요), 상태는 선택됨으로 알린다.
public struct TIconButton: View {
  public enum Variant: Sendable, CaseIterable {
    case filled, tonal, outline, ghost
  }

  public enum Size: Sendable, CaseIterable {
    case sm, md, lg
  }

  private enum Toggle {
    case none
    case controlled(Binding<Bool>)
    case uncontrolled(onChange: ((Bool) -> Void)?)
  }

  private let label: String
  private let icon: TIcon?
  private let content: AnyView?
  private let variant: Variant
  private let size: Size
  private let toggle: Toggle
  private let fillWhenPressed: Bool
  private let pop: Bool
  private let action: (() -> Void)?
  @State private var own: Bool
  /// 꺼짐 → 켜짐마다 하나씩 — 튀기의 방아쇠
  @State private var pops = 0
  /// 사용자가 눌러 켰을 때만 늘린다 — 앱이 코드로 값을 바꿀 때는 울리지 않게
  @State private var haptics = 0
  /// 붙인 묶음 안 제 자리(묶음 좌표)
  @State private var frame: CGRect = .zero
  @Environment(\.tenseigo) private var ts
  @Environment(\.isEnabled) private var isEnabled
  @Environment(\.tButtonGroupSlot) private var slot
  @Environment(\.tenseigoPressGate) private var pressGate

  /// 누르면 `action` 을 부르는 버튼. `label` 은 읽어 주는 이름 — 아이콘만 있으므로 반드시 준다
  public init(_ label: String, icon: TIcon, variant: Variant = .ghost, size: Size = .md, action: @escaping () -> Void) {
    self.init(label: label, icon: icon, content: nil, variant: variant, size: size, toggle: .none, defaultPressed: false, fillWhenPressed: false, pop: false, action: action)
  }

  /// 제어 토글 — 상태는 부모가 `pressed` 로 가진다. `action` 은 토글과 따로 불린다
  public init(_ label: String, icon: TIcon, variant: Variant = .ghost, size: Size = .md, pressed: Binding<Bool>, fillWhenPressed: Bool = false, pop: Bool = false, action: (() -> Void)? = nil) {
    self.init(label: label, icon: icon, content: nil, variant: variant, size: size, toggle: .controlled(pressed), defaultPressed: false, fillWhenPressed: fillWhenPressed, pop: pop, action: action)
  }

  /// 비제어 토글 — 처음 상태만 정하고 버튼이 스스로 기억한다. 바뀔 때 `onPressedChange`
  public init(
    _ label: String,
    icon: TIcon,
    variant: Variant = .ghost,
    size: Size = .md,
    defaultPressed: Bool,
    fillWhenPressed: Bool = false,
    pop: Bool = false,
    onPressedChange: ((Bool) -> Void)? = nil,
    action: (() -> Void)? = nil
  ) {
    self.init(label: label, icon: icon, content: nil, variant: variant, size: size, toggle: .uncontrolled(onChange: onPressedChange), defaultPressed: defaultPressed, fillWhenPressed: fillWhenPressed, pop: pop, action: action)
  }

  /// 아이콘 대신 내용을 직접 그린다(예: 테마 전환의 해 · 달 겹침) — 색은 둘레 글자색을 따른다
  public init(_ label: String, variant: Variant = .ghost, size: Size = .md, action: @escaping () -> Void, @ViewBuilder content: () -> some View) {
    self.init(label: label, icon: nil, content: AnyView(content()), variant: variant, size: size, toggle: .none, defaultPressed: false, fillWhenPressed: false, pop: false, action: action)
  }

  private init(label: String, icon: TIcon?, content: AnyView?, variant: Variant, size: Size, toggle: Toggle, defaultPressed: Bool, fillWhenPressed: Bool, pop: Bool, action: (() -> Void)?) {
    self.label = label
    self.icon = icon
    self.content = content
    self.variant = variant
    self.size = size
    self.toggle = toggle
    self.fillWhenPressed = fillWhenPressed
    self.pop = pop
    self.action = action
    _own = State(initialValue: defaultPressed)
  }

  /// 지름과 아이콘 크기 — sm 32 · 16, md 40 · 20, lg 48 · 24
  nonisolated static func metrics(_ size: Size) -> (side: CGFloat, icon: TIcon.Size) {
    switch size {
    case .sm: (TenseigoComponent.IconButton.sizeSm, .sm)
    case .md: (TenseigoComponent.IconButton.sizeMd, .md)
    case .lg: (TenseigoComponent.IconButton.sizeLg, .lg)
    }
  }

  /// 종류 · 켜짐별 바탕 · 글자 · 테두리. 켜진 ghost · outline 은 옅은 강조 바탕 + 강조 글자로 꺼진 모양과 구분한다(outline 은 테두리도)
  nonisolated static func colors(_ variant: Variant, pressed: Bool, in c: TenseigoColors) -> (bg: Color?, fg: Color, border: Color?) {
    switch (variant, pressed) {
    case (.filled, _): (c.primary, c.onPrimary, nil)
    case (.tonal, _): (c.accentSoft, c.accentStrong, nil)
    case (.outline, false): (nil, c.text, c.borderStrong)
    case (.outline, true): (c.accentSoft, c.accentStrong, c.accentStrong)
    case (.ghost, false): (nil, c.text, nil)
    case (.ghost, true): (c.accentSoft, c.accentStrong, nil)
    }
  }

  /// 누름 한 번의 결과 — 토글이 아니면(nil) 아무것도 바뀌지 않고, 토글이면 다음 값과 진동 여부(꺼짐 → 켜짐만 울린다)
  nonisolated static func tapped(_ pressed: Bool?) -> (next: Bool, haptic: Bool)? {
    pressed.map { (!$0, !$0) }
  }

  /// 읽어 주는 특성 — 토글이면 늘 토글 단추, 켜지면 선택됨도
  nonisolated static func traits(_ pressed: Bool?) -> AccessibilityTraits {
    guard let pressed else { return [] }
    return pressed ? [.isToggle, .isSelected] : .isToggle
  }

  /// 꺼짐 → 켜짐일 때만 튄다(켜짐 → 꺼짐 · 그대로는 아님)
  nonisolated static func shouldPop(pop: Bool, from old: Bool, to new: Bool) -> Bool {
    pop && !old && new
  }

  /// 켜질 때 아이콘이 튀어 오르는 시작 크기 — 웹 IconButton scale [0.6, 1]
  nonisolated static let popScale: CGFloat = 0.6 // tokens-only: 웹 IconButton 의 pop 시작 크기(토큰 없음)

  /// 토글이 아니면 nil
  private var pressed: Bool? {
    switch toggle {
    case .none: nil
    case .controlled(let binding): binding.wrappedValue
    case .uncontrolled: own
    }
  }

  public var body: some View {
    let m = Self.metrics(size)
    let isOn = pressed ?? false
    let c = Self.colors(variant, pressed: isOn, in: ts.colors)
    // 네 모서리 모두 지름의 반이면 원 — 붙인 묶음(TButtonGroup attached)에서는 맞닿은 쪽을 편다
    let corners = slot.attached.map { RoundedCorners.attached(frame: frame, in: slot.groupSize, axis: $0) } ?? RoundedCorners()
    let shape = UnevenRoundedRectangle(cornerRadii: corners.radii(m.side / 2))
    Button(action: tap) {
      glyph(m, isOn: isOn)
        .tenseigoPop(from: Self.popScale, trigger: pops)
        .frame(width: m.side, height: m.side)
        .background { if let bg = c.bg { shape.fill(bg) } }
        .overlay { if let border = c.border { shape.strokeBorder(border, lineWidth: 1) } }
        .contentShape(shape)
    }
    .buttonStyle(TPressStyle(.icon, shape: shape))
    .foregroundStyle(c.fg)
    .modifier(GroupPosition(measures: slot.attached != nil, frame: $frame))
    .tenseigoFocusRing(cornerRadius: m.side / 2)
    .tenseigoHitArea()
    .opacity(isEnabled ? 1 : TenseigoState.disabled)
    .accessibilityLabel(label)
    .accessibilityAddTraits(Self.traits(pressed))
    // 글자 없이 아이콘만 있어 큰 글자에서도 크기가 그대로 — 길게 누르면 이름을 크게 보인다
    .accessibilityShowsLargeContentViewer()
    .tenseigoHaptic(.selection, trigger: haptics)
    .onChange(of: isOn) { old, new in
      if Self.shouldPop(pop: pop, from: old, to: new) { pops += 1 }
    }
  }

  @ViewBuilder private func glyph(_ m: (side: CGFloat, icon: TIcon.Size), isOn: Bool) -> some View {
    if let content {
      content
    } else if let icon {
      ZStack {
        // 켜지면 아이콘 속을 글자색으로 채운다(하트 · 별) — 웹 fill=currentColor 와 같은 경로
        if fillWhenPressed {
          IconFillShape(name: icon.name)
            .fill(.foreground)
            .frame(width: m.icon.points, height: m.icon.points)
            .opacity(isOn ? 1 : 0)
            .animation(TenseigoEase.standard(TenseigoDuration.fast), value: isOn)
        }
        icon.size(m.icon)
      }
    }
  }

  private func tap() {
    // 툴팁을 길게 눌러 띄운 손을 뗀 누름은 건너뛴다(.tTooltip 이 건 문)
    if pressGate?.consume() == true { return }
    action?()
    if Self.tapped(pressed)?.haptic == true { haptics += 1 }
    switch toggle {
    case .none: break
    case .controlled(let binding): binding.wrappedValue.toggle()
    case .uncontrolled(let onChange):
      own.toggle()
      onChange?(own)
    }
  }
}
