import SwiftUI
#if os(iOS)
import UIKit
#endif

/// TTabBar 의 탭 하나 — 아이콘 · 라벨 · 새 소식 배지, 가운데 강조(`prominent`) · 동작(`action`)
public struct TTabBarItem: Identifiable, Sendable {
  /// 새 소식 — 없음 · 점(`true`) · 숫자(`3`)
  public enum Badge: Equatable, Sendable, ExpressibleByBooleanLiteral, ExpressibleByIntegerLiteral {
    case none, dot, count(Int)

    public init(booleanLiteral value: Bool) { self = value ? .dot : .none }
    public init(integerLiteral value: Int) { self = .count(value) }
  }

  public let id: String
  public let label: String
  public let icon: TIcon
  public let badge: Badge
  /// 가운데 강조 탭 — 막대 위로 솟은 포인트 색 원. 탭이 홀수(3 · 5)개일 때 가운데 탭에만, 아니면 보통 탭으로 그린다.
  /// 원이 막대 위 화면을 조금(약 23) 가리므로 화면 쪽 목록 끝을 그만큼 더 띄운다
  public let prominent: Bool
  /// 주면 탭이 아니라 동작 — 눌러도 고른 탭이 바뀌지 않고 고른 상태도 없다(가운데 「글쓰기」 등)
  public let action: (@MainActor () -> Void)?

  public init(id: String, label: String, icon: TIcon, badge: Badge = .none, prominent: Bool = false, action: (@MainActor () -> Void)? = nil) {
    self.id = id
    self.label = label
    self.icon = icon
    self.badge = badge
    self.prominent = prominent
    self.action = action
  }
}

/// 앱 아래 탭 막대(탭 3~5개). 고른 탭의 아이콘 뒤 알약이 미끄러지고 아이콘이 톡 튄다. 고른 탭을 다시 누르면 작게 눌렸다 돌아오고 `onReselect`(맨 위로 등)를 부른다.
/// 바탕은 아래 안전 영역(홈 표시줄)까지 칠한다 — TAppScreen 의 bottom 이나 `.safeAreaInset(edge: .bottom)` 에 둔다. 탭 바꿈 · 다시 누름에 선택 진동.
/// TabView 바깥에 `.safeAreaInset` 으로 붙이면 그 자리가 탭 안 굴림 칸까지 내려가지 않는다 — 막대 높이를 재어 탭마다 `.safeAreaPadding(.bottom, 높이)` 를 준다(안 주면 목록 끝이 막대 밑에 깔린다).
/// 화면 키보드가 떠 있는 동안은 막대를 접는다 — 시스템 탭 막대처럼 키보드 뒤에 남고, 키보드 위로 따라 올라와 내용 자리를 줄이지 않는다.
public struct TTabBar: View {
  private let items: [TTabBarItem]
  private let binding: Binding<String>?
  private let label: String?
  private let safeArea: Bool
  private let onChange: ((String) -> Void)?
  private let onReselect: (() -> Void)?
  /// 화면에 보이는 탭 — 제어형이면 앱 값을 따라간다(움직임은 이 값에만)
  @State private var own: String
  /// 사용자가 누를 때만 늘린다 — 앱이 탭을 바꿀 때는 울리지 않게
  @State private var tick = 0
  @Namespace private var pill
  /// 화면 아래에 붙은 화면 키보드가 떠 있는가 — 안전 영역은 놓인 자리마다 달라 키보드 알림으로 안다
  @State private var keyboardDocked = false
  @Environment(\.tenseigo) private var ts

  /// 지금 탭을 부르는 쪽이 가진다
  public init(items: [TTabBarItem], value: Binding<String>, label: String? = nil, safeArea: Bool = true, onReselect: (() -> Void)? = nil) {
    self.items = items
    binding = value
    self.label = label
    self.safeArea = safeArea
    onChange = nil
    self.onReselect = onReselect
    _own = State(initialValue: value.wrappedValue)
  }

  /// 탭이 스스로 기억한다 — 처음은 `defaultValue`(비우면 동작이 아닌 첫 탭), 바뀔 때 `onChange`
  public init(items: [TTabBarItem], defaultValue: String? = nil, label: String? = nil, safeArea: Bool = true, onChange: ((String) -> Void)? = nil, onReselect: (() -> Void)? = nil) {
    self.items = items
    binding = nil
    self.label = label
    self.safeArea = safeArea
    self.onChange = onChange
    self.onReselect = onReselect
    _own = State(initialValue: Self.initialValue(defaultValue, items))
  }

  public var body: some View {
    Group {
      if keyboardDocked {
        // 키보드가 떠 있으면 자리를 비운다 — 알림을 받는 뷰는 남겨 키보드가 내려가면 다시 그린다
        Color.clear.frame(height: 0).accessibilityHidden(true)
      } else {
        bar
      }
    }
    // 바깥에서 바꾼 탭도 누를 때와 같은 움직임으로 — 막대를 접은 동안에도 따라가게 바깥에 둔다
    .onChange(of: binding?.wrappedValue) { _, next in
      guard let next, next != own else { return }
      withAnimation(motion) { own = next }
    }
    #if os(iOS)
    .onReceive(NotificationCenter.default.publisher(for: UIResponder.keyboardWillChangeFrameNotification)) { note in
      guard let frame = note.userInfo?[UIResponder.keyboardFrameEndUserInfoKey] as? CGRect else { return }
      keyboardDocked = Self.keyboardDocked(frame: frame, screenHeight: (note.object as? UIScreen)?.bounds.height)
    }
    .onReceive(NotificationCenter.default.publisher(for: UIResponder.keyboardWillHideNotification)) { _ in keyboardDocked = false }
    #endif
  }

  /// 키보드가 화면 아래 가장자리에 붙어 떠 있는가 — 하드웨어 키보드(화면 밖) · 아이패드의 떠 있는 키보드는 막대를 가리지 않으므로 아니다
  nonisolated static func keyboardDocked(frame: CGRect, screenHeight: CGFloat?) -> Bool {
    guard frame.height > 0, let screenHeight else { return false }
    return frame.minY < screenHeight && frame.maxY >= screenHeight - 1
  }

  private var bar: some View {
    let current = Self.resolved(own, items) ?? ""
    let center = Self.prominentIndex(items)
    #if DEBUG
    for item in Self.misplacedProminent(items) {
      ProminentWarning.once("TTabBar: prominent 는 탭이 홀수(3 · 5)개일 때 가운데 탭에만 줄 수 있습니다 — 보통 탭으로 그립니다: \"\(item)\"")
    }
    #endif
    return HStack(spacing: 0) {
      ForEach(Array(items.enumerated()), id: \.element.id) { index, item in
        TabBarButton(item: item, selected: item.action == nil && item.id == current, prominent: index == center, pill: pill) { press(item, current: current) }
          // 좁은 폭에서 원이 이웃 칸을 살짝 덮는다 — 원이 이웃 위로 오게
          .zIndex(index == center ? 1 : 0)
      }
    }
    .padding(.horizontal, TenseigoSpace.s1)
    .frame(minHeight: TenseigoComponent.TabBar.height)
    // 위 선은 보통 내용 위에, 가운데 원이 있으면 원 뒤에 — 원의 면 색 고리가 선을 끊어 보이게
    .overlay(alignment: .top) { if center == nil { topLine } }
    .background(alignment: .top) { if center != nil { topLine } }
    .background(ts.colors.surface, ignoresSafeAreaEdges: safeArea ? .bottom : [])
    .tenseigoHaptic(.selection, trigger: tick)
    .accessibilityElement(children: .contain)
    .accessibilityLabel(label ?? ts.messages.ui.tabBar)
  }

  private var topLine: some View { Rectangle().fill(ts.colors.border).frame(height: 1) }

  private var motion: Animation? { ts.reduceMotion ? TenseigoEase.standard(TenseigoDuration.base) : ts.springs.snappy }

  private func press(_ item: TTabBarItem, current: String) {
    tick += 1
    let id: String
    switch Self.pressOutcome(item, current: current) {
    case .action:
      item.action?()
      return
    case .reselect:
      onReselect?()
      return
    case .select(let next):
      id = next
    }
    if let binding {
      // 앱 바인딩은 움직임 없이 쓴다 — 그 값을 읽는 앱 화면(탭 내용 · 「지금 탭」 글)까지 함께 움직이지 않게. 화면은 앱이 받아들인 값을 따른다
      var plain = Transaction()
      plain.disablesAnimations = true
      withTransaction(plain) { binding.wrappedValue = id }
      withAnimation(motion) { own = binding.wrappedValue }
    } else {
      withAnimation(motion) { own = id }
    }
    onChange?(id)
  }

  // MARK: - 화면과 테스트가 같이 쓰는 규칙

  /// 고른 탭 id — 목록에 있으면 그대로, 없거나 비었으면 동작이 아닌 첫 탭(웹 resolveTabValue 와 같은 보정)
  nonisolated static func resolved(_ value: String?, _ items: [TTabBarItem]) -> String? {
    items.contains { $0.id == value } ? value : (items.first { $0.action == nil } ?? items.first)?.id
  }

  /// 원으로 그릴 가운데 탭 자리 — 탭이 홀수 개이고 가운데 탭이 prominent 일 때만. 다른 자리의 prominent 는 보통 탭(개발 중 경고)
  nonisolated static func prominentIndex(_ items: [TTabBarItem]) -> Int? {
    let middle = middleIndex(items)
    return middle >= 0 && items[middle].prominent ? middle : nil
  }

  /// 가운데가 아닌 자리에 준 prominent 의 id — 개발 중 경고할 것
  nonisolated static func misplacedProminent(_ items: [TTabBarItem]) -> [String] {
    let middle = middleIndex(items)
    return items.enumerated().filter { $0.element.prominent && $0.offset != middle }.map(\.element.id)
  }

  private nonisolated static func middleIndex(_ items: [TTabBarItem]) -> Int {
    items.count % 2 == 1 ? (items.count - 1) / 2 : -1
  }

  /// 비제어 막대의 처음 탭 — defaultValue, 없으면 동작이 아닌 첫 탭
  nonisolated static func initialValue(_ defaultValue: String?, _ items: [TTabBarItem]) -> String {
    defaultValue ?? items.first { $0.action == nil }?.id ?? ""
  }

  /// 누름의 결과 — 동작 탭은 그 일만(고른 탭 · onReselect 그대로), 고른 탭이면 다시 누름, 아니면 고름
  enum PressOutcome: Equatable {
    case action, reselect, select(String)
  }

  nonisolated static func pressOutcome(_ item: TTabBarItem, current: String) -> PressOutcome {
    if item.action != nil { return .action }
    return item.id == current ? .reselect : .select(item.id)
  }

  /// 버튼이 읽는 이름 — 라벨 + 「, 새 소식」 · 「, 새 소식 N개」(99 넘으면 99+)
  nonisolated static func accessibilityText(label: String, badge: TTabBarItem.Badge, messages ui: TenseigoMessages.UI) -> String {
    switch badge {
    case .none: label
    case .dot: label + ui.tabNew
    case .count(let n) where n > 0: label + TenseigoMessages.fill(ui.tabNewCount, ["n": TBadge.countText(n, max: 99)])
    case .count: label
    }
  }

  /// 고른 순간 아이콘이 이 배에서 bouncy 로 돌아온다 · 다시 누르면 이 배에서 snappy 로
  nonisolated static let selectFrom: CGFloat = 0.82 // tokens-only: 웹 TabBar 의 고름 튀기 시작 크기(토큰 없음)
  nonisolated static let reselectFrom: CGFloat = 0.88 // tokens-only: 웹 TabBar 의 다시 누름 시작 크기(토큰 없음)
  /// 동작 줄이기에서 다시 누름 — 투명도 0.55 → 1
  nonisolated static let reselectReducedFrom = 0.55 // tokens-only: 웹 TabBar 의 다시 누름 동작 줄이기 투명도(토큰 없음)
}

private struct TabBarButton: View {
  let item: TTabBarItem
  let selected: Bool
  /// 막대 위로 솟은 가운데 원으로 그리는가 — 홀수 개의 가운데 칸만
  let prominent: Bool
  let pill: Namespace.ID
  let action: () -> Void
  /// 고른 순간 · 다시 누를 때만 늘린다 — 고름이 풀릴 때는 튀지 않게
  @State private var picked = 0
  @State private var reselect = 0
  /// 가운데 원이 칸 안에서 차지한 자리 — 누르는 영역 · 누름 겹을 원까지 넓힌다
  @State private var circle: CGRect = .zero
  @FocusState private var focused: Bool
  @Environment(\.tenseigo) private var ts

  var body: some View {
    Group {
      if prominent {
        button
          .buttonStyle(TPressStyle(shape: CircleAt(frame: circle)))
          // 원 안 누름 · 올림 겹은 원 위 글자색(onAccent)으로 — 웹 bg-current. 라벨 색은 안쪽 foregroundStyle 이 이긴다
          .foregroundStyle(ts.colors.onAccent)
          .focused($focused)
          .focusEffectDisabled()
      } else {
        button
          .buttonStyle(TPressStyle(shape: RoundedRectangle(cornerRadius: TenseigoRadius.lg)))
          .tenseigoFocusRing(cornerRadius: TenseigoRadius.lg)
      }
    }
    .accessibilityLabel(TTabBar.accessibilityText(label: item.label, badge: item.badge, messages: ts.messages.ui))
    .accessibilityAddTraits(selected ? .isSelected : [])
    // 큰 글자에서 한 줄로 줄어든 라벨 — 길게 누르면 크게 보인다(시스템 탭 막대와 같다)
    .accessibilityShowsLargeContentViewer { Text(item.label) }
    .onChange(of: selected) { _, now in if now { picked += 1 } }
  }

  private var button: some View {
    Button {
      if selected { reselect += 1 }
      action()
    } label: {
      VStack(spacing: TenseigoSpace.s1) {
        ZStack {
          if prominent {
            // 아래 끝을 알약 자리 아래 끝에 맞춰 위로 솟는다 — 라벨 자리가 다른 탭과 같다. 원이 곧 강조라 알약은 없다
            Color.clear.overlay(alignment: .bottom) { centerCircle }
          } else {
            indicator
            icon
          }
        }
        .frame(width: TenseigoComponent.TabBar.indicatorWidth, height: TenseigoComponent.TabBar.indicatorHeight)
        .overlay(alignment: .topLeading) { if !prominent { badge } }
        Text(item.label)
          .tenseigoText(ts.type.caption, weight: .semibold)
          .lineLimit(1)
          .padding(.horizontal, TenseigoSpace.s1)
      }
      .foregroundStyle(selected ? ts.colors.accentStrong : ts.colors.textSubtle)
      .frame(maxWidth: .infinity, minHeight: TenseigoComponent.TabBar.height)
      .coordinateSpace(.named(TabBarCell.space))
      .contentShape(prominent ? AnyShape(CellAndCircle(circle: circle)) : AnyShape(Rectangle()))
    }
  }

  private var icon: some View {
    item.icon.size(.lg)
      .accessibilityHidden(true)
      .tenseigoPop(from: TTabBar.selectFrom, trigger: picked)
      .modifier(ReselectPop(trigger: reselect))
  }

  /// 가운데 원 — accent 바탕 · onAccent 아이콘, 둘레에 막대 면 색 고리 + 그림자 2. 배지는 원 오른쪽 위 둘레, 포커스 고리는 원 바깥
  private var centerCircle: some View {
    let size = TenseigoComponent.TabBar.centerSize
    return icon
      .foregroundStyle(ts.colors.onAccent)
      .frame(width: size, height: size)
      .background(Circle().fill(ts.colors.accent))
      .background {
        Circle().fill(ts.colors.surface)
          .padding(-TenseigoComponent.TabBar.centerRing)
          .tenseigoShadow(ts.elevation[1])
      }
      .overlay(alignment: .topTrailing) {
        if let mark = TTabBar.mark(item.badge) {
          mark
            .background { Capsule().fill(ts.colors.surface).padding(-TIndicator.ringWidth) }
            .fixedSize()
            .padding(TenseigoSpace.s1)
            .allowsHitTesting(false)
        }
      }
      .overlay {
        Circle()
          .stroke(ts.colors.focus, lineWidth: FocusRingGeometry.width)
          .padding(-FocusRingGeometry.outset)
          .opacity(focused ? 1 : 0)
          .allowsHitTesting(false)
      }
      .onGeometryChange(for: CGRect.self) { $0.frame(in: .named(TabBarCell.space)) } action: { circle = $0 }
  }

  /// 배지 — 웹(top-0 left-1/2 ml-2)처럼 알약 칸(56×32) 위끝에, 왼쪽 끝은 칸 가운데에서 space.2 오른쪽 — 아이콘 오른쪽 위에 걸친다.
  /// alignmentGuide 로 옮기면 겹친 칸이 무시해 아이콘을 덮었다 — 제 크기(fixedSize)로 두고 offset 으로 옮긴다
  @ViewBuilder private var badge: some View {
    if let mark = TTabBar.mark(item.badge) {
      mark
        .background { Capsule().fill(ts.colors.surface).padding(-TIndicator.ringWidth) }
        .fixedSize()
        .offset(x: TTabBar.badgeLeading)
        .allowsHitTesting(false)
    }
  }

  @ViewBuilder private var indicator: some View {
    if ts.reduceMotion {
      // 동작 줄이기 — 알약은 제자리에서 투명도로
      Capsule().fill(ts.colors.accentSoft).opacity(selected ? 1 : 0)
        .animation(TenseigoEase.standard(TenseigoDuration.base), value: selected)
    } else if selected {
      Capsule().fill(ts.colors.accentSoft).matchedGeometryEffect(id: "pill", in: pill)
    }
  }
}

private enum TabBarCell {
  static let space = "tabBarCell"
}

/// 칸 안 좌표의 원 — 누름 겹을 칸 전체가 아니라 원 안에만(웹 group-hover 겹)
private struct CircleAt: Shape {
  let frame: CGRect
  func path(in rect: CGRect) -> Path { Path(ellipseIn: frame) }
}

/// 칸 + 위로 솟은 원 — 원 전체를 누를 수 있게
private struct CellAndCircle: Shape {
  let circle: CGRect
  func path(in rect: CGRect) -> Path {
    var p = Path(rect)
    if !circle.isEmpty { p.addEllipse(in: circle) }
    return p
  }
}

#if DEBUG
/// 개발 중 경고는 같은 글을 한 번만
@MainActor private enum ProminentWarning {
  private static var said = Set<String>()
  static func once(_ message: String) {
    guard said.insert(message).inserted else { return }
    print(message)
  }
}
#endif

/// 다시 누름 — 아이콘이 0.88 배에서 snappy 로 돌아온다. 동작 줄이기는 투명도 0.55 → 1
private struct ReselectPop: ViewModifier {
  let trigger: Int
  @Environment(\.tenseigo) private var ts

  func body(content: Content) -> some View {
    let reduceMotion = ts.reduceMotion
    content.phaseAnimator([PopPhase.rest, .kick], trigger: trigger) { view, phase in
      let kick = phase == .kick
      view.scaleEffect(kick && !reduceMotion ? TTabBar.reselectFrom : 1)
        .opacity(kick && reduceMotion ? TTabBar.reselectReducedFrom : 1)
    } animation: { phase in
      phase == .kick ? TenseigoEase.standard(0) : (reduceMotion ? TenseigoEase.standard(TenseigoDuration.base) : ts.springs.snappy)
    }
  }
}

extension TTabBar {
  /// 아이콘 앞 끝에서 배지 앞 끝까지(웹 left-1/2 ml-2) — 오른쪽에서 왼쪽으로 쓰는 말에서는 SwiftUI offset 이 스스로 뒤집는다
  nonisolated static var badgeLeading: CGFloat { TenseigoComponent.TabBar.indicatorWidth / 2 + TenseigoSpace.s2 }

  /// 점 · 숫자 배지, 없거나 0 이면 nil
  static func mark(_ badge: TTabBarItem.Badge) -> TBadge? {
    switch badge {
    case .dot:
      var b = TBadge.dot(tone: .danger, label: "")
      b.side = TenseigoComponent.TabBar.dot
      return b
    case .count(let n) where n > 0:
      var b = TBadge(count: n, tone: .danger, label: "")
      b.side = TenseigoComponent.TabBar.badge
      return b
    default:
      return nil
    }
  }
}
