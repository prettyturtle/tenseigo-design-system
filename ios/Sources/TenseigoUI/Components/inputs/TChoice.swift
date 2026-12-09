import SwiftUI

// 체크 상자 · 라디오 · 스위치가 함께 쓰는 줄 · 카드 · 누름. 웹 Checkbox · Radio 의 label(줄 전체가 누르는 곳)과 choiceCard 와 같은 규칙.

/// 체크 상자 · 라디오 묶음의 보기 하나. `media`(그림 · 아이콘) · `trailing`(가격 · 배지)은 카드(`variant: .card`)에서만 보인다.
public struct TCheckboxOption: Identifiable {
  public let value: String
  public let label: String
  public let description: String?
  public let disabled: Bool
  let media: AnyView?
  let trailing: AnyView?

  public var id: String { value }

  public init(value: String, label: String, description: String? = nil, disabled: Bool = false) {
    self.init(value: value, label: label, description: description, disabled: disabled, anyMedia: nil, anyTrailing: nil)
  }

  public init(value: String, label: String, description: String? = nil, disabled: Bool = false, media: some View) {
    self.init(value: value, label: label, description: description, disabled: disabled, anyMedia: AnyView(media), anyTrailing: nil)
  }

  public init(value: String, label: String, description: String? = nil, disabled: Bool = false, trailing: some View) {
    self.init(value: value, label: label, description: description, disabled: disabled, anyMedia: nil, anyTrailing: AnyView(trailing))
  }

  public init(value: String, label: String, description: String? = nil, disabled: Bool = false, media: some View, trailing: some View) {
    self.init(value: value, label: label, description: description, disabled: disabled, anyMedia: AnyView(media), anyTrailing: AnyView(trailing))
  }

  private init(value: String, label: String, description: String?, disabled: Bool, anyMedia: AnyView?, anyTrailing: AnyView?) {
    self.value = value
    self.label = label
    self.description = description
    self.disabled = disabled
    media = anyMedia
    trailing = anyTrailing
  }
}

/// 라디오 묶음의 보기 하나 — 체크 상자 보기와 같은 모양
public typealias TRadioOption = TCheckboxOption

enum ChoiceGeometry {
  static let ring: CGFloat = 2 // tokens-only: 웹 inset-ring-2 · 고른 카드 inset 2px 고리와 같은 굵기(테두리 굵기 토큰 없음)
}

extension EnvironmentValues {
  /// 줄이 눌린 동안 — 줄 대신 상자 · 원 · 손잡이가 반응한다(웹 label 의 data-pressed)
  @Entry var tenseigoChoicePressed = false
  /// 가로 묶음 안의 줄 — 라벨이 줄 폭을 채우지 않는다(이웃 보기와 나란히 서도록)
  @Entry var tenseigoChoiceInline = false
}

/// 줄 전체가 누르는 곳이되, 누름 효과는 안쪽 상자 · 원 · 손잡이가 그린다
struct ChoicePressStyle: ButtonStyle {
  func makeBody(configuration: Configuration) -> some View {
    configuration.label.environment(\.tenseigoChoicePressed, configuration.isPressed)
  }
}

/// 상자 · 원의 누름 — 아이콘 크기(0.9배)로 줄었다 snappy 로 돌아온다. 관리 화면은 겹, 동작 줄이기는 투명도(TPressStyle 과 같은 규칙)
struct ChoicePress<S: Shape>: ViewModifier {
  let shape: S
  @Environment(\.tenseigo) private var ts
  @Environment(\.tenseigoChoicePressed) private var pressed

  func body(content: Content) -> some View {
    let pressScale = CGFloat(TenseigoMotion.pressScaleIcon(ts.density))
    let e = TPressStyle.effect(pressed: pressed, reduceMotion: ts.reduceMotion, pressScale: pressScale)
    let animation: Animation =
      switch TPressStyle.motion(pressed: pressed, pressScale: pressScale, reduceMotion: ts.reduceMotion) {
      case .instant: TenseigoEase.standard(TenseigoDuration.instant)
      case .snappy: ts.springs.snappy
      case .fade: TenseigoEase.standard(TenseigoDuration.fast)
      }
    // 움직임은 누름 효과에만 — 뗄 때 같이 바뀐 상자 채움 · 테두리 색까지 누름 곡선을 타지 않게(TPressStyle 과 같다)
    content.animation(animation) { box in
      box
        .overlay { shape.fill(.foreground).opacity(e.overlay).allowsHitTesting(false) }
        .scaleEffect(e.scale)
        .opacity(e.opacity)
    }
  }
}

/// 카드 꾸밈(variant=card) — 그림 칸 · 끝 칸 · 놓임
struct ChoiceCardParts {
  var media: AnyView?
  var trailing: AnyView?
  /// 그림을 위에 두고 아래에 상자 · 글자(가로 묶음의 칸)
  var column: Bool
}

/// 상자(원) + 라벨 · 설명 한 줄. 줄 전체(카드면 카드 전체)가 누르는 곳이고, 누르면 선택 진동
struct ChoiceRow<Indicator: View>: View {
  let label: Text
  /// 라벨 굵기를 토큰(body 400)과 다르게 — 전체 동의 · 고른 카드는 600
  var labelWeight: Font.Weight?
  var description: String?
  var card: ChoiceCardParts?
  /// 카드 고름 모양(바탕 · 고리 · 라벨 색)
  var selected = false
  var invalid = false
  /// 누르면 값이 바뀌는가 — 이미 고른 라디오를 다시 누를 때는 false 라 진동하지 않는다
  var changesOnTap = true
  let action: () -> Void
  @ViewBuilder let indicator: Indicator

  @Environment(\.tenseigo) private var ts
  @Environment(\.isEnabled) private var isEnabled
  @Environment(\.dynamicTypeSize) private var dynamicTypeSize
  @Environment(\.tenseigoChoiceInline) private var inline
  @State private var taps = 0

  var body: some View {
    let tapped = {
      if changesOnTap { taps += 1 }
      action()
    }
    Group {
      if let card {
        let shape = RoundedRectangle(cornerRadius: TenseigoRadius.lg)
        Button(action: tapped) { cardBody(card) }
          .buttonStyle(TPressStyle(shape: shape))
          .tenseigoFocusRing(cornerRadius: TenseigoRadius.lg)
      } else {
        Button(action: tapped) {
          HStack(alignment: .top, spacing: TenseigoSpace.s3) {
            box
            text
          }
          .padding(.vertical, TenseigoSpace.s2)
          .frame(minHeight: TenseigoSize.touch, alignment: .topLeading)
          .contentShape(Rectangle())
        }
        .buttonStyle(ChoicePressStyle())
        // hako-debt: 포커스 고리가 줄 전체(상자 + 라벨)를 두른다 — 웹은 상자에만 고리. 상자만 두르려면 고리를 indicator 안에서 그리고 Button 의 고리는 끈다
        .tenseigoFocusRing(cornerRadius: TenseigoRadius.sm)
      }
    }
    .opacity(isEnabled ? 1 : TenseigoState.disabled)
    .tenseigoHaptic(.selection, trigger: taps)
  }

  /// 상자를 첫 줄 가운데에 — 웹 mt-[(행간 - 상자) / 2] 처럼 첫 줄 높이 칸에 둔다(큰 글자에서 함께 커진다)
  private var box: some View {
    let line = TenseigoTextMetrics(ts.type.body, family: .sans, dynamicTypeSize: dynamicTypeSize).lineHeight
    return indicator.frame(height: line)
  }

  private var text: some View {
    VStack(alignment: .leading, spacing: 0) {
      let color = card != nil && selected ? ts.colors.accentStrong : ts.colors.text
      let weight = card != nil && selected ? .semibold : labelWeight
      label.tenseigoText(ts.type.body, weight: weight)
        .foregroundStyle(color)
      .fixedSize(horizontal: false, vertical: true)
      if let description {
        Text(description).tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted)
          .fixedSize(horizontal: false, vertical: true)
      }
    }
    // 세로 놓임은 라벨이 줄 폭을 채워 줄 전체가 누르는 곳이 된다(웹 label 블록). 가로 묶음은 제 폭만
    .frame(maxWidth: card == nil && inline ? nil : .infinity, alignment: .leading)
    .multilineTextAlignment(.leading)
  }

  private func cardBody(_ card: ChoiceCardParts) -> some View {
    let shape = RoundedRectangle(cornerRadius: TenseigoRadius.lg)
    return VStack(alignment: .leading, spacing: TenseigoSpace.s3) {
      if card.column, let media = card.media {
        media.frame(maxWidth: .infinity).clipShape(RoundedRectangle(cornerRadius: TenseigoRadius.md))
      }
      HStack(alignment: .top, spacing: TenseigoSpace.s3) {
        box
        if !card.column, let media = card.media { media }
        text
        if let trailing = card.trailing {
          trailing.tenseigoText(ts.type.body).foregroundStyle(ts.colors.text)
        }
      }
    }
    .padding(TenseigoSpace.s4)
    .frame(maxWidth: .infinity, alignment: .leading)
    // 움직임은 바탕 · 고리에만(웹 transition-[background-color,box-shadow]) — 카드 안 글자 · 그림 · 끝 칸(앱이 넘긴 뷰)까지 같이 움직이지 않게
    .background {
      shape.fill(selected ? ts.colors.accentSoft : ts.colors.surface)
        .animation(TenseigoEase.standard(TenseigoDuration.fast), value: selected)
    }
    .overlay {
      shape.strokeBorder(selected ? ts.colors.accentStrong : invalid ? ts.colors.danger : ts.colors.border, lineWidth: selected ? ChoiceGeometry.ring : 1)
        .animation(TenseigoEase.standard(TenseigoDuration.fast), value: selected)
    }
    .contentShape(shape)
  }
}

/// 묶음 틀 — 묶음 이름(caption 600) · 보기들 · 도움말 한 줄. 도움말이 새로 생기면 읽어 준다(웹 aria-live)
struct ChoiceGroupFrame<Content: View>: View {
  let label: String
  let hideLabel: Bool
  let help: String?
  let invalid: Bool
  @ViewBuilder let content: Content
  @Environment(\.tenseigo) private var ts

  var body: some View {
    VStack(alignment: .leading, spacing: TenseigoSpace.s1) {
      if !hideLabel {
        Text(label).tenseigoText(ts.type.caption, weight: .semibold).foregroundStyle(ts.colors.text)
          .accessibilityHidden(true)
      }
      content
      if let help {
        Text(help).tenseigoText(ts.type.caption).foregroundStyle(invalid ? ts.colors.danger : ts.colors.textMuted)
      }
    }
    .accessibilityElement(children: .contain)
    .accessibilityLabel(label)
    .onChange(of: help) { _, now in
      if let now { AccessibilityNotification.Announcement(now).post() }
    }
  }
}

/// 묶음 안 보기들의 놓임 — 세로는 한 줄에 하나, 가로 줄은 한 줄에 놓다가 모자라면 다음 줄로(웹 flex-wrap), 가로 카드는 칸 격자(칸 최소 폭 space 40)
struct ChoiceStack<Content: View>: View {
  let horizontal: Bool
  let card: Bool
  /// 세로 줄 사이 — 없으면 띄우지 않는다(줄마다 누르는 높이가 이미 있다)
  let gap: CGFloat
  @ViewBuilder let content: Content

  var body: some View {
    if card {
      if horizontal {
        LazyVGrid(columns: [GridItem(.adaptive(minimum: TenseigoSpace.s1 * 40), spacing: TenseigoSpace.s2, alignment: .top)], alignment: .leading, spacing: TenseigoSpace.s2) { content }
      } else {
        VStack(alignment: .leading, spacing: TenseigoSpace.s2) { content }
      }
    } else if horizontal {
      TFlowLayout(spacing: TenseigoSpace.s6, lineSpacing: gap) { content }
        .environment(\.tenseigoChoiceInline, true)
    } else {
      VStack(alignment: .leading, spacing: gap) { content }
    }
  }
}

/// 묶음 안 화살표 키 — 다음(앞) 활성 칸으로, 끝에서는 처음으로 돈다(웹 라디오 묶음 · 세그먼트와 같다). 갈 칸이 없으면 nil
enum ChoiceKeys {
  static func step(from current: Int?, by delta: Int, enabled: [Bool]) -> Int? {
    let n = enabled.count
    guard n > 0, enabled.contains(true) else { return nil }
    var i = current ?? (delta > 0 ? -1 : n)
    for _ in 0..<n {
      i = ((i + delta) % n + n) % n
      if enabled[i] { return i }
    }
    return nil
  }

  /// ← ↑ 는 앞, → ↓ 는 다음. 다른 키는 0
  static func delta(_ key: KeyEquivalent) -> Int {
    switch key {
    case .leftArrow, .upArrow: -1
    case .rightArrow, .downArrow: 1
    default: 0
    }
  }

  static let keys: Set<KeyEquivalent> = [.leftArrow, .rightArrow, .upArrow, .downArrow]
}
