import CoreText
import SwiftUI
#if os(iOS)
import UIKit
#endif

/// 떠 있는 패널(Popover · HelpTip · Menu)이 원하는 쪽 — 모자라면 뒤집힌다
public enum TPopoverPlacement: Sendable {
  case bottom, top
}

/// 떠 있는 패널을 앵커에 맞추는 쪽
public enum TPopoverAlign: Sendable {
  case start, center, end
}

/// 버튼 옆에 붙는 작은 패널 — 단어 뜻 · 짧은 설정처럼 그 자리 내용. 누르면 열리고 바깥 누름 · Esc 로 닫힌다. 화면을 막지 않는다.
/// 아이폰에서도 시트가 아니라 말풍선으로 열리고, 웹처럼 꼭지 없이 트리거에서 space.2 떨어진다. 원하는 쪽에 자리가 모자라고 반대쪽이 더 넓으면 뒤집고, 시스템이 화면 안으로 당긴다.
/// 트리거는 `toggle` 을, 내용은 `close` 를 받는다. 열림을 앱이 들고 있으려면 `isPresented:` 를 준다.
/// 트리거가 버튼 하나면 열림 · 닫힘(「펼쳐짐」 · 「접힘」)을 읽어 준다. 트리거가 자기 값(고른 날짜 등)을 읽어 줘야 하면 `trigger: { toggle, isOpen in }` 꼴로 받아 그 값에 열림을 함께 싣는다(이때는 붙이지 않는다).
/// 패널 안 입력칸에 포커스가 가면 키보드를 피해 자리를 다시 잡는다(아래 자리가 모자라면 위로 뒤집는다).
/// 패널은 트리거 쪽 환경을 그대로 받는다. 다만 패널 안의 `@Environment(\.dismiss)` 는 패널이 아니라 바깥 화면(시트 등)을 닫을 수 있으니 내용은 `close` 로 닫는다.
public struct TPopover<Content: View, Trigger: View>: View {
  private let title: String?
  private let placement: TPopoverPlacement
  private let align: TPopoverAlign
  private let label: String?
  private let binding: Binding<Bool>?
  private let content: (_ close: @escaping () -> Void) -> Content
  private let trigger: (_ toggle: @escaping () -> Void, _ isOpen: Bool) -> Trigger
  /// 열림을 트리거에 읽기 값으로 붙일지 — 트리거가 열림을 받아 스스로 싣는 꼴이면 붙이지 않는다
  private let announcesState: Bool
  @State private var own = false
  @Environment(\.tenseigo) private var ts

  /// `title` 은 패널 위 한 줄(읽어 주는 이름), 제목이 없으면 `label` 을 읽어 준다 — 둘 다 없으면 개발 빌드에서 멈춘다
  public init(
    title: String? = nil,
    placement: TPopoverPlacement = .bottom,
    align: TPopoverAlign = .center,
    label: String? = nil,
    isPresented: Binding<Bool>? = nil,
    @ViewBuilder content: @escaping (_ close: @escaping () -> Void) -> Content,
    @ViewBuilder trigger: @escaping (_ toggle: @escaping () -> Void) -> Trigger
  ) {
    self.init(title: title, placement: placement, align: align, label: label, isPresented: isPresented, announcesState: true, content: content) { toggle, _ in trigger(toggle) }
  }

  /// 트리거가 열림(`isOpen`)도 받는 꼴 — 트리거가 자기 읽기 값에 열림을 직접 싣는다(TPopover 는 붙이지 않는다)
  public init(
    title: String? = nil,
    placement: TPopoverPlacement = .bottom,
    align: TPopoverAlign = .center,
    label: String? = nil,
    isPresented: Binding<Bool>? = nil,
    @ViewBuilder content: @escaping (_ close: @escaping () -> Void) -> Content,
    @ViewBuilder trigger: @escaping (_ toggle: @escaping () -> Void, _ isOpen: Bool) -> Trigger
  ) {
    self.init(title: title, placement: placement, align: align, label: label, isPresented: isPresented, announcesState: false, content: content, trigger: trigger)
  }

  private init(
    title: String?, placement: TPopoverPlacement, align: TPopoverAlign, label: String?, isPresented: Binding<Bool>?, announcesState: Bool,
    content: @escaping (_ close: @escaping () -> Void) -> Content,
    trigger: @escaping (_ toggle: @escaping () -> Void, _ isOpen: Bool) -> Trigger
  ) {
    self.title = title
    self.placement = placement
    self.align = align
    self.label = label
    binding = isPresented
    self.announcesState = announcesState
    self.content = content
    self.trigger = trigger
  }

  /// 트리거에 붙일 읽기 값 — 열림 「펼쳐짐」 · 닫힘 「접힘」. 트리거가 스스로 싣는 꼴이면 nil
  nonisolated static func stateValue(open: Bool, announces: Bool, _ ui: TenseigoMessages.UI) -> String? {
    announces ? TAccordion.stateText(open: open, ui) : nil
  }

  public var body: some View {
    let open = binding ?? $own
    let state = Self.stateValue(open: open.wrappedValue, announces: announcesState, ts.messages.ui)
    #if os(iOS)
    trigger({ open.wrappedValue.toggle() }, open.wrappedValue)
      .modifier(OptionalAccessibilityValue(value: state))
      .background {
        PanelPopover(isPresented: open, placement: placement, align: align) { maxWidth, _ in
          AnyView(PopoverPanel(title: title, label: label, maxWidth: maxWidth) {
            content { open.wrappedValue = false }
          })
        }
        .accessibilityHidden(true)
      }
    #else
    // UIKit 팝오버가 없는 곳은 시스템 .popover — 꼭지가 있고 면은 시스템이 그린다
    trigger({ open.wrappedValue.toggle() }, open.wrappedValue)
      .modifier(OptionalAccessibilityValue(value: state))
      .popover(isPresented: open, attachmentAnchor: .point(Self.anchor(placement, align)), arrowEdge: Self.arrowEdge(placement)) {
        PopoverPanel(title: title, label: label, maxWidth: TenseigoComponent.Popover.maxWidth) {
          content { open.wrappedValue = false }
        }
        // 시스템 팝오버는 내용이 정한 크기로 뜬다 — 폭은 최대 폭 안, 높이는 내용만큼(줄바꿈한 높이)
        .frame(maxWidth: TenseigoComponent.Popover.maxWidth, alignment: .leading)
        .fixedSize(horizontal: false, vertical: true)
        .presentationCompactAdaptation(.popover)
        .presentationBackground(ts.colors.surfaceRaised)
      }
    #endif
  }

  #if !os(iOS)
  /// 화살표가 붙는 패널의 가장자리 — 아래로 열면 패널 위쪽(.top), 위로 열면 패널 아래쪽(.bottom). iOS 시뮬레이터에서 확인한 방향 그대로(맥은 실기 확인 전)
  nonisolated static func arrowEdge(_ placement: TPopoverPlacement) -> Edge {
    placement == .bottom ? .top : .bottom
  }

  /// 앵커 점 — 원하는 쪽 가장자리에서 맞추는 쪽으로
  nonisolated static func anchor(_ placement: TPopoverPlacement, _ align: TPopoverAlign) -> UnitPoint {
    switch (placement, align) {
    case (.bottom, .start): .bottomLeading
    case (.bottom, .center): .bottom
    case (.bottom, .end): .bottomTrailing
    case (.top, .start): .topLeading
    case (.top, .center): .top
    case (.top, .end): .topTrailing
    }
  }
  #endif
}

/// 떠 있는 패널의 내용 — space.4 여백, 폭은 내용만큼(최대 maxWidth). 제목은 label, 내용은 기본으로 caption · textMuted.
/// iOS 에서 면(surfaceRaised · border · radius.lg · 그림자 2)은 PanelPopoverBackground 가 그린다 — 시스템이 내용 칸을 자기 모서리로 자를 수 있어 여기는 투명하게 둔다(그 밖은 시스템 .popover 의 presentationBackground)
struct PopoverPanel<Content: View>: View {
  let title: String?
  let label: String?
  let maxWidth: CGFloat
  @ViewBuilder let content: Content
  @Environment(\.tenseigo) private var ts

  var body: some View {
    // 웹 w-max · max-w — 짧으면 내용 폭, 길면 최대 폭에서 줄을 바꾼다
    CappedWidth(max: maxWidth - TenseigoSpace.s4 * 2) {
      VStack(alignment: .leading, spacing: TenseigoSpace.s2) {
        if let title {
          Text(title).tenseigoText(ts.type.label).foregroundStyle(ts.colors.text)
            .accessibilityAddTraits(.isHeader)
        }
        content
          .tenseigoDefaultFont(ts.type.caption)
          .foregroundStyle(ts.colors.textMuted)
      }
    }
    .padding(TenseigoSpace.s4)
    .accessibilityElement(children: .contain)
    .accessibilityLabel(SheetPanel<EmptyView, EmptyView>.name(title: title, label: label))
  }
}

/// 값이 있을 때만 읽기 값을 붙인다 — 빈 값으로 덮으면 트리거가 가진 값까지 지운다
struct OptionalAccessibilityValue: ViewModifier {
  let value: String?

  func body(content: Content) -> some View {
    if let value { content.accessibilityValue(value) } else { content }
  }
}

#if os(iOS)
/// 트리거 뒤에 깔려 UIKit 팝오버를 띄운다. SwiftUI .popover 에는 꼭지를 끄는 길이 없어서다.
/// 화면 안으로 당기기 · 바깥 누름 닫기 · VoiceOver 초점 이동과 복귀는 시스템 팝오버 그대로 두고, 꼭지와 바탕만 바꾼다
struct PanelPopover: UIViewControllerRepresentable {
  @Binding var isPresented: Bool
  let placement: TPopoverPlacement
  let align: TPopoverAlign
  /// 닫히는 움직임이 끝난 뒤(코드로 닫든 바깥 누름이든)
  var onClosed: (() -> Void)? = nil
  /// 패널을 그린다 — 받는 값은 패널 최대 폭과 창 높이(목록 높이 상한을 정할 때)
  let panel: (_ maxWidth: CGFloat, _ windowHeight: CGFloat) -> AnyView

  func makeCoordinator() -> Coordinator { Coordinator(self) }

  func makeUIViewController(context: Context) -> Anchor {
    let anchor = Anchor()
    let coordinator = context.coordinator
    coordinator.anchor = anchor
    // 처음부터 열린 채(defaultOpen)면 아직 창에 붙기 전이라 띄울 수 없다 — 화면에 뜬 뒤 다시 본다
    anchor.appeared = { [weak coordinator] in coordinator?.sync() }
    return anchor
  }

  func updateUIViewController(_ anchor: Anchor, context: Context) {
    context.coordinator.parent = self
    // 트리거 쪽 환경 통째 — 앱이 넣은 값(@Environment(Model.self) 등)도 패널로 건너간다
    context.coordinator.environment = context.environment
    context.coordinator.sync()
  }

  static func dismantleUIViewController(_ anchor: Anchor, coordinator: Coordinator) {
    coordinator.tearDown()
  }

  // MARK: - 화면과 테스트가 같이 쓰는 규칙 (웹 placeFloating 과 같다 — gap 8 · margin 12)

  /// 원하는 쪽에 자리가 모자라고 반대쪽이 더 넓으면 뒤집는다
  nonisolated static func side(_ placement: TPopoverPlacement, anchor: CGRect, panelHeight: CGFloat, viewport: CGRect, gap: CGFloat = TenseigoSpace.s2, margin: CGFloat = TenseigoSpace.s3) -> TPopoverPlacement {
    let below = viewport.maxY - anchor.maxY - gap - margin
    let above = anchor.minY - viewport.minY - gap - margin
    switch placement {
    case .bottom: return panelHeight > below && above > below ? .top : .bottom
    case .top: return panelHeight > above && below > above ? .bottom : .top
    }
  }

  /// 팝오버가 붙을 자리(트리거 좌표). 꼭지 없는 팝오버는 이 자리의 가운데 위나 아래에 붙으므로,
  /// 가로는 패널 가운데가 올 곳(start 면 패널 앞쪽 끝이 트리거 앞쪽 끝에 맞게 — 오른쪽에서 왼쪽으로 쓰는 말이면 오른쪽), 세로는 트리거와 패널 사이 gap 만큼의 띠다.
  /// 폭 1 — 빈 사각형이면 UIKit 이 트리거 전체를 자리로 쓴다
  nonisolated static func sourceRect(_ side: TPopoverPlacement, _ align: TPopoverAlign, anchor: CGRect, panelWidth: CGFloat, layoutDirection: LayoutDirection = .leftToRight, gap: CGFloat = TenseigoSpace.s2) -> CGRect {
    let left = anchor.minX + panelWidth / 2
    let right = anchor.maxX - panelWidth / 2
    let rtl = layoutDirection == .rightToLeft
    let x = switch align {
    case .start: rtl ? right : left
    case .center: anchor.midX
    case .end: rtl ? left : right
    }
    return CGRect(x: x - 0.5, y: side == .bottom ? anchor.maxY : anchor.minY - gap, width: 1, height: gap)
  }

  /// 패널 최대 폭 — 좁은 창이면 창 폭에서 space.6 을 뺀 만큼(웹 min(maxWidth, 100vw - space.6))
  nonisolated static func maxWidth(window: CGFloat) -> CGFloat {
    min(TenseigoComponent.Popover.maxWidth, window - TenseigoSpace.s6)
  }

  /// 패널이 놓일 수 있는 칸 — 창의 안전 영역에서 키보드가 덮은 아래쪽을 뺀다(키보드 틀은 창 좌표)
  nonisolated static func viewport(window: CGRect, safe: UIEdgeInsets, keyboard: CGRect?) -> CGRect {
    let area = window.inset(by: safe)
    guard let keyboard, keyboard.height > 0, keyboard.minY < area.maxY, keyboard.maxY > area.minY else { return area }
    return CGRect(x: area.minX, y: area.minY, width: area.width, height: max(0, keyboard.minY - area.minY))
  }

  /// 트리거와 같은 자리 · 크기의 보이지 않는 칸 — 팝오버의 sourceView
  final class Anchor: UIViewController {
    var appeared: (() -> Void)?

    override func loadView() {
      let view = UIView()
      view.backgroundColor = .clear
      view.isUserInteractionEnabled = false
      view.accessibilityElementsHidden = true
      self.view = view
    }

    override func viewDidAppear(_ animated: Bool) {
      super.viewDidAppear(animated)
      appeared?()
    }
  }

  /// 패널을 담는 호스팅 — 내용 크기가 바뀌면 자리를 다시 잡고, Esc · VoiceOver 닫기 몸짓을 받는다
  final class Host: UIHostingController<AnyView> {
    var resized: (() -> Void)?
    var escaped: (() -> Void)?

    override var preferredContentSize: CGSize {
      didSet { if preferredContentSize != oldValue { resized?() } }
    }

    override var keyCommands: [UIKeyCommand]? {
      (super.keyCommands ?? []) + [UIKeyCommand(input: UIKeyCommand.inputEscape, modifierFlags: [], action: #selector(escape))]
    }

    override func accessibilityPerformEscape() -> Bool {
      escaped?()
      return true
    }

    @objc private func escape() { escaped?() }
  }

  @MainActor final class Coordinator: NSObject, UIPopoverPresentationControllerDelegate {
    var parent: PanelPopover
    var environment = EnvironmentValues()
    weak var anchor: Anchor?
    private var host: Host?
    /// 닫히는 중 — UIKit 은 닫히는 동안 새로 띄우지 못하므로 끝난 뒤 다시 본다
    private var closing = false
    /// 띄우기를 다음 차례로 미뤄 둠 — 한 번에 열림이 여러 번 바뀌어도 한 번만 띄운다
    private var presentQueued = false
    /// 떠 있는 키보드 틀(창 좌표) — 패널 안 입력칸이 키보드를 올리면 그 위로 자리를 다시 잡는다
    private var keyboard: CGRect?
    private var keyboardObservers: [NSObjectProtocol] = []

    init(_ parent: PanelPopover) {
      self.parent = parent
    }

    private func watchKeyboard() {
      guard keyboardObservers.isEmpty else { return }
      let center = NotificationCenter.default
      let changed = center.addObserver(forName: UIResponder.keyboardWillChangeFrameNotification, object: nil, queue: .main) { [weak self] note in
        let frame = (note.userInfo?[UIResponder.keyboardFrameEndUserInfoKey] as? NSValue)?.cgRectValue
        MainActor.assumeIsolated { self?.keyboardMoved(frame) }
      }
      let hidden = center.addObserver(forName: UIResponder.keyboardWillHideNotification, object: nil, queue: .main) { [weak self] _ in
        MainActor.assumeIsolated { self?.keyboardMoved(nil) }
      }
      keyboardObservers = [changed, hidden]
    }

    private func unwatchKeyboard() {
      for o in keyboardObservers { NotificationCenter.default.removeObserver(o) }
      keyboardObservers = []
      keyboard = nil
    }

    private func keyboardMoved(_ screenFrame: CGRect?) {
      guard let window = anchor?.view.window else { return }
      keyboard = screenFrame.map { window.convert($0, from: window.screen.coordinateSpace) }
      place()
    }

    func sync() {
      // 시스템이 우리 모르게 내렸거나 띄우지 못한 호스팅은 버린다 — 남겨 두면 다시 열리지 않는다
      if let h = host, h.presentingViewController == nil, !h.isBeingPresented { host = nil }
      if !parent.isPresented {
        close()
      } else if let host {
        host.rootView = root()
        style(host)
      } else {
        queuePresent()
      }
    }

    func tearDown() {
      closing = false
      unwatchKeyboard()
      guard let host else { return }
      self.host = nil
      if host.presentingViewController != nil { host.dismiss(animated: false) }
    }

    private func queuePresent() {
      guard !presentQueued else { return }
      presentQueued = true
      DispatchQueue.main.async { [weak self] in
        guard let self else { return }
        presentQueued = false
        if parent.isPresented, host == nil { present() }
      }
    }

    private func present() {
      guard !closing, let anchor, let window = anchor.view.window else { return }
      let host = Host(rootView: root())
      host.view.backgroundColor = .clear
      // 창의 안전 영역은 받지 않고, 키보드가 패널을 덮으면 그만큼만 안쪽으로 줄인다
      host.safeAreaRegions = .keyboard
      host.sizingOptions = .preferredContentSize
      host.preferredContentSize = host.sizeThatFits(in: window.bounds.size)
      host.modalPresentationStyle = .popover
      guard let popover = host.popoverPresentationController else { return }
      popover.delegate = self
      popover.popoverBackgroundViewClass = PanelPopoverBackground.self
      popover.sourceView = anchor.view
      popover.popoverLayoutMargins = UIEdgeInsets(top: TenseigoSpace.s3, left: TenseigoSpace.s3, bottom: TenseigoSpace.s3, right: TenseigoSpace.s3)
      host.resized = { [weak self] in self?.place() }
      host.escaped = { [weak self] in self?.closeByUser() }
      self.host = host
      style(host)
      watchKeyboard()
      place()
      anchor.present(host, animated: true)
    }

    private func close() {
      guard let host else { return }
      // 아직 떠오르는 중이면 내릴 수 없다 — 전환이 끝난 뒤 다시 본다
      if host.isBeingPresented {
        if let transition = host.transitionCoordinator {
          _ = transition.animate(alongsideTransition: nil) { [weak self] _ in self?.sync() }
        } else {
          DispatchQueue.main.async { [weak self] in self?.sync() }
        }
        return
      }
      self.host = nil
      unwatchKeyboard()
      guard host.presentingViewController != nil else { return }
      closing = true
      host.dismiss(animated: true) { [weak self] in
        self?.closing = false
        self?.parent.onClosed?()
        self?.sync()
      }
    }

    private func closeByUser() {
      close()
      parent.isPresented = false
    }

    /// 열린 쪽 · 맞춤에 따라 붙을 자리를 정한다 — 뒤집기는 여기서 고르고 시스템에는 그 한쪽만 허락한다
    private func place() {
      guard let host, let popover = host.popoverPresentationController, let source = anchor?.view, let window = source.window else { return }
      let size = host.preferredContentSize
      let viewport = PanelPopover.viewport(window: window.bounds, safe: window.safeAreaInsets, keyboard: keyboard)
      let side = PanelPopover.side(parent.placement, anchor: source.convert(source.bounds, to: window), panelHeight: size.height, viewport: viewport)
      popover.permittedArrowDirections = side == .bottom ? .up : .down
      popover.sourceRect = PanelPopover.sourceRect(side, parent.align, anchor: source.bounds, panelWidth: size.width, layoutDirection: environment.layoutDirection)
      popover.containerView?.setNeedsLayout()
    }

    /// 새 호스팅은 트리거 쪽 환경을 모르므로 통째로 건넨다 — 토큰 · 모드 · 언어 · 앱이 넣은 값까지 트리거 자리와 같다
    private func root() -> AnyView {
      let bounds = (anchor?.view.window ?? host?.view.window)?.bounds
      return AnyView(
        parent.panel(PanelPopover.maxWidth(window: bounds?.width ?? .infinity), bounds?.height ?? .infinity)
          .environment(\.self, environment)
      )
    }

    private func style(_ host: Host) {
      let ts = environment.tenseigo
      // 패널 안 UIKit 부품(입력칸 · 키보드)도 같은 밝기로
      host.overrideUserInterfaceStyle = ts.theme == .dark ? .dark : .light
      PanelPopoverBackground.style = PanelPopoverBackground.Style(ts)
    }

    // 아이폰(좁은 화면)에서도 시트로 바꾸지 않고 말풍선 그대로
    func adaptivePresentationStyle(for controller: UIPresentationController, traitCollection: UITraitCollection) -> UIModalPresentationStyle {
      .none
    }

    // 바깥 누름으로 시스템이 닫으면 열림 바인딩을 되돌린다(코드로 닫을 때는 불리지 않는다)
    func presentationControllerDidDismiss(_ presentationController: UIPresentationController) {
      host = nil
      closing = false
      unwatchKeyboard()
      parent.isPresented = false
      parent.onClosed?()
    }
  }
}

/// 시스템 팝오버의 바탕 — 꼭지 없이(높이 0) 둥근 면을 그린다: surfaceRaised · border 1 · radius.lg · 그림자 2(웹 shadow-2 = elevation[1]).
/// UIKit 이 클래스만 받아 직접 만들므로 색은 띄우기 직전에 `style` 로 넘긴다 — 팝오버는 한 번에 하나만 뜬다
final class PanelPopoverBackground: UIPopoverBackgroundView {
  struct Style {
    let fill: UIColor
    let border: UIColor
    let shadow: TenseigoElevation

    init(_ ts: TenseigoEnvironment) {
      fill = UIColor(ts.colors.surfaceRaised)
      border = UIColor(ts.colors.border)
      shadow = ts.elevation[1]
    }
  }

  /// 열린 채로 모드(밝기 · 계절)가 바뀌면 떠 있는 바탕도 바로 바꾼다
  static var style = Style(TenseigoEnvironment()) {
    didSet { live?.apply() }
  }

  private static weak var live: PanelPopoverBackground?
  private var direction: UIPopoverArrowDirection = .up
  private var offset: CGFloat = 0

  override class func arrowHeight() -> CGFloat { 0 }
  override class func arrowBase() -> CGFloat { 0 }
  override class func contentViewInsets() -> UIEdgeInsets { .zero }
  override class var wantsDefaultContentAppearance: Bool { false }

  // 꼭지가 없으니 UIKit 이 알려 주는 방향 · 자리는 받아 두기만 한다
  override var arrowDirection: UIPopoverArrowDirection {
    get { direction }
    set { direction = newValue }
  }

  override var arrowOffset: CGFloat {
    get { offset }
    set { offset = newValue }
  }

  override init(frame: CGRect) {
    super.init(frame: frame)
    layer.cornerRadius = TenseigoRadius.lg
    layer.cornerCurve = .continuous
    layer.borderWidth = 1
    Self.live = self
    apply()
  }

  required init?(coder: NSCoder) {
    fatalError("init(coder:) is not supported")
  }

  override func layoutSubviews() {
    super.layoutSubviews()
    layer.shadowPath = UIBezierPath(roundedRect: bounds, cornerRadius: TenseigoRadius.lg).cgPath
  }

  private func apply() {
    let s = Self.style
    layer.backgroundColor = s.fill.cgColor
    layer.borderColor = s.border.cgColor
    layer.shadowColor = UIColor.black.cgColor // tokens-only: 그림자 색은 검정에 elevation 투명도만 싣는다(SwiftUI .shadow(color: .black) 와 같다)
    layer.shadowOpacity = Float(s.shadow.opacity)
    layer.shadowRadius = s.shadow.blur / 2
    layer.shadowOffset = CGSize(width: 0, height: s.shadow.y)
  }
}
#endif

extension View {
  /// 묶음 안의 글에 토큰 글꼴(크기 · 굵기 · 큰 글자)만 기본으로 — 앱이 넘긴 내용처럼 Text 하나하나에 `.tenseigoText` 를 걸 수 없을 때.
  /// 행간 · 자간은 담기지 않으므로 부품이 직접 그리는 글에는 `.tenseigoText` 를 쓴다
  func tenseigoDefaultFont(_ style: TenseigoTextStyle) -> some View {
    modifier(DefaultFontModifier(style: style))
  }
}

private struct DefaultFontModifier: ViewModifier {
  let style: TenseigoTextStyle
  @Environment(\.dynamicTypeSize) private var dynamicTypeSize
  @Environment(\.legibilityWeight) private var legibility

  func body(content: Content) -> some View {
    content.font(Font(TenseigoTextMetrics(style, family: .sans, dynamicTypeSize: dynamicTypeSize, legibility: legibility).font as CTFont))
  }
}
