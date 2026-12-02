import SwiftUI

/// 글자 버튼 — 주요 · 보조 · 투명 · 위험 네 종류, sm · md · lg 세 크기. 누르면 0.97배로 눌렸다가 snappy 스프링으로 돌아온다.
/// 로딩 중에는 라벨 글자가 지워진 채 자리만 지키고(VoiceOver 는 그대로 읽는다) TSpinner 가 그 위 가운데에 겹쳐 너비가 변하지 않는다. 끄려면 `.disabled(true)`.
public struct TButton: View {
  public enum Variant: Sendable, CaseIterable {
    case primary, secondary, ghost, danger
  }

  /// 높이 32 · 40 · 52(최소값 — 글자가 커지면 버튼도 커진다)
  public enum Size: Sendable, CaseIterable {
    case sm, md, lg
  }

  private let title: String
  private let style: TButtonStyle
  private let leadingIcon: TIcon?
  private let trailingIcon: TIcon?
  private let action: () -> Void

  /// `block` 은 부모 너비를 꽉 채운다. 로딩 중에는 `action` 을 부르지 않는다
  public init(
    _ title: String,
    variant: Variant = .primary,
    size: Size = .md,
    loading: Bool = false,
    leadingIcon: TIcon? = nil,
    trailingIcon: TIcon? = nil,
    block: Bool = false,
    action: @escaping () -> Void
  ) {
    self.title = title
    style = TButtonStyle(variant, size: size, loading: loading, block: block)
    self.leadingIcon = leadingIcon
    self.trailingIcon = trailingIcon
    self.action = action
  }

  public var body: some View {
    let icon = Self.iconSize(style.size)
    Button(action: action) {
      HStack(spacing: TenseigoSpace.s2) {
        leadingIcon?.size(icon)
        Text(title)
        trailingIcon?.size(icon)
      }
    }
    .buttonStyle(style)
  }

  /// 크기별 높이 · 좌우 여백 · 모서리 · 글자 · 굵기 — sm 은 caption 600, md 는 label, lg 는 body 600
  struct Metrics {
    let height: CGFloat
    let paddingX: CGFloat
    let radius: CGFloat
    let text: TenseigoTextStyle
    let weight: Font.Weight
  }

  nonisolated static func metrics(_ size: Size, type: TenseigoTypeScale) -> Metrics {
    switch size {
    case .sm: Metrics(height: TenseigoComponent.Button.heightSm, paddingX: TenseigoSpace.s3, radius: TenseigoRadius.sm, text: type.caption, weight: .semibold)
    case .md: Metrics(height: TenseigoComponent.Button.heightMd, paddingX: TenseigoSpace.s4, radius: TenseigoRadius.md, text: type.label, weight: type.label.weight)
    case .lg: Metrics(height: TenseigoComponent.Button.heightLg, paddingX: TenseigoSpace.s6, radius: TenseigoRadius.lg, text: type.body, weight: .semibold)
    }
  }

  nonisolated static func iconSize(_ size: Size) -> TIcon.Size {
    size == .sm ? .sm : .md
  }

  /// 종류별 바탕 · 글자 · 테두리(보조만). 투명은 바탕이 없다 — 누름 · 올림 색은 누름 겹이 맡는다
  nonisolated static func colors(_ variant: Variant, in c: TenseigoColors) -> (bg: Color?, fg: Color, border: Color?) {
    switch variant {
    case .primary: (c.buttonPrimaryBg, c.buttonPrimaryFg, nil)
    case .secondary: (c.buttonSecondaryBg, c.buttonSecondaryFg, c.buttonSecondaryBorder)
    case .ghost: (nil, c.buttonGhostFg, nil)
    case .danger: (c.buttonDangerBg, c.buttonDangerFg, nil)
    }
  }
}

/// TButton 의 겉모양 — `ShareLink` · `Menu` 처럼 시스템이 만드는 버튼도 같은 모양으로: `.buttonStyle(TButtonStyle(.primary))`.
/// 라벨 글자는 크기의 글자 스타일로 입힌다. 아이콘은 라벨 안에 직접 넣는다(TButton 은 크기에 맞춰 넣는다).
public struct TButtonStyle: PrimitiveButtonStyle {
  let variant: TButton.Variant
  let size: TButton.Size
  let loading: Bool
  let block: Bool
  /// 좌우 여백을 크기 기본값 대신 — 아이콘만 든 좁은 칸(TSplitButton 화살표). 부품 안에서만 쓴다
  var paddingX: CGFloat?

  public init(_ variant: TButton.Variant = .primary, size: TButton.Size = .md, loading: Bool = false, block: Bool = false) {
    self.variant = variant
    self.size = size
    self.loading = loading
    self.block = block
  }

  public func makeBody(configuration: Configuration) -> some View {
    let (variant, size, paddingX) = (variant, size, paddingX)
    return ButtonShell(configuration: configuration, loading: loading, block: block) { ts in
      let c = TButton.colors(variant, in: ts.colors)
      let m = TButton.metrics(size, type: ts.type)
      let metrics = paddingX.map { TButton.Metrics(height: m.height, paddingX: $0, radius: m.radius, text: m.text, weight: m.weight) } ?? m
      return ButtonLook(bg: c.bg, fg: c.fg, border: c.border, metrics: metrics)
    }
  }
}

/// 껍데기가 입힐 겉모양 — 바탕 · 글자 · 테두리 색과 크기
struct ButtonLook {
  let bg: Color?
  let fg: Color
  let border: Color?
  let metrics: TButton.Metrics
}

/// TButtonGroup 이 안의 버튼에 알려 주는 자리 — 너비 채우기, 붙인 묶음의 방향과 묶음 크기(버튼이 제 자리를 재어 맞닿은 모서리를 편다)
struct TButtonGroupSlot: Equatable, Sendable {
  static let space = "TButtonGroup"
  var fill = false
  var attached: Axis?
  var groupSize: CGSize = .zero
}

/// 네 모서리 중 둥글게 둘 것 — 붙인 묶음은 맞닿은 쪽을 편다
struct RoundedCorners: Equatable, Sendable {
  var topLeading = true
  var bottomLeading = true
  var bottomTrailing = true
  var topTrailing = true

  func radii(_ r: CGFloat) -> RectangleCornerRadii {
    RectangleCornerRadii(topLeading: topLeading ? r : 0, bottomLeading: bottomLeading ? r : 0, bottomTrailing: bottomTrailing ? r : 0, topTrailing: topTrailing ? r : 0)
  }
}

extension EnvironmentValues {
  @Entry var tButtonGroupSlot = TButtonGroupSlot()
}

/// TButton · TSocialButton 이 함께 쓰는 껍데기 — 누름 · 꺼짐 · 로딩(라벨은 자리만 지키고 TSpinner 가 겹침) · 포커스 · 붙인 묶음. 겉모양은 look 이 정한다(웹 ButtonShell)
struct ButtonShell: View {
  let configuration: PrimitiveButtonStyleConfiguration
  let loading: Bool
  let block: Bool
  let look: (TenseigoEnvironment) -> ButtonLook
  @Environment(\.tenseigo) private var ts
  @Environment(\.isEnabled) private var isEnabled
  @Environment(\.tButtonGroupSlot) private var slot
  @Environment(\.tenseigoPressGate) private var pressGate
  @FocusState private var focused: Bool
  /// 붙인 묶음 안 제 자리(묶음 좌표)
  @State private var frame: CGRect = .zero

  var body: some View {
    let c = look(ts)
    let m = c.metrics
    let corners = slot.attached.map { RoundedCorners.attached(frame: frame, in: slot.groupSize, axis: $0) } ?? RoundedCorners()
    let shape = UnevenRoundedRectangle(cornerRadii: corners.radii(m.radius))
    // 시스템 버튼의 누름 · 꺼짐을 그대로 쓰고 모양만 입힌다 — 로딩 중엔 누름만 막고 흐리게 하거나 포커스를 빼지 않는다(웹 aria-disabled)
    Button {
      // 툴팁을 길게 눌러 띄운 손을 뗀 누름은 건너뛴다(.tTooltip 이 건 문)
      if pressGate?.consume() == true { return }
      if !loading { configuration.trigger() }
    } label: {
      configuration.label
        .tenseigoText(m.text, weight: m.weight)
        // 한 줄 유지(웹 whitespace-nowrap) — 자리가 넉넉하면 제 폭 그대로, 큰 글자로 자리보다 길어지면 화면 밖으로 넘치지 않고 끝을 줄인다
        .lineLimit(1)
        .truncationMode(.tail)
        .fixedSize(horizontal: false, vertical: true)
        // 감추지 않고 글자색만 지운다 — opacity 0 이면 VoiceOver 가 버튼 이름을 잃는다
        .foregroundStyle(loading ? Color.clear : c.fg)
        .overlay {
          if loading { TSpinner(size: .sm, tone: .current, decorative: true) }
        }
        .animation(TenseigoEase.standard(TenseigoDuration.fast), value: loading)
        .padding(.horizontal, m.paddingX)
        .padding(.vertical, TenseigoSpace.s1)
        .frame(minHeight: m.height)
        .frame(maxWidth: block || slot.fill ? .infinity : nil)
        .background { if let bg = c.bg { shape.fill(bg) } }
        .overlay { if let border = c.border { shape.strokeBorder(border, lineWidth: 1) } }
        .contentShape(shape)
    }
    .buttonStyle(TPressStyle(shape: shape))
    // 누름 겹은 둘레 글자색으로 칠한다 — 글자색은 Button 바깥에
    .foregroundStyle(c.fg)
    .modifier(GroupPosition(measures: slot.attached != nil, frame: $frame))
    .accessibilityValue(loading ? ts.messages.ui.loading : "")
    .focused($focused)
    .tenseigoFocusRing(cornerRadius: m.radius)
    .tenseigoHitArea()
    // 한 줄이라 큰 글자에서 끝이 줄면 길게 눌러 크게 본다
    .accessibilityShowsLargeContentViewer()
    .opacity(isEnabled ? 1 : TenseigoState.disabled)
    // 붙인 묶음에서 포커스 고리가 이웃 버튼에 가리지 않게 위로
    .zIndex(focused ? 1 : 0)
  }
}

/// 붙인 묶음 안에서만 제 자리를 잰다 — 묶음 밖 버튼이 스크롤마다 다시 그려지지 않게(TIconButton 도 쓴다)
struct GroupPosition: ViewModifier {
  let measures: Bool
  @Binding var frame: CGRect

  func body(content: Content) -> some View {
    if measures {
      content.onGeometryChange(for: CGRect.self) { $0.frame(in: .named(TButtonGroupSlot.space)) } action: { frame = $0 }
    } else {
      content
    }
  }
}
