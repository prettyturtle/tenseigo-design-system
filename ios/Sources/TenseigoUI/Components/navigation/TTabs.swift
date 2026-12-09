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
/// 패널 길이 차이가 크면 `panelHeight: .selected` 로 고른 패널 높이만 차지한다.
public struct TTabs: View {
  /// underline = 화면 구역(밑줄 표시) · soft = 카드 안 좁은 곳(옅은 알약)
  public enum Variant: Sendable, CaseIterable {
    case underline, soft
  }

  /// 패널 자리 높이 — tallest = 가장 큰 패널(탭을 바꿔도 아래가 그대로) · selected = 고른 패널만(바꿀 때 높이가 gentle 스프링).
  /// selected 는 고른 패널 하나만 그리므로 패널 안 상태(입력 · 펼침)는 패널 밖(@State · 모델)에 둔다. swipeable 이면 쓰지 않는다
  public enum PanelHeight: Sendable, CaseIterable {
    case tallest, selected
  }

  private let variant: Variant
  private let label: String
  private let items: [TTabItem]
  private let binding: Binding<String>?
  private let fill: Bool
  private let swipeable: Bool
  private let panelHeight: PanelHeight
  private let onChange: ((String) -> Void)?
  /// 화면에 보이는 탭 — 제어형이면 앱 값을 따라간다(움직임은 이 값에만)
  @State private var own: String
  @State private var tick = 0
  /// 탭 줄이 넘쳐 굴리는 중인가 — 안 넘치면 포커스 고리가 양옆으로도 삐져나와도 되게 자르지 않는다
  @State private var overflows = false
  /// panelHeight .selected 에서 그리는 패널 — 탭 표시(snappy)와 따로 gentle 로 바꿔 아래 내용도 같은 스프링으로 따라오게. 모드와 상관없이 늘 고른 탭을 따라간다
  @State private var panel: String
  /// 높이가 움직이는 동안만 패널 아래를 자른다 — 멈춰 있으면 그림자 · 툴팁이 잘리지 않게
  @State private var resizing = false
  /// 연달아 바꾸면 앞 움직임의 끝 알림이 뒤 움직임 도중에 오므로, 마지막 움직임만 자르기를 끈다
  @State private var resizeRun = 0
  @Namespace private var mark
  @Environment(\.tenseigo) private var ts

  /// 지금 탭을 부르는 쪽이 가진다. `label` 은 탭 줄의 읽어 주는 이름, `fill` 은 탭을 같은 너비로 줄을 채운다
  public init(variant: Variant = .underline, label: String, value: Binding<String>, items: [TTabItem], fill: Bool = false, swipeable: Bool = false, panelHeight: PanelHeight = .tallest) {
    self.variant = variant
    self.label = label
    self.items = items
    binding = value
    self.fill = fill
    self.swipeable = swipeable
    self.panelHeight = panelHeight
    onChange = nil
    _own = State(initialValue: value.wrappedValue)
    _panel = State(initialValue: TTabsRules.resolved(value.wrappedValue, items) ?? "")
  }

  /// 탭이 스스로 기억한다 — 처음은 `defaultValue`(비우면 첫 탭), 바뀔 때 `onChange`
  public init(variant: Variant = .underline, label: String, defaultValue: String? = nil, items: [TTabItem], fill: Bool = false, swipeable: Bool = false, panelHeight: PanelHeight = .tallest, onChange: ((String) -> Void)? = nil) {
    self.variant = variant
    self.label = label
    self.items = items
    binding = nil
    self.fill = fill
    self.swipeable = swipeable
    self.panelHeight = panelHeight
    self.onChange = onChange
    _own = State(initialValue: defaultValue ?? items.first?.id ?? "")
    _panel = State(initialValue: TTabsRules.resolved(defaultValue ?? items.first?.id, items) ?? "")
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
    .onChange(of: current) { _, next in
      var still = Transaction()
      still.disablesAnimations = true
      // 다른 모드에서도 따라가 두어야 나중에 .selected 로 바뀌었을 때 엉뚱한 패널을 그리지 않는다
      guard panelHeight == .selected, !swipeable else {
        withTransaction(still) { panel = next }
        return
      }
      resizeRun += 1
      let run = resizeRun
      withTransaction(still) { resizing = !ts.reduceMotion }
      // 동작 줄이기면 높이는 바로, 새 패널의 투명도만 움직인다
      withAnimation(TTabsRules.panelResize(reduceMotion: ts.reduceMotion, springs: ts.springs)) { panel = next } completion: {
        guard run == resizeRun else { return }
        withTransaction(still) { resizing = false }
      }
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
    } else if panelHeight == .selected {
      // 고른 패널 하나만 — 자리가 그 패널 높이로 줄고 늘며, 새 패널은 투명도로 나타난다(나가는 패널은 바로 빠진다, 웹 invisible)
      ZStack(alignment: .topLeading) {
        if let item = items.first(where: { $0.id == panel }) {
          (item.content ?? AnyView(EmptyView()))
            .frame(maxWidth: .infinity, alignment: .topLeading)
            .id(item.id)
            .transition(.asymmetric(insertion: .opacity.animation(TenseigoEase.standard(TenseigoDuration.base)), removal: .identity))
        }
      }
      .frame(maxWidth: .infinity, alignment: .topLeading)
      // 높이가 자라는 동안 새 패널이 아래 내용 위로 삐져나오지 않게. mask 를 붙였다 떼면 패널 상태가 날아가므로 늘 걸고 모양만 바꾼다
      .mask { PanelClip(resizing: resizing) }
      .padding(.top, TenseigoSpace.s4)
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

/// panelHeight .selected 의 자르기 — 멈춰 있으면 사실상 자르지 않고, 움직이는 동안만 아래를 칸에 맞춘다
private struct PanelClip: Shape {
  let resizing: Bool

  func path(in rect: CGRect) -> Path {
    Path(TTabsRules.panelClip(rect, resizing: resizing))
  }
}

/// 화면과 테스트가 같이 쓰는 규칙
enum TTabsRules {
  /// 움직이는 동안은 좌우 · 위를 포커스 고리만큼(space.2) 열고 아래는 칸에 맞춘다.
  /// hako-debt: 멈춰 있을 때는 칸 크기만큼만 넓혀 둔다 — 패널보다 큰 툴팁이 패널 밖으로 나가면 잘린다. 그런 화면이 생기면 mask 대신 잘리지 않는 겹(overlay)으로
  static func panelClip(_ rect: CGRect, resizing: Bool) -> CGRect {
    guard resizing else { return rect.insetBy(dx: -rect.width, dy: -rect.height) }
    let o = TenseigoSpace.s2
    return CGRect(x: rect.minX - o, y: rect.minY - o, width: rect.width + o * 2, height: rect.height + o)
  }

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

  /// panelHeight .selected 의 높이 움직임 — gentle 스프링, 동작 줄이기면 없음(바로)
  static func panelResize(reduceMotion: Bool, springs: TenseigoSprings) -> Animation? {
    reduceMotion ? nil : springs.gentle
  }

  /// 읽어 주는 이름 — 라벨 + 개수
  static func accessibilityText(label: String, count: Int?) -> String {
    count.map { "\(label) \($0)" } ?? label
  }
}
