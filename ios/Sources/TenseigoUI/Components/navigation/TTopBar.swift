import SwiftUI

/// 앱 화면 위 막대 — 뒤로 · 제목 · 동작. 높이 56 은 최소라 큰 글자에서 함께 높아지고, 제목은 한 줄 줄임표(전체 이름은 읽힌다).
/// 바탕은 위 안전 영역(상태 표시줄)까지 칠하고, 내용이 밑으로 들어가면(`scrolled`) 아래 선이 서서히 나타난다. TAppScreen 의 top 에 두면 scrolled 를 화면이 정한다.
/// 큰 제목(스크롤하면 막대 제목으로 접힘)은 시스템 `.navigationBarTitleDisplayMode(.large)` 를 쓴다.
public struct TTopBar<Leading: View, Center: View, Actions: View>: View {
  private let title: String
  private let subtitle: String?
  private let scrolled: Bool?
  private let onBack: (() -> Void)?
  private let swipeBack: Bool
  private let backLabel: String?
  private let onClose: (() -> Void)?
  private let closeLabel: String?
  private let align: TTopBarAlign
  private let safeArea: Bool
  private let titleAs: AccessibilityHeadingLevel
  private let leading: Leading
  private let center: Center
  private let actions: Actions
  @Environment(\.tenseigo) private var ts
  @Environment(\.tAppScreenScrolled) private var screenScrolled

  /// `onBack` 을 주면 왼쪽에 뒤로 버튼(이름 기본 「뒤로」), 아래에서 올라온 화면이면 `onClose` 로 닫기(X) 버튼, 둘 다 없으면 `leading`(홈의 아바타 등). `scrolled` 를 비우면 감싼 TAppScreen 의 스크롤을 따른다.
  /// 뒤로 버튼이 있으면 밀어서 뒤로도 켜진다(`swipeBack`). 밀어서 뒤로는 시스템이 바로 pop 한다 — onBack 이 pop 과 같은 일이어야 한다. 나가기 전에 확인을 묻는 화면(편집 중 · 시험 중)은 `swipeBack: false`
  // 뒤 클로저가 있으면 가운데 내용을 받는 init 이 이기게 — 이 init 은 뒤 클로저를 leading 칸으로 읽는다
  @_disfavoredOverload
  public init(
    title: String,
    subtitle: String? = nil,
    scrolled: Bool? = nil,
    onBack: (() -> Void)? = nil,
    swipeBack: Bool = true,
    backLabel: String? = nil,
    onClose: (() -> Void)? = nil,
    closeLabel: String? = nil,
    align: TTopBarAlign = .center,
    safeArea: Bool = true,
    titleAs: AccessibilityHeadingLevel = .h1,
    @ViewBuilder leading: () -> Leading = { EmptyView() },
    @ViewBuilder actions: () -> Actions = { EmptyView() }
  ) where Center == EmptyView {
    self.init(title, subtitle, scrolled, onBack, swipeBack, backLabel, onClose, closeLabel, align, safeArea, titleAs, leading(), EmptyView(), actions())
  }

  /// 제목 자리에 다른 내용(학습 중 진행 점 등) — 막대 제목 · 부제는 보이지 않고 제목은 읽어 주기만 한다
  // 가운데 내용은 기본값 없이 받는다 — 뒤 클로저가 앞의 기본값 있는 leading 칸으로 가지 않게
  public init(
    title: String,
    scrolled: Bool? = nil,
    onBack: (() -> Void)? = nil,
    swipeBack: Bool = true,
    backLabel: String? = nil,
    onClose: (() -> Void)? = nil,
    closeLabel: String? = nil,
    align: TTopBarAlign = .center,
    safeArea: Bool = true,
    titleAs: AccessibilityHeadingLevel = .h1,
    @ViewBuilder leading: () -> Leading = { EmptyView() },
    @ViewBuilder center: () -> Center,
    @ViewBuilder actions: () -> Actions = { EmptyView() }
  ) {
    self.init(title, nil, scrolled, onBack, swipeBack, backLabel, onClose, closeLabel, align, safeArea, titleAs, leading(), center(), actions())
  }

  private init(
    _ title: String, _ subtitle: String?, _ scrolled: Bool?, _ onBack: (() -> Void)?, _ swipeBack: Bool, _ backLabel: String?, _ onClose: (() -> Void)?, _ closeLabel: String?, _ align: TTopBarAlign, _ safeArea: Bool,
    _ titleAs: AccessibilityHeadingLevel, _ leading: Leading, _ center: Center, _ actions: Actions
  ) {
    self.title = title
    self.subtitle = subtitle
    self.scrolled = scrolled
    self.onBack = onBack
    self.swipeBack = swipeBack
    self.backLabel = backLabel
    self.onClose = onClose
    self.closeLabel = closeLabel
    self.align = align
    self.safeArea = safeArea
    self.titleAs = titleAs
    self.leading = leading
    self.center = center
    self.actions = actions
  }

  public var body: some View {
    let line = scrolled ?? screenScrolled
    TopBarLayout(align: align, gap: TenseigoSpace.s1, startInset: Self.titleStartInset(align: align, hasDismiss: onBack != nil || onClose != nil)) {
      HStack(spacing: TenseigoSpace.s1) {
        if let onBack {
          TIconButton(backLabel ?? ts.messages.ui.back, icon: TIcon(.chevronLeft), action: onBack)
        } else if let onClose {
          TIconButton(closeLabel ?? ts.messages.ui.close, icon: TIcon(.x), action: onClose)
        } else {
          leading
        }
      }
      titleBlock
      HStack(spacing: TenseigoSpace.s1) { actions }
    }
    .padding(.horizontal, TenseigoSpace.s2)
    .frame(minHeight: TenseigoComponent.TopBar.height)
    .foregroundStyle(ts.colors.text)
    .overlay(alignment: .bottom) {
      Rectangle().fill(ts.colors.border).frame(height: 1)
        .opacity(line ? 1 : 0)
        .animation(TenseigoEase.standard(TenseigoDuration.base), value: line)
    }
    .background(ts.colors.surface, ignoresSafeAreaEdges: safeArea ? .top : [])
    #if os(iOS)
    .background { if onBack != nil && swipeBack { SwipeBackRestorer().frame(width: 0, height: 0).accessibilityHidden(true) } }
    #endif
    .accessibilityElement(children: .contain)
  }

  @ViewBuilder private var titleBlock: some View {
    if Center.self != EmptyView.self {
      HStack(spacing: 0) {
        // 보이는 제목 대신 둔 내용 — 제목은 읽어 주기만 한다
        Color.clear.frame(width: 1, height: 1)
          .accessibilityElement()
          .accessibilityLabel(title)
          .accessibilityAddTraits(.isHeader)
          .accessibilityHeading(titleAs)
        center
      }
    } else {
      VStack(alignment: align == .center ? .center : .leading, spacing: 0) {
        Text(title)
          .tenseigoText(ts.type.body, weight: .semibold)
          .lineLimit(1)
          .accessibilityAddTraits(.isHeader)
          .accessibilityHeading(titleAs)
          // 막대 높이가 정해져 큰 글자에서 줄어든 제목을 길게 눌러 크게 본다
          .accessibilityShowsLargeContentViewer()
        if let subtitle {
          Text(subtitle).tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted).lineLimit(1)
        }
      }
      .padding(.vertical, TenseigoSpace.s1)
    }
  }

  /// 왼쪽 정렬 제목의 앞 여백 — 뒤로 · 닫기 버튼은 버튼 자체 여백이 있어 0, 아바타 같은 앞 칸 · 빈 앞 칸은 글과 붙어 보이지 않게 space.2 더(gap 과 합쳐 12)
  nonisolated static func titleStartInset(align: TTopBarAlign, hasDismiss: Bool) -> CGFloat {
    align == .start && !hasDismiss ? TenseigoSpace.s2 : 0
  }
}

/// TTopBar 제목 정렬 — 가운데(양옆 칸과 겹치지 않음) · 왼쪽
public enum TTopBarAlign: Sendable, CaseIterable {
  case center, start
}

extension EnvironmentValues {
  /// TAppScreen 의 본문이 밑으로 스크롤됐는가 — 그 top 에 둔 TTopBar 가 아래 선을 그린다
  @Entry var tAppScreenScrolled = false
}

/// 막대 세 칸 — 앞 · 제목 · 동작. 가운데 정렬이면 제목을 화면 진짜 가운데에 두되 양옆 칸 중 넓은 쪽만큼 비켜 겹치지 않게 줄인다(웹 1fr · 제목 · 1fr)
struct TopBarLayout: Layout {
  let align: TTopBarAlign
  let gap: CGFloat
  let startInset: CGFloat

  func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize {
    guard subviews.count == 3 else { return .zero }
    let width = proposal.width ?? subviews.map { $0.sizeThatFits(.unspecified).width }.reduce(0, +)
    let f = frames(width: width, subviews: subviews)
    return CGSize(width: width, height: f.map(\.height).max() ?? 0)
  }

  func placeSubviews(in bounds: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
    guard subviews.count == 3 else { return }
    let f = frames(width: bounds.width, subviews: subviews)
    for (i, r) in f.enumerated() {
      subviews[i].place(
        at: CGPoint(x: bounds.minX + r.minX, y: bounds.minY + (bounds.height - r.height) / 2),
        proposal: ProposedViewSize(width: r.width, height: nil)
      )
    }
  }

  /// 칸마다 가로 자리 · 높이
  private func frames(width: CGFloat, subviews: Subviews) -> [CGRect] {
    let lead = subviews[0].sizeThatFits(.unspecified)
    let act = subviews[2].sizeThatFits(.unspecified)
    let slot = Self.titleSlot(width: width, lead: lead.width, actions: act.width, gap: gap, align: align, startInset: startInset)
    let title = subviews[1].sizeThatFits(ProposedViewSize(width: slot.width, height: nil))
    let titleX = align == .center ? slot.minX + (slot.width - title.width) / 2 : slot.minX
    return [
      CGRect(x: 0, y: 0, width: lead.width, height: lead.height),
      CGRect(x: titleX, y: 0, width: min(title.width, slot.width), height: title.height),
      CGRect(x: width - act.width, y: 0, width: act.width, height: act.height),
    ]
  }

  /// 제목이 쓸 수 있는 가로 칸 — 가운데 정렬은 넓은 쪽 칸만큼 양쪽을 똑같이 비운다
  nonisolated static func titleSlot(width: CGFloat, lead: CGFloat, actions: CGFloat, gap: CGFloat, align: TTopBarAlign, startInset: CGFloat) -> (minX: CGFloat, width: CGFloat) {
    switch align {
    case .center:
      let side = max(lead, actions) + (max(lead, actions) > 0 ? gap : 0)
      return (side, max(0, width - side * 2))
    case .start:
      let start = lead + (lead > 0 ? gap : 0) + startInset
      let end = actions + (actions > 0 ? gap : 0)
      return (start, max(0, width - start - end))
    }
  }
}

#if os(iOS)
/// 밀어서 뒤로 — 시스템 막대를 숨기면(TAppScreen 이 이 막대를 쓸 때 그렇다) UIKit 이 가장자리 밀기와 iOS 26 의 화면 한가운데 밀기를 함께 끈다.
/// 뒤로 버튼이 있는 막대가 화면에 떠 있는 동안만 자기를 담은 이동 기록(UINavigationController)에 등록해 두 몸짓을 다시 켠다. 이동 기록 밖이면 아무 일도 하지 않는다
private struct SwipeBackRestorer: UIViewControllerRepresentable {
  func makeUIViewController(context: Context) -> SwipeBackProbe { SwipeBackProbe() }
  func updateUIViewController(_ probe: SwipeBackProbe, context: Context) {}
}

/// 막대가 이동 기록에 있다는 표시 — 뜨면 등록, 사라지기 시작하면 해제
final class SwipeBackProbe: UIViewController {
  private weak var gate: SwipeBackGate?

  override func viewDidAppear(_ animated: Bool) {
    super.viewDidAppear(animated)
    guard let nav = navigationController else { return }
    gate = SwipeBackGate.attach(to: nav)
    gate?.register(self)
  }

  override func viewWillDisappear(_ animated: Bool) {
    super.viewWillDisappear(animated)
    gate?.unregister(self)
  }
}

/// 몸짓의 판정자 — 맨 위 화면이 등록된 막대를 품었을 때만 대신 판정하고(기본 판정자는 막대를 숨기면 늘 거절한다), 아니면 원래 판정자에게 맡긴다.
/// 판정자 참조가 약해서 이동 기록에 붙여 둔다
@MainActor
final class SwipeBackGate: NSObject, UIGestureRecognizerDelegate {
  private weak var nav: UINavigationController?
  /// 몸짓마다 우리가 맡기 전의 판정자 — 우리 화면이 아니면 그대로 맡긴다
  private var original: [ObjectIdentifier: Weak] = [:]
  private let probes = NSHashTable<UIViewController>.weakObjects()
  /// 우리가 켠 몸짓 — 앱이 일부러 꺼 둔 것이라 등록이 모두 풀리면 다시 끈다
  private var enabledByUs = Set<ObjectIdentifier>()
  private static var key: UInt8 = 0

  private struct Weak {
    weak var delegate: (any UIGestureRecognizerDelegate)?
  }

  @discardableResult
  static func attach(to nav: UINavigationController) -> SwipeBackGate {
    let gate = (objc_getAssociatedObject(nav, &key) as? SwipeBackGate) ?? {
      let g = SwipeBackGate()
      g.nav = nav
      objc_setAssociatedObject(nav, &key, g, .OBJC_ASSOCIATION_RETAIN_NONATOMIC)
      return g
    }()
    // 시스템이 판정자를 다시 끼웠으면 그것을 새 원래 판정자로 받는다
    for g in gate.gestures where !(g.delegate === gate) {
      gate.original[ObjectIdentifier(g)] = Weak(delegate: g.delegate)
      g.delegate = gate
    }
    return gate
  }

  private var gestures: [UIGestureRecognizer] {
    guard let nav else { return [] }
    var list = [nav.interactivePopGestureRecognizer]
    if #available(iOS 26.0, *) { list.append(nav.interactiveContentPopGestureRecognizer) }
    return list.compactMap { $0 }
  }

  func register(_ probe: UIViewController) {
    probes.add(probe)
    // 꺼 둔 몸짓은 우리 화면에서만 켠다 — 다른 화면의 시작 여부는 원래 판정자가 정한다
    for g in gestures where !g.isEnabled {
      g.isEnabled = true
      enabledByUs.insert(ObjectIdentifier(g))
    }
  }

  func unregister(_ probe: UIViewController) {
    probes.remove(probe)
    restoreDisabled()
  }

  /// 등록이 모두 풀렸으면 앱이 꺼 두었던 몸짓을 다시 끈다 — 밀고 있는 중(밀어서 뒤로 자체가 해제를 부른다)이면 넘어가기가 끝난 뒤에,
  /// 넘어가기 없이 몸짓만 움직이는 중이면 다음 차례에 다시 본다
  private func restoreDisabled() {
    guard !enabledByUs.isEmpty, let nav else { return }
    let busy = nav.transitionCoordinator != nil || gestures.contains { [.began, .changed].contains($0.state) }
    for g in gestures where Self.shouldDisableAgain(wasDisabledByApp: enabledByUs.contains(ObjectIdentifier(g)), registered: probes.count, busy: busy) {
      g.isEnabled = false
      enabledByUs.remove(ObjectIdentifier(g))
    }
    guard busy, probes.count == 0 else { return }
    if let transition = nav.transitionCoordinator {
      transition.animate(alongsideTransition: nil) { [weak self] _ in self?.restoreDisabled() }
    } else {
      DispatchQueue.main.async { [weak self] in self?.restoreDisabled() }
    }
  }

  /// 우리가 켠 몸짓을 다시 끌 때인가 — 앱이 꺼 둔 것이고, 등록한 막대가 하나도 없고, 밀고 있지 않을 때
  nonisolated static func shouldDisableAgain(wasDisabledByApp: Bool, registered: Int, busy: Bool) -> Bool {
    wasDisabledByApp && registered == 0 && !busy
  }

  /// 맨 위 화면이 등록된 막대를 (자식으로) 품었나
  var ownsTop: Bool {
    guard let top = nav?.topViewController else { return false }
    return probes.allObjects.contains { Self.contains(top, $0) }
  }

  private static func contains(_ screen: UIViewController, _ probe: UIViewController) -> Bool {
    var vc: UIViewController? = probe
    while let v = vc {
      if v === screen { return true }
      vc = v.parent
    }
    return probe.viewIfLoaded?.isDescendant(of: screen.view) ?? false
  }

  private func originalDelegate(_ g: UIGestureRecognizer) -> (any UIGestureRecognizerDelegate)? {
    original[ObjectIdentifier(g)]?.delegate
  }

  /// 첫 화면에서 시작하면 이동 기록이 멈추고, 넘어가는 중에 다시 시작하면 화면이 엉킨다.
  /// 한가운데 밀기는 오른쪽으로, 세로보다 가로로 더 밀 때만 — 세로 스크롤 · 왼쪽 밀기(목록 지우기)를 빼앗지 않게
  nonisolated static func shouldBegin(depth: Int, transitioning: Bool, velocity: CGPoint? = nil) -> Bool {
    guard depth > 1, !transitioning else { return false }
    guard let v = velocity else { return true }
    return v.x > 0 && abs(v.x) > abs(v.y)
  }

  /// 우리 화면이 아닐 때 — 원래 판정자의 답, 판정자가 없거나 답하지 않으면 시스템 기본(첫 화면이 아니면 시작)
  nonisolated static func fallbackShouldBegin(original: Bool?, depth: Int) -> Bool {
    original ?? (depth > 1)
  }

  func gestureRecognizerShouldBegin(_ gestureRecognizer: UIGestureRecognizer) -> Bool {
    guard let nav else { return false }
    guard ownsTop else {
      return Self.fallbackShouldBegin(original: originalDelegate(gestureRecognizer)?.gestureRecognizerShouldBegin?(gestureRecognizer), depth: nav.viewControllers.count)
    }
    let content = gestureRecognizer !== nav.interactivePopGestureRecognizer
    let velocity = content ? (gestureRecognizer as? UIPanGestureRecognizer)?.velocity(in: nav.view) ?? .zero : nil
    return Self.shouldBegin(depth: nav.viewControllers.count, transitioning: nav.transitionCoordinator != nil, velocity: velocity)
  }

  /// 한가운데 밀기는 가로로 움직이는 것 위에서 시작하지 않는다 — 처음이 아닌 곳까지 넘긴 가로 스크롤(캐러셀), 슬라이더 같은 컨트롤
  func gestureRecognizer(_ gestureRecognizer: UIGestureRecognizer, shouldReceive touch: UITouch) -> Bool {
    guard ownsTop else { return originalDelegate(gestureRecognizer)?.gestureRecognizer?(gestureRecognizer, shouldReceive: touch) ?? true }
    guard let nav, gestureRecognizer !== nav.interactivePopGestureRecognizer else { return true }
    var view = touch.view
    while let v = view, v !== nav.view {
      if v is UISlider || v is UISwitch { return false }
      if let scroll = v as? UIScrollView, scroll.contentSize.width > scroll.bounds.width + 1,
         scroll.contentOffset.x > -scroll.adjustedContentInset.left + 1 { return false }
      view = v.superview
    }
    return true
  }

  // 우리 화면에서는 pop 이 다른 몸짓을 기다리게 하지 않는다 — 기다림의 방향은 shouldRequireFailureOf 가 정한다
  func gestureRecognizer(_ gestureRecognizer: UIGestureRecognizer, shouldBeRequiredToFailBy other: UIGestureRecognizer) -> Bool {
    guard ownsTop else { return originalDelegate(gestureRecognizer)?.gestureRecognizer?(gestureRecognizer, shouldBeRequiredToFailBy: other) ?? false }
    return false
  }

  /// pop 과 겨루는 몸짓의 종류
  enum Rival: Equatable {
    /// 스크롤 뷰의 끌기 — 세로 스크롤이 거의 모든 화면을 덮으므로 기다리지 않는다
    case scrollPan
    /// 이름표를 단 끌기 — UIKit pan(슬라이더 HorizontalDrag 포함)과 TouchDownRecognizer(슬라이더 누름 추적기 · `swipeBackYield()` 를 붙인 SwiftUI 끌기 부품).
    /// SwiftUI DragGesture 는 UIKit 에서 pan 이 아닌 SwiftUI 전용 인식기라 이름표 없이는 알아보지 못한다
    case drag
    /// 탭 · 오래 누르기 · 버튼 누름 등 — 기다리면 버튼 · 카드로 덮인 화면에서 pop 이 늦거나 안 시작한다
    case other
  }

  nonisolated static func rival(isPan: Bool, onScrollView: Bool, isDragPress: Bool) -> Rival {
    if isPan { return onScrollView ? .scrollPan : .drag }
    return isDragPress ? .drag : .other
  }

  /// 한가운데 밀기는 이름표를 단 화면 안의 끌기가 실패할 때까지 기다린다 — 그쪽이 시작하면 pop 은 양보한다.
  /// 스크롤 · 탭 · 누름 · 시스템 몸짓(이동 기록 자체에 붙은 것)은 기다리지 않는다
  nonisolated static func popWaits(isContentPop: Bool, rival: Rival, otherInsideNav: Bool) -> Bool {
    isContentPop && rival == .drag && otherInsideNav
  }

  // 우리 화면에서는 예전처럼 기본값(false), 아니면 원래 판정자의 답
  func gestureRecognizer(_ gestureRecognizer: UIGestureRecognizer, shouldRecognizeSimultaneouslyWith other: UIGestureRecognizer) -> Bool {
    guard ownsTop else { return originalDelegate(gestureRecognizer)?.gestureRecognizer?(gestureRecognizer, shouldRecognizeSimultaneouslyWith: other) ?? false }
    return false
  }

  func gestureRecognizer(_ gestureRecognizer: UIGestureRecognizer, shouldRequireFailureOf other: UIGestureRecognizer) -> Bool {
    guard ownsTop else { return originalDelegate(gestureRecognizer)?.gestureRecognizer?(gestureRecognizer, shouldRequireFailureOf: other) ?? false }
    guard let nav else { return false }
    let inside = other.view.map { $0 !== nav.view && $0.isDescendant(of: nav.view) } ?? false
    return Self.popWaits(
      isContentPop: gestureRecognizer !== nav.interactivePopGestureRecognizer,
      rival: Self.rival(isPan: other is UIPanGestureRecognizer, onScrollView: other.view is UIScrollView, isDragPress: other is TouchDownRecognizer),
      otherInsideNav: inside
    )
  }
}
#endif
