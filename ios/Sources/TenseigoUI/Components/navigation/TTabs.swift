import SwiftUI

/// TTabs 의 탭 하나 — 라벨 · 아이콘 · 개수와 그 탭의 패널(없으면 탭 줄만 — 거르기 등)
public struct TTabItem: Identifiable {
  public let id: String
  public let label: String
  public let icon: TIcon?
  public let count: Int?
  public let disabled: Bool
  let content: AnyView?

  /// 패널 없이 탭 줄만(목록 거르기 등)
  public init(id: String, label: String, icon: TIcon? = nil, count: Int? = nil, disabled: Bool = false) {
    self.id = id
    self.label = label
    self.icon = icon
    self.count = count
    self.disabled = disabled
    content = nil
  }

  // 탭마다 패널 모양이 달라 한 배열에 담으려면 지워야 한다(AnyView)
  public init(id: String, label: String, icon: TIcon? = nil, count: Int? = nil, disabled: Bool = false, @ViewBuilder content: () -> some View) {
    self.id = id
    self.label = label
    self.icon = icon
    self.count = count
    self.disabled = disabled
    self.content = AnyView(content())
  }
}

/// 같은 화면 안 구역 바꾸기. 표시가 고른 탭으로 미끄러지고, 패널은 한 칸에 겹쳐 두어 탭을 바꿔도 아래가 들썩이지 않는다(높이는 가장 큰 패널).
/// 탭 줄이 넘치면 가로로 굴러간다. `swipeable` 이면 패널을 옆으로 밀어 넘기고 넘긴 패널의 탭이 골라진다 — 이때 패널 높이는 부르는 쪽이 `.frame` 으로 준다.
public struct TTabs: View {
  /// underline = 화면 구역(밑줄 표시) · soft = 카드 안 좁은 곳(옅은 알약)
  public enum Variant: Sendable, CaseIterable {
    case underline, soft
  }

  private let variant: Variant
  private let label: String
  private let items: [TTabItem]
  private let binding: Binding<String>?
  private let fill: Bool
  private let swipeable: Bool
  private let onChange: ((String) -> Void)?
  /// 화면에 보이는 탭 — 제어형이면 앱 값을 따라간다(움직임은 이 값에만)
  @State private var own: String
  @State private var tick = 0
  /// 탭 줄이 넘쳐 굴리는 중인가 — 안 넘치면 포커스 고리가 양옆으로도 삐져나와도 되게 자르지 않는다
  @State private var overflows = false
  @Namespace private var mark
  @Environment(\.tenseigo) private var ts

  /// 지금 탭을 부르는 쪽이 가진다. `label` 은 탭 줄의 읽어 주는 이름, `fill` 은 탭을 같은 너비로 줄을 채운다
  public init(variant: Variant = .underline, label: String, value: Binding<String>, items: [TTabItem], fill: Bool = false, swipeable: Bool = false) {
    self.variant = variant
    self.label = label
    self.items = items
    binding = value
    self.fill = fill
    self.swipeable = swipeable
    onChange = nil
    _own = State(initialValue: value.wrappedValue)
  }

  /// 탭이 스스로 기억한다 — 처음은 `defaultValue`(비우면 첫 탭), 바뀔 때 `onChange`
  public init(variant: Variant = .underline, label: String, defaultValue: String? = nil, items: [TTabItem], fill: Bool = false, swipeable: Bool = false, onChange: ((String) -> Void)? = nil) {
    self.variant = variant
    self.label = label
    self.items = items
    binding = nil
    self.fill = fill
    self.swipeable = swipeable
    self.onChange = onChange
    _own = State(initialValue: defaultValue ?? items.first?.id ?? "")
  }

  /// 고른 탭 — 없는 id · 꺼진 탭 · 빈 값이면 첫 켜진 탭(웹 resolveTabValue)
  private var current: String { TTabsRules.resolved(own, items) ?? "" }

  public var body: some View {
    VStack(alignment: .leading, spacing: 0) {
      tabRow
      if items.contains(where: { $0.content != nil }) { panels }
    }
    .tenseigoHaptic(.selection, trigger: tick)
    // 바깥에서 바꾼 탭도 누를 때와 같은 움직임으로
    .onChange(of: binding?.wrappedValue) { _, next in
      guard let next, next != own else { return }
      withAnimation(motion) { own = next }
    }
  }

  private var motion: Animation { ts.reduceMotion ? TenseigoEase.standard(TenseigoDuration.base) : ts.springs.snappy }

  private func select(_ id: String) {
    // 꺼진 탭으로는 가지 않는다 — 밀어 넘기기가 꺼진 패널에 닿아도
    guard id != current, items.contains(where: { $0.id == id && !$0.disabled }) else { return }
    tick += 1
    if let binding {
      // 앱 바인딩은 움직임 없이 쓴다 — 그 값을 읽는 앱 화면까지 함께 움직이지 않게. 화면은 앱이 받아들인 값을 따른다
      var plain = Transaction()
      plain.disablesAnimations = true
      withTransaction(plain) { binding.wrappedValue = id }
      withAnimation(motion) { own = binding.wrappedValue }
    } else {
      withAnimation(motion) { own = id }
    }
    onChange?(id)
  }

  @ViewBuilder private var tabRow: some View {
    let row = HStack(spacing: variant == .soft ? TenseigoSpace.s1 : 0) {
      ForEach(items) { item in tab(item) }
    }
    Group {
      if fill {
        row
      } else {
        // 넘치면 가로로 굴리고, 다 들어가면 굴리지 않는다. ViewThatFits 로 두 벌을 두면 밑줄(matchedGeometryEffect)이 두 벌이 되어 튄다
        ScrollView(.horizontal, showsIndicators: false) { row }
          .scrollBounceBehavior(.basedOnSize, axes: .horizontal)
          // 굴림 칸이 위아래로 삐져나오는 포커스 고리(바깥 3pt + 굵기 절반)를 자르지 않게 — 넘친 탭이 양옆으로 보이지 않도록 가로는 그대로 자른다
          .scrollClipDisabled()
          .onScrollGeometryChange(for: Bool.self) { TTabsRules.overflows(content: $0.contentSize.width, container: $0.containerSize.width) } action: { _, now in overflows = now }
          // 넘치면 가로는 자른다(넘친 탭이 양옆으로 보이지 않게), 다 들어가면 첫 · 끝 탭 고리까지 보이게 가로도 넓힌다
          .mask { Rectangle().padding(.vertical, -TenseigoSpace.s1).padding(.horizontal, overflows ? 0 : -TenseigoSpace.s1) }
          .frame(maxWidth: .infinity, alignment: .leading)
      }
    }
    // 바닥 선은 밑줄 뒤에 — 위에 그리면 고른 탭 밑줄을 1pt 덮어 가늘고 흐리게 보인다(웹은 밑줄이 선 위)
    .background(alignment: .bottom) {
      if variant == .underline { Rectangle().fill(ts.colors.border).frame(height: 1) }
    }
    .accessibilityElement(children: .contain)
    .accessibilityLabel(label)
  }

  private func tab(_ item: TTabItem) -> some View {
    let selected = item.id == current
    let soft = variant == .soft
    return Button { select(item.id) } label: {
      HStack(spacing: TenseigoSpace.s2) {
        if let icon = item.icon { icon.size(.sm) }
        Text(item.label).tenseigoText(ts.type.label).lineLimit(1)
        if let count = item.count {
          Text(String(count))
            .tenseigoText(ts.type.caption)
            .monospacedDigit()
            .foregroundStyle(ts.colors.textSubtle)
        }
      }
      .foregroundStyle(TTabsRules.foreground(variant: variant, selected: selected, colors: ts.colors))
      .padding(.horizontal, soft ? TenseigoSpace.s4 : TenseigoSpace.s3)
      .frame(maxWidth: fill ? .infinity : nil, minHeight: soft ? TenseigoComponent.Tabs.softHeight : TenseigoComponent.Tabs.height)
      .background { marker(selected: selected) }
      .contentShape(Rectangle())
    }
    .buttonStyle(TPressStyle(shape: soft ? AnyShape(Capsule()) : AnyShape(Rectangle())))
    .disabled(item.disabled)
    .opacity(item.disabled ? TenseigoState.disabled : 1)
    .tenseigoHitArea()
    .tenseigoFocusRing(cornerRadius: soft ? TenseigoRadius.full : 0)
    .accessibilityLabel(TTabsRules.accessibilityText(label: item.label, count: item.count))
    .accessibilityAddTraits(selected ? .isSelected : [])
    .accessibilityShowsLargeContentViewer()
  }

  /// 고른 탭 표시 — 밑줄 · 알약이 새 탭으로 미끄러진다(동작 줄이기면 제자리에서 투명도로)
  @ViewBuilder private func marker(selected: Bool) -> some View {
    let shape = Group {
      switch variant {
      case .underline:
        // 밑줄은 양옆 space.2 를 들인 둥근 막대(웹 inset-x-2 rounded-full)
        VStack(spacing: 0) {
          Spacer(minLength: 0)
          Capsule().fill(ts.colors.accentStrong).frame(height: TenseigoComponent.Tabs.indicator)
            .padding(.horizontal, TenseigoSpace.s2)
        }
      case .soft:
        Capsule().fill(ts.colors.accentSoft)
      }
    }
    if ts.reduceMotion {
      shape.opacity(selected ? 1 : 0).animation(TenseigoEase.standard(TenseigoDuration.base), value: selected)
    } else if selected {
      shape.matchedGeometryEffect(id: "mark", in: mark)
    }
  }

  @ViewBuilder private var panels: some View {
    if swipeable {
      TabView(selection: Binding(get: { current }, set: { select($0) })) {
        // 꺼진 탭의 패널은 넘겨 볼 수 없게 뺀다
        ForEach(items.filter { !$0.disabled }) { item in
          (item.content ?? AnyView(EmptyView())).tag(item.id)
        }
      }
      .tabViewStyle(.page(indexDisplayMode: .never))
      .padding(.top, TenseigoSpace.s3)
    } else {
      // 패널을 한 칸에 겹쳐 높이를 가장 큰 것으로 — 탭을 바꿔도 아래가 들썩이지 않는다
      ZStack(alignment: .topLeading) {
        ForEach(items) { item in
          let shown = item.id == current
          (item.content ?? AnyView(EmptyView()))
            .frame(maxWidth: .infinity, alignment: .topLeading)
            .opacity(shown ? 1 : 0)
            .allowsHitTesting(shown)
            .accessibilityHidden(!shown)
            .animation(TenseigoEase.standard(TenseigoDuration.base), value: shown)
        }
      }
      .padding(.top, TenseigoSpace.s4)
    }
  }
}

/// 화면과 테스트가 같이 쓰는 규칙
enum TTabsRules {
  /// 탭 줄이 칸보다 넓은가 — 반올림 오차(0.5pt)는 넘침으로 보지 않는다
  static func overflows(content: CGFloat, container: CGFloat) -> Bool {
    content > container + 0.5
  }

  /// 글자색 — underline 은 고르면 text, soft 는 accentStrong, 아니면 textMuted. 굵기는 바꾸지 않아 탭 폭이 그대로
  static func foreground(variant: TTabs.Variant, selected: Bool, colors c: TenseigoColors) -> Color {
    guard selected else { return c.textMuted }
    return variant == .soft ? c.accentStrong : c.text
  }

  /// 고른 탭 id — 켜진 탭에 있으면 그대로, 아니면 첫 켜진 탭. 켜진 탭이 없으면 nil(웹 resolveTabValue)
  static func resolved(_ value: String?, _ items: [TTabItem]) -> String? {
    items.contains { $0.id == value && !$0.disabled } ? value : items.first { !$0.disabled }?.id
  }

  /// 읽어 주는 이름 — 라벨 + 개수
  static func accessibilityText(label: String, count: Int?) -> String {
    count.map { "\(label) \($0)" } ?? label
  }
}
