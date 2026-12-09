import SwiftUI

/// 체크 상자. 라벨까지 줄 전체가 누르는 곳(높이 44 이상)이고, 켜지면 체크가 한 획으로 그어진다.
/// 상자는 borderInput 테두리(바탕과 3:1), 켜지면 accentStrong 으로 채운다. 끄려면 `disabled: true` 또는 `.disabled(true)`.
public struct TCheckbox: View {
  /// default 는 줄, card 는 카드 전체가 누르는 곳(보통 TCheckboxGroup 의 variant: .card 가 만든다)
  public enum Variant: Sendable, CaseIterable {
    case `default`, card
  }

  private let label: String
  private let description: String?
  private let external: Binding<Bool>?
  private let onCheckedChange: ((Bool) -> Void)?
  private let indeterminate: Bool
  private let invalid: Bool
  private let disabled: Bool
  private let variant: Variant
  @State private var own: Bool

  /// 켜짐을 부모가 가진다. `indeterminate` 는 일부만 골랐을 때(―) — 누르면 켜짐이 된다
  public init(_ label: String, checked: Binding<Bool>, description: String? = nil, indeterminate: Bool = false, invalid: Bool = false, disabled: Bool = false, variant: Variant = .default) {
    self.init(label, external: checked, defaultChecked: false, description: description, indeterminate: indeterminate, invalid: invalid, disabled: disabled, variant: variant, onCheckedChange: nil)
  }

  /// 켜짐을 부품이 스스로 가진다. 바뀔 때마다 `onCheckedChange`
  public init(_ label: String, defaultChecked: Bool = false, description: String? = nil, indeterminate: Bool = false, invalid: Bool = false, disabled: Bool = false, variant: Variant = .default, onCheckedChange: ((Bool) -> Void)? = nil) {
    self.init(label, external: nil, defaultChecked: defaultChecked, description: description, indeterminate: indeterminate, invalid: invalid, disabled: disabled, variant: variant, onCheckedChange: onCheckedChange)
  }

  private init(_ label: String, external: Binding<Bool>?, defaultChecked: Bool, description: String?, indeterminate: Bool, invalid: Bool, disabled: Bool, variant: Variant, onCheckedChange: ((Bool) -> Void)?) {
    self.label = label
    self.external = external
    _own = State(initialValue: defaultChecked)
    self.description = description
    self.indeterminate = indeterminate
    self.invalid = invalid
    self.disabled = disabled
    self.variant = variant
    self.onCheckedChange = onCheckedChange
  }

  public var body: some View {
    let checked = Binding(
      get: { external?.wrappedValue ?? own },
      set: { value in
        if let external { external.wrappedValue = value } else { own = value }
        onCheckedChange?(value)
      }
    )
    CheckboxControl(label: Text(label), description: description, checked: checked, indeterminate: indeterminate, invalid: invalid, card: variant == .card ? ChoiceCardParts(column: false) : nil)
      .disabled(disabled)
  }

  /// 덧붙여 읽어 줄 말 — 설명 · 꺼진 까닭. 오류는 힌트가 아니라 이름 뒤에(힌트를 끈 사람도 듣게 — 토글의 값은 켬 · 끔이라 덮지 않는다)
  nonisolated static func hint(description: String?, extra: String?) -> String {
    [description, extra].compactMap(\.self).joined(separator: ", ")
  }

  /// 누른 뒤의 켜짐 — 일부(―)에서 누르면 켜짐(켜져 있어도 끄지 않는다). 웹 Checkbox 와 같다
  nonisolated static func next(checked: Bool, indeterminate: Bool) -> Bool {
    indeterminate ? true : !checked
  }
}

/// 체크 상자 줄 — TCheckbox · TCheckboxGroup · TAgreement 가 같이 쓴다(라벨에 색 · 굵기를 섞을 수 있게 Text 를 받는다)
struct CheckboxControl: View {
  let label: Text
  var labelWeight: Font.Weight?
  var description: String?
  let checked: Binding<Bool>
  var indeterminate = false
  var invalid = false
  var card: ChoiceCardParts?
  /// 꺼진 까닭처럼 라벨 뒤에 덧붙여 읽어 줄 말
  var hint: String?
  @Environment(\.tenseigo) private var ts
  @Environment(\.isEnabled) private var isEnabled
  /// VoiceOver 로 켜고 끈 횟수 — 화면 누름과 같은 선택 진동을 울린다
  @State private var spokenTaps = 0

  var body: some View {
    let on = checked.wrappedValue || indeterminate
    // VoiceOver 의 토글도 화면 누름과 같은 길로 — 일부(―)에서는 켜짐(TCheckbox.next), 진동도 같이
    let spoken = Binding(
      get: { checked.wrappedValue },
      set: { _ in
        guard isEnabled else { return }
        checked.wrappedValue = TCheckbox.next(checked: checked.wrappedValue, indeterminate: indeterminate)
        spokenTaps += 1
      }
    )
    ChoiceRow(label: label, labelWeight: labelWeight, description: description, card: card, selected: on, invalid: invalid, action: {
      checked.wrappedValue = TCheckbox.next(checked: checked.wrappedValue, indeterminate: indeterminate)
    }) {
      CheckboxBox(checked: checked.wrappedValue, indeterminate: indeterminate, invalid: invalid)
    }
    // 읽기는 토글 하나로 — 켜짐 · 꺼짐을 시스템이 읽어 준다. 설명은 라벨 뒤에(웹 aria-describedby)
    .accessibilityRepresentation {
      // 일부(―)는 토글이 나타낼 수 없어 값을 덮는다(웹 aria-checked=mixed). 갈래는 읽기용 나무에만 있어 화면 쪽 상태는 그대로다.
      // 라벨에 카드의 끝 칸(가격 등)도 넣는다 — representation 은 원래 나무를 지우므로 빠뜨리면 읽히지 않는다
      if indeterminate {
        spokenToggle(spoken).accessibilityValue(ts.messages.ui.checkboxMixed)
      } else {
        spokenToggle(spoken)
      }
    }
    .accessibilityHint(TCheckbox.hint(description: description, extra: hint))
    .tenseigoHaptic(.selection, trigger: spokenTaps)
  }

  /// 읽기용 토글. 라벨은 글자 뷰가 아니라 이름으로 준다 — 글자 뷰를 넣으면 줄 크기에 맞춰 잘린 글로 검사된다.
  /// 카드의 끝 칸(가격 등)은 글이 아닌 뷰라 그때만 뷰째 넣는다
  /// 꺼짐은 토글에 다시 건다 — 바깥 .disabled 가 대신 세운 토글까지 내려오지 않으면 켜져 있는 칸으로 읽히고 눌린다(TSwitch 와 같다)
  @ViewBuilder private func spokenToggle(_ isOn: Binding<Bool>) -> some View {
    // 오류(웹 aria-invalid)는 이름 뒤에 — 값은 시스템이 읽는 켬 · 끔이라 덮지 않는다
    let named = invalid ? label + Text(verbatim: ", \(ts.messages.ui.invalidState)") : label
    if let trailing = card?.trailing {
      Toggle(isOn: isOn) {
        named
        trailing
      }
      .disabled(!isEnabled)
    } else {
      Toggle(isOn: isOn) { EmptyView() }.accessibilityLabel(named).disabled(!isEnabled)
    }
  }
}

/// 22pt 상자 — 꺼짐은 2pt 테두리, 켜짐은 accentStrong 채움 + onAccent 체크(또는 일부 가로줄)
struct CheckboxBox: View {
  let checked: Bool
  let indeterminate: Bool
  let invalid: Bool
  @Environment(\.tenseigo) private var ts

  var body: some View {
    let size = TenseigoComponent.Checkbox.size
    let shape = RoundedRectangle(cornerRadius: TenseigoComponent.Checkbox.radius)
    let on = checked || indeterminate
    // 그림은 상자의 75% 칸에 24 눈금 3 굵기(웹 svg 와 같다)
    let stroke = StrokeStyle(lineWidth: size * 0.75 * 3 / 24, lineCap: .round, lineJoin: .round)
    let mark = Self.mark(checked: checked, reduceMotion: ts.reduceMotion)
    ZStack {
      shape.fill(on ? ts.colors.accentStrong : ts.colors.surface)
      if !on { shape.strokeBorder(invalid ? ts.colors.danger : ts.colors.borderInput, lineWidth: ChoiceGeometry.ring) }
      Group {
        if indeterminate {
          DashMark().stroke(ts.colors.onAccent, style: stroke)
        } else {
          CheckMark().trim(from: 0, to: mark.trim).stroke(ts.colors.onAccent, style: stroke)
            .opacity(mark.opacity)
            .animation(TenseigoEase.standard(TenseigoDuration.fast), value: checked)
        }
      }
      .padding(size * 0.125)
    }
    .frame(width: size, height: size)
    .modifier(ChoicePress(shape: shape))
  }

  /// 체크 획 — 켜지면 한 획으로 그어지고(trim 0 → 1), 동작 줄이기는 획 없이 투명도만
  struct Mark: Equatable {
    var trim: CGFloat
    var opacity: Double
  }

  nonisolated static func mark(checked: Bool, reduceMotion: Bool) -> Mark {
    Mark(trim: checked || reduceMotion ? 1 : 0, opacity: checked ? 1 : 0)
  }
}

/// 웹 svg 「M5 12.5 l4.5 4.5 L19 7.5」(24 눈금)
private struct CheckMark: Shape {
  func path(in rect: CGRect) -> Path {
    let k = rect.width / 24
    var p = Path()
    p.move(to: CGPoint(x: rect.minX + 5 * k, y: rect.minY + 12.5 * k))
    p.addLine(to: CGPoint(x: rect.minX + 9.5 * k, y: rect.minY + 17 * k))
    p.addLine(to: CGPoint(x: rect.minX + 19 * k, y: rect.minY + 7.5 * k))
    return p
  }
}

/// 웹 svg 「M6 12h12」(24 눈금)
private struct DashMark: Shape {
  func path(in rect: CGRect) -> Path {
    let k = rect.width / 24
    var p = Path()
    p.move(to: CGPoint(x: rect.minX + 6 * k, y: rect.midY))
    p.addLine(to: CGPoint(x: rect.minX + 18 * k, y: rect.midY))
    return p
  }
}
