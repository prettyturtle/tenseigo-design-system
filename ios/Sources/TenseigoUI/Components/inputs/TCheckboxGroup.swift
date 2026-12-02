import SwiftUI

/// 여러 개 고르기 — 묶음 이름 하나 아래 체크 상자 여러 개. 고른 값들은 보기 순서대로 돌려준다.
/// `max` 에 닿으면 안 고른 상자를 꺼서 더 고를 수 없게 하고, `min` 은 한 번 고른 뒤에야 오류로 알린다.
public struct TCheckboxGroup: View {
  public enum Orientation: Sendable, CaseIterable {
    case vertical, horizontal
  }

  /// 줄 사이 간격 — sm = space.1(촘촘한 목록) · md = space.2. 주지 않으면 띄우지 않는다
  public enum Spacing: Sendable, CaseIterable {
    case sm, md
  }

  private let label: String
  private let variant: TCheckbox.Variant
  private let orientation: Orientation
  private let options: [TCheckboxOption]
  @Binding private var value: [String]
  private let spacing: Spacing?
  private let hideLabel: Bool
  private let min: Int?
  private let max: Int?
  private let invalid: Bool
  private let help: String?
  private let disabled: Bool
  @State private var touched = false
  @Environment(\.tenseigo) private var ts

  /// `help` 를 주면 min · max 기본 안내 대신 그것을 쓴다. `invalid` 는 제출했는데 비었을 때처럼 부르는 쪽이 정하는 오류
  public init(
    _ label: String,
    variant: TCheckbox.Variant = .default,
    orientation: Orientation = .vertical,
    options: [TCheckboxOption],
    value: Binding<[String]>,
    spacing: Spacing? = nil,
    hideLabel: Bool = false,
    min: Int? = nil,
    max: Int? = nil,
    invalid: Bool = false,
    help: String? = nil,
    disabled: Bool = false
  ) {
    self.label = label
    self.variant = variant
    self.orientation = orientation
    self.options = options
    _value = value
    self.spacing = spacing
    self.hideLabel = hideLabel
    self.min = min
    self.max = max
    self.invalid = invalid
    self.help = help
    self.disabled = disabled
  }

  public var body: some View {
    let status = Self.status(count: value.count, min: min, max: max, touched: touched, invalid: invalid, help: help, text: ts.messages.ui)
    let card = variant == .card
    let order = options.map(\.value)
    ChoiceGroupFrame(label: label, hideLabel: hideLabel, help: status.help, invalid: status.invalid) {
      ChoiceStack(horizontal: orientation == .horizontal, card: card, gap: spacing.map { $0 == .sm ? TenseigoSpace.s1 : TenseigoSpace.s2 } ?? 0) {
        ForEach(options) { o in
          let checked = value.contains(o.value)
          let full = status.limit == .full && !checked
          CheckboxControl(
            label: Text(o.label),
            description: o.description,
            checked: Binding(
              get: { value.contains(o.value) },
              set: { on in
                touched = true
                value = Self.toggleInOrder(value, o.value, on: on, order: order)
              }
            ),
            invalid: status.invalid,
            card: card ? ChoiceCardParts(media: o.media, trailing: o.trailing, column: orientation == .horizontal) : nil,
            // 최대에 닿아 꺼진 상자는 까닭을 함께 읽어 준다
            hint: full ? status.help : nil
          )
          .disabled(o.disabled || full)
        }
      }
    }
    .disabled(disabled)
  }

  /// 켜면 보기 순서 자리에 넣고, 끄면 뺀다(보기에 없는 값은 뒤에 그대로) — 웹 `toggleInOrder` 와 같다
  nonisolated static func toggleInOrder(_ values: [String], _ value: String, on: Bool, order: [String]) -> [String] {
    var set = Set(values)
    if on { set.insert(value) } else { set.remove(value) }
    var rest: [String] = []
    for v in values where set.contains(v) && !order.contains(v) && !rest.contains(v) { rest.append(v) }
    if on, !order.contains(value), !rest.contains(value) { rest.append(value) }
    return order.filter(set.contains) + rest
  }

  /// 고른 개수가 min · max 에 견줘 어떤가 — 웹 `checkboxGroupLimit` 와 같다
  enum Limit: Equatable {
    case under, full, over
  }

  nonisolated static func limit(count: Int, min: Int?, max: Int?) -> Limit? {
    if let max, count > max { return .over }
    if let min, count < min { return .under }
    if let max, count == max { return .full }
    return nil
  }

  struct Status: Equatable {
    var limit: Limit?
    var invalid: Bool
    var help: String?
  }

  /// 오류 여부와 안내 글 — 모자람은 한 번 고른 뒤에만 오류, 꽉 참 · 넘침은 최대 안내
  nonisolated static func status(count: Int, min: Int?, max: Int?, touched: Bool, invalid: Bool, help: String?, text: TenseigoMessages.UI) -> Status {
    let limit = limit(count: count, min: min, max: max)
    let limitError = limit == .over || (limit == .under && touched)
    let auto: String? =
      if let max, limit == .over || limit == .full { TenseigoMessages.fill(text.checkboxGroupMax, ["n": max]) }
      else if let min, limitError { TenseigoMessages.fill(text.checkboxGroupMin, ["n": min]) }
      else { nil }
    return Status(limit: limit, invalid: invalid || limitError, help: help ?? auto)
  }
}
