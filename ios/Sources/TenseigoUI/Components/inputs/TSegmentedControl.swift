import SwiftUI

/// 세그먼트 칸 하나 — 값 · 글자 · 앞 아이콘 · 꺼짐
public struct TSegmentOption<Value: Hashable & Sendable>: Hashable, Sendable {
  public let value: Value
  public let label: String
  public let icon: TIcon?
  public let disabled: Bool

  public init(value: Value, label: String, icon: TIcon? = nil, disabled: Bool = false) {
    self.value = value
    self.label = label
    self.icon = icon
    self.disabled = disabled
  }
}

/// 몇 개 중 하나 고르기(보기 방식 · 결제 주기). 칸은 모두 같은 너비이고, 고른 표시(손잡이)가 칸 번호만큼 snappy 스프링으로 옮겨 간다.
/// `value: $v` 로 제어하거나 `defaultValue:`(기본 첫 활성 칸)로 스스로 들고 있게 한다. 비활성은 `.disabled(true)`.
public struct TSegmentedControl<Value: Hashable & Sendable>: View {
  /// 칸 높이 md 30 · lg 36
  public enum Size: Sendable {
    case md, lg
  }

  private let label: String
  private let options: [TSegmentOption<Value>]
  private let binding: Binding<Value>?
  private let size: Size
  private let block: Bool
  @State private var own: Value?
  @State private var tick = 0
  /// 키보드 포커스가 있는 칸 — 화살표로 고른 칸으로 함께 옮긴다
  @FocusState private var focus: Int?
  @Environment(\.tenseigo) private var ts
  @Environment(\.isEnabled) private var isEnabled

  /// 고른 값을 앱이 들고 있는 묶음. `block` 이면 부모 너비를 채운다
  public init(_ label: String, options: [TSegmentOption<Value>], value: Binding<Value>, size: Size = .md, block: Bool = false) {
    self.label = label
    self.options = options
    binding = value
    self.size = size
    self.block = block
  }

  /// 고른 값을 묶음이 들고 있는 묶음 — 처음 값을 주지 않으면 첫 활성 칸
  public init(_ label: String, options: [TSegmentOption<Value>], defaultValue: Value? = nil, size: Size = .md, block: Bool = false) {
    self.label = label
    self.options = options
    binding = nil
    self.size = size
    self.block = block
    _own = State(initialValue: defaultValue)
  }

  public var body: some View {
    let current = binding?.wrappedValue ?? own ?? Self.defaultValue(options)
    let index = Self.selectedIndex(of: current, in: options)
    EqualColumns(block: block) {
      ForEach(Array(options.enumerated()), id: \.offset) { i, option in
        Segment(option: option, checked: i == index, size: size) {
          choose(option.value, current: current)
        }
        .focused($focus, equals: i)
      }
    }
    // 화살표로 다음 · 앞 활성 칸을 고르고 포커스도 옮긴다(끝에서 처음으로 돈다)
    .onKeyPress(keys: ChoiceKeys.keys) { press in
      guard isEnabled, let next = Self.keyTarget(press.key, current: focus ?? index, options: options) else { return .ignored }
      choose(options[next].value, current: current)
      focus = next
      return .handled
    }
    .background(alignment: .leading) {
      // 손잡이 — 칸 번호 × 칸 너비. 칸이 같은 너비라 글자 길이를 재지 않는다
      GeometryReader { g in
        let w = g.size.width / CGFloat(max(1, options.count))
        let thumb = Capsule()
        thumb.fill(ts.colors.surface)
          .overlay { thumb.strokeBorder(ts.colors.borderInput, lineWidth: 1) }
          .shadow(color: .black.opacity(ts.elevation[0].opacity), radius: ts.elevation[0].blur / 2, y: ts.elevation[0].y)
          .frame(width: w, height: g.size.height)
          .offset(x: w * CGFloat(index))
          // 동작 줄이기는 바로 옮기고 글자 색만 바뀐다
          .animation(ts.reduceMotion ? nil : ts.springs.snappy, value: index)
      }
      .accessibilityHidden(true)
    }
    .padding(TenseigoComponent.Segmented.padding)
    .background(Capsule().fill(ts.colors.surface2))
    .tenseigoHaptic(.selection, trigger: tick)
    .accessibilityElement(children: .contain)
    .accessibilityLabel(label)
  }

  private func choose(_ value: Value, current: Value?) {
    guard value != current else { return }
    tick += 1
    if let binding { binding.wrappedValue = value } else { own = value }
  }

  /// 화살표 키가 고를 칸 번호 — 꺼진 칸은 건너뛴다. 갈 곳이 없거나 다른 키면 nil
  nonisolated static func keyTarget(_ key: KeyEquivalent, current: Int, options: [TSegmentOption<Value>]) -> Int? {
    let delta = ChoiceKeys.delta(key)
    guard delta != 0 else { return nil }
    return ChoiceKeys.step(from: current, by: delta, enabled: options.map { !$0.disabled })
  }

  /// 처음 값 — 첫 활성 칸(다 꺼졌으면 첫 칸)
  nonisolated static func defaultValue(_ options: [TSegmentOption<Value>]) -> Value? {
    (options.first { !$0.disabled } ?? options.first)?.value
  }

  /// 고른 칸 번호 — 값이 목록에 없으면 첫 칸(웹과 같다)
  nonisolated static func selectedIndex(of value: Value?, in options: [TSegmentOption<Value>]) -> Int {
    options.firstIndex { $0.value == value } ?? 0
  }

  /// 옆 여백(md 12 · lg 16) 중 칸이 좁으면 먼저 줄어드는 몫 — 나머지 space.1 은 늘 남는다
  nonisolated static func sidePadding(_ size: Size) -> CGFloat {
    size == .md ? TenseigoSpace.s2 : TenseigoSpace.s3
  }

  nonisolated static func minHeight(_ size: Size) -> CGFloat {
    size == .md ? TenseigoComponent.Segmented.heightMd : TenseigoComponent.Segmented.heightLg
  }

  private struct Segment: View {
    let option: TSegmentOption<Value>
    let checked: Bool
    let size: Size
    let select: () -> Void
    @Environment(\.tenseigo) private var ts
    @Environment(\.isEnabled) private var isEnabled

    var body: some View {
      let side = TSegmentedControl.sidePadding(size)
      // md 는 caption 을 600 으로(웹 font-semibold), lg 는 label 그대로
      let style = size == .md ? ts.type.caption : ts.type.label
      let weight: Font.Weight = size == .md ? .semibold : style.weight
      Button(action: select) {
        HStack(spacing: 0) {
          // 칸이 좁으면 이 빈 칸이 먼저 줄어 글자 자리를 내준다 — 넓을 때 모양은 그대로
          Color.clear.frame(minWidth: 0, idealWidth: side, maxWidth: side)
          HStack(spacing: TenseigoSpace.s1) {
            option.icon?.size(.sm)
            Text(option.label).tenseigoText(style, weight: weight)
              .multilineTextAlignment(.center)
              .fixedSize(horizontal: false, vertical: true)
          }
          .layoutPriority(1)
          Color.clear.frame(minWidth: 0, idealWidth: side, maxWidth: side)
        }
        .padding(TenseigoSpace.s1)
        .frame(maxWidth: .infinity, minHeight: TSegmentedControl.minHeight(size), maxHeight: .infinity)
        .foregroundStyle(checked ? ts.colors.text : ts.colors.textMuted)
        .animation(TenseigoEase.standard(TenseigoDuration.fast), value: checked)
        .contentShape(Capsule())
      }
      .buttonStyle(TPressStyle(shape: Capsule()))
      .disabled(option.disabled)
      .opacity(isEnabled && !option.disabled ? 1 : TenseigoState.disabled)
      .tenseigoHitArea()
      // 읽기 요소의 칸은 그린 알약만큼 — 누르는 영역(44)까지 넓히면 알약 밖 바탕이 섞여 글자 대비를 잘못 잰다
      .contentShape(.accessibility, Capsule())
      .tenseigoFocusRing(cornerRadius: TenseigoRadius.full)
      .accessibilityAddTraits(checked ? .isSelected : [])
    }
  }
}

/// 같은 너비 칸 — 넓이를 주지 않으면 가장 넓은 칸 × 칸 수, 주면 그 안에서 나눈다(좁으면 칸 글이 줄을 바꾸고 높아진다). block 이면 늘 주어진 넓이를 채운다
struct EqualColumns: Layout {
  let block: Bool

  /// 칸 하나의 너비
  static func columnWidth(proposed: CGFloat?, ideals: [CGFloat], block: Bool) -> CGFloat {
    guard !ideals.isEmpty else { return 0 }
    let natural = ideals.max() ?? 0
    guard let proposed, proposed.isFinite else { return natural }
    let each = proposed / CGFloat(ideals.count)
    return block ? each : min(natural, each)
  }

  func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize {
    let w = width(proposal, subviews)
    let h = subviews.map { $0.sizeThatFits(ProposedViewSize(width: w, height: nil)).height }.max() ?? 0
    return CGSize(width: w * CGFloat(subviews.count), height: h)
  }

  func placeSubviews(in bounds: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
    let w = bounds.width / CGFloat(max(1, subviews.count))
    for (i, s) in subviews.enumerated() {
      s.place(at: CGPoint(x: bounds.minX + w * CGFloat(i), y: bounds.minY), proposal: ProposedViewSize(width: w, height: bounds.height))
    }
  }

  private func width(_ proposal: ProposedViewSize, _ subviews: Subviews) -> CGFloat {
    let ideals = subviews.map { $0.sizeThatFits(.unspecified).width }
    return Self.columnWidth(proposed: proposal.width, ideals: ideals, block: block)
  }
}
