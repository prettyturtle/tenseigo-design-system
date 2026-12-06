import SwiftUI
#if os(iOS)
import UIKit
#endif

/// TTabBar 의 탭 하나 — 아이콘 · 라벨 · 새 소식 배지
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

  public init(id: String, label: String, icon: TIcon, badge: Badge = .none) {
    self.id = id
    self.label = label
    self.icon = icon
    self.badge = badge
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

  /// 탭이 스스로 기억한다 — 처음은 `defaultValue`(비우면 첫 탭), 바뀔 때 `onChange`
  public init(items: [TTabBarItem], defaultValue: String? = nil, label: String? = nil, safeArea: Bool = true, onChange: ((String) -> Void)? = nil, onReselect: (() -> Void)? = nil) {
    self.items = items
    binding = nil
    self.label = label
    self.safeArea = safeArea
    self.onChange = onChange
    self.onReselect = onReselect
    _own = State(initialValue: defaultValue ?? items.first?.id ?? "")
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
    return HStack(spacing: 0) {
      ForEach(items) { item in
        TabBarButton(item: item, selected: item.id == current, pill: pill) { press(item.id, current: current) }
      }
    }
    .padding(.horizontal, TenseigoSpace.s1)
    .frame(minHeight: TenseigoComponent.TabBar.height)
    .overlay(alignment: .top) { Rectangle().fill(ts.colors.border).frame(height: 1) }
    .background(ts.colors.surface, ignoresSafeAreaEdges: safeArea ? .bottom : [])
    .tenseigoHaptic(.selection, trigger: tick)
    .accessibilityElement(children: .contain)
    .accessibilityLabel(label ?? ts.messages.ui.tabBar)
  }

  private var motion: Animation? { ts.reduceMotion ? TenseigoEase.standard(TenseigoDuration.base) : ts.springs.snappy }

  private func press(_ id: String, current: String) {
    tick += 1
    if id == current {
      onReselect?()
      return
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

  /// 버튼이 읽는 이름 — 라벨 + 「, 새 소식」 · 「, 새 소식 N개」(99 넘으면 99+)
  /// 고른 탭 id — 목록에 있으면 그대로, 없거나 비었으면 첫 탭(웹 resolveTabValue 와 같은 보정)
  nonisolated static func resolved(_ value: String?, _ items: [TTabBarItem]) -> String? {
    items.contains { $0.id == value } ? value : items.first?.id
  }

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
  let pill: Namespace.ID
  let action: () -> Void
  /// 고른 순간 · 다시 누를 때만 늘린다 — 고름이 풀릴 때는 튀지 않게
  @State private var picked = 0
  @State private var reselect = 0
  @Environment(\.tenseigo) private var ts

  var body: some View {
    Button {
      if selected { reselect += 1 }
      action()
    } label: {
      VStack(spacing: TenseigoSpace.s1) {
        ZStack {
          indicator
          item.icon.size(.lg)
            .accessibilityHidden(true)
            .tenseigoPop(from: TTabBar.selectFrom, trigger: picked)
            .modifier(ReselectPop(trigger: reselect))
        }
        .frame(width: TenseigoComponent.TabBar.indicatorWidth, height: TenseigoComponent.TabBar.indicatorHeight)
        .overlay(alignment: .topLeading) { badge }
        Text(item.label)
          .tenseigoText(ts.type.caption, weight: .semibold)
          .lineLimit(1)
          .padding(.horizontal, TenseigoSpace.s1)
      }
      .foregroundStyle(selected ? ts.colors.accentStrong : ts.colors.textSubtle)
      .frame(maxWidth: .infinity, minHeight: TenseigoComponent.TabBar.height)
      .contentShape(Rectangle())
    }
    .buttonStyle(TPressStyle(shape: RoundedRectangle(cornerRadius: TenseigoRadius.lg)))
    .tenseigoFocusRing(cornerRadius: TenseigoRadius.lg)
    .accessibilityLabel(TTabBar.accessibilityText(label: item.label, badge: item.badge, messages: ts.messages.ui))
    .accessibilityAddTraits(selected ? .isSelected : [])
    // 큰 글자에서 한 줄로 줄어든 라벨 — 길게 누르면 크게 보인다(시스템 탭 막대와 같다)
    .accessibilityShowsLargeContentViewer { Text(item.label) }
    .onChange(of: selected) { _, now in if now { picked += 1 } }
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
