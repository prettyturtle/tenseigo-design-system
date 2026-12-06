import SwiftUI

/// 입력 칸 상태 — 검사 결과의 색 · 아이콘(오류 ✕ · 성공 ✓)
public enum TFieldStatus: Sendable, CaseIterable {
  case `default`, error, success
}

/// 라벨 + 내용 + 도움말 줄. TTextField · TNumberStepper 가 품고 있는 같은 틀이고, 칩 줄이나 칸 여러 개처럼
/// 입력 부품 하나로 끝나지 않는 질문에 라벨 · 도움말 줄을 붙일 때 직접 쓴다. 도움말 줄은 두 줄 높이를 미리 잡아 둔다.
public struct TFieldFrame<Content: View>: View {
  private let label: String
  private let hideLabel: Bool
  private let status: TFieldStatus
  private let result: TTextField.Result?
  private let help: String?
  private let aside: String?
  private let reserveHelp: Bool
  private let disabled: Bool
  /// 안의 칸이 라벨 · 도움말을 스스로 읽는다(TTextField) — 틀은 보이기만 한다
  private let describesItself: Bool
  /// 도움말 · 오류가 바뀌면 읽어 줄지 — 글 칸은 초점이 있을 때만(폼을 낼 때 모든 칸의 오류가 한꺼번에 겹쳐 읽히지 않게 — 그때는 오류 요약이 읽는다)
  private let announces: Bool
  private let content: Content
  @Environment(\.tenseigo) private var ts
  @Environment(\.dynamicTypeSize) private var dynamicTypeSize

  /// `aside` 는 도움말 줄 오른쪽(글자 수 · 고른 수). `reserveHelp: false` 면 문구가 없을 때 자리를 비운다(촘촘한 곳 — 문구가 생기면 아래가 밀린다).
  /// 묶음은 라벨을 이름으로 읽고, 도움말은 그 안에서 읽는다
  public init(_ label: String, hideLabel: Bool = false, status: TFieldStatus = .default, help: String? = nil, aside: String? = nil, reserveHelp: Bool = true, disabled: Bool = false, @ViewBuilder content: () -> Content) {
    self.init(label, hideLabel: hideLabel, status: status, result: nil, help: help, aside: aside, reserveHelp: reserveHelp, disabled: disabled, describesItself: false, content: content())
  }

  /// 부품 안에서 — 도움말 · 오류를 초점이 있거나 열려 있을 때만 읽는다
  init(_ label: String, hideLabel: Bool, status: TFieldStatus, help: String?, reserveHelp: Bool, disabled: Bool, announces: Bool, @ViewBuilder content: () -> Content) {
    self.init(label, hideLabel: hideLabel, status: status, result: nil, help: help, aside: nil, reserveHelp: reserveHelp, disabled: disabled, describesItself: false, content: content(), announces: announces)
  }

  init(_ label: String, hideLabel: Bool, status: TFieldStatus, result: TTextField.Result?, help: String?, aside: String?, reserveHelp: Bool, disabled: Bool, describesItself: Bool, content: Content, announces: Bool = true) {
    self.label = label
    self.hideLabel = hideLabel
    self.status = status
    self.result = result
    self.help = help
    self.aside = aside
    self.reserveHelp = reserveHelp
    self.disabled = disabled
    self.describesItself = describesItself
    self.content = content
    self.announces = announces
  }

  public var body: some View {
    let glyph = Self.glyph(status: status, result: result)
    let collapsed = !reserveHelp && help == nil && glyph == nil && aside == nil
    VStack(alignment: .leading, spacing: TenseigoSpace.s2) {
      if !hideLabel {
        Text(label).tenseigoText(ts.type.caption, weight: .semibold)
          .foregroundStyle(disabled ? ts.colors.textSubtle : ts.colors.text)
          .accessibilityHidden(true)
      }
      content
      if !collapsed {
        // 숨김(false)을 덧걸면 안쪽 아이콘의 숨김까지 풀려 이름 없는 요소가 된다 — 숨길 때만 건다(describesItself 는 칸마다 고정이라 갈래가 바뀌지 않는다)
        if describesItself { helpRow(glyph).accessibilityHidden(true) } else { helpRow(glyph) }
      }
    }
    .accessibilityElement(children: .contain)
    .accessibilityLabel(label)
    // 도움말 · 오류가 새로 생기거나 바뀌면 읽어 준다(웹 aria-live polite)
    .onChange(of: help) { _, now in
      if announces, let now { AccessibilityNotification.Announcement(now).post() }
    }
  }

  private func helpRow(_ glyph: TIcon.Name?) -> some View {
    HStack(alignment: .top, spacing: TenseigoSpace.s1) {
      // 오류 · 성공 표시는 옆 도움말 글이 같은 뜻을 읽는다 — 그림은 이름 없는 요소로 남지 않게 뺀다
      if let glyph { TIcon(glyph, size: .sm).frame(height: helpLine).accessibilityHidden(true) }
      if let help {
        Text(help).tenseigoText(ts.type.caption).fixedSize(horizontal: false, vertical: true)
          .frame(maxWidth: .infinity, alignment: .leading)
      } else {
        // 자리만 잡은 빈 줄은 읽기에서 뺀다 — 이름 없는 빈 요소로 남아 VoiceOver 가 멈춘다
        Spacer(minLength: 0).accessibilityHidden(true)
      }
      if let aside { Text(aside).monospacedDigit().tenseigoText(ts.type.caption).fixedSize() }
    }
    .foregroundStyle(tone)
    .frame(minHeight: reserveHelp ? Self.helpMinHeight(ts.type.caption, line: helpLine) : nil, alignment: .top)
    .animation(TenseigoEase.standard(TenseigoDuration.fast), value: status)
  }

  /// 도움말 한 줄 높이 — 큰 글자 설정까지 반영한 caption 행간(아이콘을 첫 줄 가운데에 두는 데 쓴다)
  private var helpLine: CGFloat { TenseigoTextMetrics(ts.type.caption, family: .sans, dynamicTypeSize: dynamicTypeSize).lineHeight }

  /// 도움말 줄에 미리 잡는 높이 — 토큰(두 줄)을 글자가 커진 만큼 함께 키운다
  nonisolated static func helpMinHeight(_ caption: TenseigoTextStyle, line: CGFloat) -> CGFloat {
    TenseigoComponent.TextField.helpMinHeight * line / caption.lineHeight
  }

  private var tone: Color {
    switch (result, status) {
    case (.correct?, _), (.partial?, _): ts.colors.correct
    case (.wrong?, _): ts.colors.wrong
    case (nil, .error): ts.colors.danger
    case (nil, .success): ts.colors.success
    case (nil, .default): disabled ? ts.colors.textSubtle : ts.colors.textMuted
    }
  }

  /// 도움말 앞 아이콘 — 채점 결과가 있으면 도장이 대신하므로 없다
  nonisolated static func glyph(status: TFieldStatus, result: TTextField.Result?) -> TIcon.Name? {
    guard result == nil else { return nil }
    switch status {
    case .error: return .x
    case .success: return .check
    case .default: return nil
    }
  }
}

// MARK: - 입력 상자

/// 상자의 상태 — 상태 테두리는 굵기를 바꾸지 않고 색만 바꿔(1pt) 글자가 들썩이지 않는다. 바깥 고리는 4pt
struct FieldBoxLook: Equatable {
  enum Ring: Equatable {
    case none, accentSoft, danger, success, correct, wrong, focus
  }

  var background: Background
  var border: Border
  var ring: Ring
  /// 오류에서 포커스가 오면 붉은 고리는 두고 2pt focus 윤곽을 더한다
  var focusOutline: Bool

  enum Background: Equatable {
    case surface, surface2
  }

  enum Border: Equatable {
    case none, borderInput, border, accentStrong, danger, success, correct, wrong
  }

  /// 웹 fieldBoxClass 와 같은 표
  nonisolated static func resolve(status: TFieldStatus, result: TTextField.Result?, disabled: Bool, readOnly: Bool, focused: Bool, round: Bool) -> FieldBoxLook {
    if disabled { return FieldBoxLook(background: .surface2, border: .border, ring: .none, focusOutline: false) }
    if readOnly { return FieldBoxLook(background: .surface2, border: .none, ring: focused ? .focus : .none, focusOutline: false) }
    switch result {
    case .correct?, .partial?: return FieldBoxLook(background: .surface, border: .correct, ring: focused ? .correct : .none, focusOutline: false)
    case .wrong?: return FieldBoxLook(background: .surface, border: .wrong, ring: focused ? .wrong : .none, focusOutline: false)
    case nil: break
    }
    switch status {
    case .error: return FieldBoxLook(background: .surface, border: .danger, ring: .danger, focusOutline: focused)
    case .success: return FieldBoxLook(background: .surface, border: .success, ring: focused ? .success : .none, focusOutline: false)
    case .default:
      if round && !focused { return FieldBoxLook(background: .surface2, border: .none, ring: .none, focusOutline: false) }
      return FieldBoxLook(background: .surface, border: focused ? .accentStrong : .borderInput, ring: focused ? .accentSoft : .none, focusOutline: false)
    }
  }

  /// 바깥 고리 투명도 — 웹 ring-danger/14 · success/16 · correct · wrong/14
  nonisolated static let statusRingOpacity = 0.14 // tokens-only: 웹 ring-danger/14 · correct/14 · wrong/14 와 같은 값
  nonisolated static let successRingOpacity = 0.16 // tokens-only: 웹 ring-success/16 과 같은 값
  nonisolated static let ringWidth: CGFloat = 4 // tokens-only: 웹 ring-4(바깥 고리 굵기, 토큰 없음)
  nonisolated static let readOnlyRingWidth: CGFloat = 2 // tokens-only: 웹 읽기 전용 포커스 ring-2
}

/// 입력 칸 상자 — 바탕 · 1pt 상태 테두리 · 바깥 4pt 고리 · 오류 포커스 윤곽. 높이는 textField.height(밀도) 이상
struct FieldBox: ViewModifier {
  var status: TFieldStatus = .default
  var result: TTextField.Result?
  var readOnly = false
  var focused = false
  var round = false
  /// 높이를 정하지 않는다(여러 줄)
  var autoHeight = false
  /// 모서리를 직접 정한다(ChatComposer box 의 한 줄 · 두 줄) — 주지 않으면 round · 밀도대로
  var cornerRadius: CGFloat? = nil
  @Environment(\.tenseigo) private var ts
  @Environment(\.isEnabled) private var isEnabled

  func body(content: Content) -> some View {
    let look = FieldBoxLook.resolve(status: status, result: result, disabled: !isEnabled, readOnly: readOnly, focused: focused, round: round)
    let radius = cornerRadius ?? (round ? TenseigoRadius.full : ts.density == .admin ? TenseigoRadius.sm : TenseigoRadius.md)
    let shape = RoundedRectangle(cornerRadius: radius)
    let fade = TenseigoEase.standard(TenseigoDuration.fast)
    // 움직임은 상자 칠(바탕 · 테두리 · 고리 · 윤곽)에만(웹 transition-[box-shadow,background-color]) — 칸 전체에 걸면 같은 순간 바뀐 내용(고른 값 · 태그 · 숫자)과 높이까지 움직여 바깥 이웃과 어긋나 들썩인다.
    // 있다 없다 하는 칠은 ZStack 에 담아 나타남 · 사라짐도 같은 움직임을 탄다
    content
      .frame(minHeight: autoHeight ? nil : TenseigoComponent.TextField.height(ts.density))
      .background {
        shape.fill(look.background == .surface ? ts.colors.surface : ts.colors.surface2)
          .animation(fade, value: look)
      }
      .overlay {
        ZStack {
          if let c = border(look.border) { shape.strokeBorder(c, lineWidth: 1) }
        }
        .animation(fade, value: look)
      }
      .background {
        ZStack {
          if let r = ring(look.ring) {
            RoundedRectangle(cornerRadius: radius + r.width).fill(r.color).padding(-r.width)
          }
        }
        .animation(fade, value: look)
      }
      .overlay {
        ZStack {
          if look.focusOutline {
            RoundedRectangle(cornerRadius: FocusRingGeometry.cornerRadius(for: radius))
              .stroke(ts.colors.focus, lineWidth: FocusRingGeometry.width)
              .padding(-FocusRingGeometry.outset)
          }
        }
        .animation(fade, value: look)
      }
      .foregroundStyle(isEnabled ? ts.colors.text : ts.colors.textSubtle)
  }

  private func border(_ b: FieldBoxLook.Border) -> Color? {
    switch b {
    case .none: nil
    case .borderInput: ts.colors.borderInput
    case .border: ts.colors.border
    case .accentStrong: ts.colors.accentStrong
    case .danger: ts.colors.danger
    case .success: ts.colors.success
    case .correct: ts.colors.correct
    case .wrong: ts.colors.wrong
    }
  }

  private func ring(_ r: FieldBoxLook.Ring) -> (color: Color, width: CGFloat)? {
    let w = FieldBoxLook.ringWidth
    switch r {
    case .none: return nil
    case .accentSoft: return (ts.colors.accentSoft, w)
    case .danger: return (ts.colors.danger.opacity(FieldBoxLook.statusRingOpacity), w)
    case .success: return (ts.colors.success.opacity(FieldBoxLook.successRingOpacity), w)
    case .correct: return (ts.colors.correct.opacity(FieldBoxLook.statusRingOpacity), w)
    case .wrong: return (ts.colors.wrong.opacity(FieldBoxLook.statusRingOpacity), w)
    case .focus: return (ts.colors.focus, FieldBoxLook.readOnlyRingWidth)
    }
  }
}

/// 흔들림 — 입력 오류는 6 → 5 → 3 → 2pt 잦아드는 한 번, 오답은 4pt 두 번. 둘 다 duration.slow. 동작 줄이기면 흔들지 않는다(부르는 쪽이 trigger 를 올리지 않는다)
struct FieldShake: ViewModifier {
  enum Kind: Equatable {
    case inputError, wrong
  }

  let kind: Kind
  let trigger: Int

  /// DESIGN.md 4장 「입력 오류」 · 「오답」 — 웹 shakeKeyframes 와 같다
  nonisolated static func offsets(_ kind: Kind) -> [CGFloat] {
    switch kind {
    case .inputError: [0, -6, 5, -3, 2, 0] // tokens-only: 웹 shakeKeyframes.inputError(px)
    case .wrong: [0, -4, 4, -4, 4, 0] // tokens-only: 웹 shakeKeyframes.wrong(px)
    }
  }

  func body(content: Content) -> some View {
    let steps = Self.offsets(kind)
    content.keyframeAnimator(initialValue: CGFloat(0), trigger: trigger) { view, x in
      view.offset(x: x)
    } keyframes: { _ in
      KeyframeTrack {
        for v in steps.dropFirst() {
          CubicKeyframe(v, duration: TenseigoDuration.slow / Double(steps.count - 1))
        }
      }
    }
  }
}
