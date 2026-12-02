import SwiftUI

/// 하나만 고르기 — 묶음 이름 하나 아래 라디오 여러 개. 켜지면 가운데 점이 snappy 스프링으로 커진다. 아무것도 안 골랐으면 값은 빈 글("").
public struct TRadioGroup: View {
  public typealias Orientation = TCheckboxGroup.Orientation

  private let label: String
  private let variant: TCheckbox.Variant
  private let orientation: Orientation
  private let options: [TRadioOption]
  @Binding private var value: String
  private let hideLabel: Bool
  private let invalid: Bool
  private let help: String?
  private let disabled: Bool
  /// 키보드 포커스가 있는 보기 — 화살표로 고른 칸으로 함께 옮긴다
  @FocusState private var focus: String?
  @Environment(\.tenseigo) private var ts

  /// `invalid` 는 꼭 골라야 하는데 안 골랐을 때 — 오류 문구는 `help` 로
  public init(
    _ label: String,
    variant: TCheckbox.Variant = .default,
    orientation: Orientation = .vertical,
    options: [TRadioOption],
    value: Binding<String>,
    hideLabel: Bool = false,
    invalid: Bool = false,
    help: String? = nil,
    disabled: Bool = false
  ) {
    self.label = label
    self.variant = variant
    self.orientation = orientation
    self.options = options
    _value = value
    self.hideLabel = hideLabel
    self.invalid = invalid
    self.help = help
    self.disabled = disabled
  }

  public var body: some View {
    let card = variant == .card
    ChoiceGroupFrame(label: label, hideLabel: hideLabel, help: help, invalid: invalid) {
      ChoiceStack(horizontal: orientation == .horizontal, card: card, gap: 0) {
        ForEach(options) { o in
          let checked = value == o.value
          ChoiceRow(
            label: Text(o.label),
            description: o.description,
            card: card ? ChoiceCardParts(media: o.media, trailing: o.trailing, column: orientation == .horizontal) : nil,
            selected: checked,
            invalid: invalid,
            changesOnTap: Self.changesOnTap(current: value, option: o.value),
            action: { value = o.value }
          ) {
            RadioCircle(checked: checked, invalid: invalid)
          }
          .focused($focus, equals: o.value)
          .accessibilityAddTraits(checked ? .isSelected : [])
          // 오류는 힌트가 아니라 값에(웹 aria-invalid) — 힌트를 끈 사람도 듣는다
          .accessibilityValue(invalid ? ts.messages.ui.invalidState : "")
          .disabled(o.disabled)
        }
      }
      // 화살표로 다음 · 앞 활성 보기를 고르고 포커스도 옮긴다(웹 라디오 묶음 — 끝에서 처음으로 돈다)
      .onKeyPress(keys: ChoiceKeys.keys) { press in
        guard !disabled, let next = Self.keyTarget(press.key, current: focus ?? value, options: options) else { return .ignored }
        value = next
        focus = next
        return .handled
      }
    }
    .disabled(disabled)
  }

  /// 누르면 값이 바뀌는가 — 이미 고른 보기를 다시 누르면 바뀌지 않아 진동하지 않는다
  nonisolated static func changesOnTap(current: String, option: String) -> Bool {
    current != option
  }

  /// 화살표 키가 고를 보기 — 꺼진 보기는 건너뛴다. 갈 곳이 없거나 다른 키면 nil
  nonisolated static func keyTarget(_ key: KeyEquivalent, current: String, options: [TRadioOption]) -> String? {
    let delta = ChoiceKeys.delta(key)
    guard delta != 0, let i = ChoiceKeys.step(from: options.firstIndex { $0.value == current }, by: delta, enabled: options.map { !$0.disabled }) else { return nil }
    return options[i].value
  }
}

/// 22pt 원 — 꺼짐 2pt borderInput · 켜짐 2pt accentStrong + 가운데 점(원의 45%)
struct RadioCircle: View {
  let checked: Bool
  let invalid: Bool
  @Environment(\.tenseigo) private var ts

  var body: some View {
    let size = TenseigoComponent.Radio.size
    let dot = Self.dot(checked: checked, reduceMotion: ts.reduceMotion)
    ZStack {
      Circle().fill(ts.colors.surface)
      Circle().strokeBorder(checked ? ts.colors.accentStrong : invalid ? ts.colors.danger : ts.colors.borderInput, lineWidth: ChoiceGeometry.ring)
      Circle().fill(ts.colors.accentStrong)
        .frame(width: size * 0.45, height: size * 0.45)
        .scaleEffect(dot.scale)
        .opacity(dot.opacity)
        .animation(ts.reduceMotion ? TenseigoEase.standard(TenseigoDuration.fast) : ts.springs.snappy, value: checked)
    }
    .frame(width: size, height: size)
    .modifier(ChoicePress(shape: Circle()))
  }

  /// 점 — 0 → 1배로 커지고, 동작 줄이기는 크기 그대로 투명도만
  struct Dot: Equatable {
    var scale: CGFloat
    var opacity: Double
  }

  nonisolated static func dot(checked: Bool, reduceMotion: Bool) -> Dot {
    Dot(scale: checked || reduceMotion ? 1 : 0, opacity: checked ? 1 : 0)
  }
}
