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
/// 아이폰에서도 시트가 아니라 말풍선으로 열리고, 웹처럼 꼭지 없이 트리거에서 space.2 떨어진다. 원하는 쪽에 자리가 모자라고 반대쪽이 더 넓으면 뒤집고, 화면 가장자리 space.3 안으로 당긴다.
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
  /// 입력칸에 붙는 겹침(MultiSelect · DatePicker · TimePicker · TreeSelect · Cascader) — 칸 폭 이상 · 앞쪽 맞춤 · 투명도 + 4pt
  private var attachesToField = false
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
        PanelPopover(isPresented: open, placement: placement, align: align, field: attachesToField) { maxWidth, _ in
          AnyView(PopoverPanel(title: title, label: label, maxWidth: maxWidth, fills: attachesToField) {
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

  /// 입력칸에 붙여 띄운다 — 웹 칸 겹침(useAnchoredPosition)처럼 칸 앞쪽에 붙고 폭은 칸 폭 이상 내용만큼(창 안쪽까지), 투명도 + 4pt 로 열린다
  func attachedToField() -> Self {
    var copy = self
    copy.attachesToField = true
    return copy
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
/// iOS 에서 면(surfaceRaised · border · radius.lg · 그림자 2)은 PanelSurface 가 그린다(그 밖은 시스템 .popover 의 presentationBackground)
struct PopoverPanel<Content: View>: View {
  let title: String?
  let label: String?
  let maxWidth: CGFloat
  /// 받은 폭을 다 채운다(칸에 붙는 겹침 — 폭은 FieldPanelWidth 가 정한다) — 아니면 내용 폭
  var fills = false
  @ViewBuilder let content: Content
  @Environment(\.tenseigo) private var ts

  var body: some View {
    Group {
      if fills {
        stack.frame(maxWidth: .infinity, alignment: .leading)
      } else {
        // 웹 w-max · max-w — 짧으면 내용 폭, 길면 최대 폭에서 줄을 바꾼다
        CappedWidth(max: maxWidth - TenseigoSpace.s4 * 2) { stack }
      }
    }
    .padding(TenseigoSpace.s4)
    .accessibilityElement(children: .contain)
    .accessibilityLabel(SheetPanel<EmptyView, EmptyView>.name(title: title, label: label))
  }

  private var stack: some View {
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
}

/// 값이 있을 때만 읽기 값을 붙인다 — 빈 값으로 덮으면 트리거가 가진 값까지 지운다
struct OptionalAccessibilityValue: ViewModifier {
  let value: String?

  func body(content: Content) -> some View {
    if let value { content.accessibilityValue(value) } else { content }
  }
}

/// 칸에 붙는 겹침의 폭 — 내용 폭을 칸 폭과 창 안쪽 폭 사이로 맞추고, 그 폭을 내용에 건네 채우게 한다
struct FieldPanelWidth: Layout {
  let min: CGFloat
  let max: CGFloat

  nonisolated static func width(ideal: CGFloat, min: CGFloat, max: CGFloat) -> CGFloat {
    Swift.min(Swift.max(ideal, min), max)
  }

  func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize {
    guard let child = subviews.first else { return .zero }
    let w = Self.width(ideal: child.sizeThatFits(.unspecified).width, min: min, max: max)
    return CGSize(width: w, height: child.sizeThatFits(ProposedViewSize(width: w, height: nil)).height)
  }

  func placeSubviews(in bounds: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
    subviews.first?.place(at: bounds.origin, proposal: ProposedViewSize(bounds.size))
  }
}

#if os(iOS)
/// 트리거 뒤에 깔려 떠 있는 패널을 띄운다 — 시스템 팝오버 대신 직접 그리는 표시(UIPresentationController)다.
/// 시스템 팝오버는 iOS 26 부터 바탕 클래스를 무시하고 자기 유리 면 · 부풀어 오르는 움직임으로 그려, 면 · 자리 · 움직임을 모두 여기서 정한다(웹 placeFloating 과 같은 규칙)
struct PanelPopover: UIViewControllerRepresentable {
  @Binding var isPresented: Bool
  let placement: TPopoverPlacement
  let align: TPopoverAlign
  /// 닫히는 움직임이 끝난 뒤(코드로 닫든 바깥 누름이든)
  var onClosed: (() -> Void)? = nil
  /// 입력칸에 붙는 겹침 — 칸 폭 이상 · 앞쪽 맞춤 · 투명도 + 4pt 움직임(Select 목록). 아니면 내용 폭 · 0.96 에서 커지는 팝오버 움직임
  var field = false
  /// 패널을 그린다 — 받는 값은 패널 최대 폭과 창 높이(목록 높이 상한을 정할 때)
  let panel: (_ maxWidth: CGFloat, _ windowHeight: CGFloat) -> AnyView

  func makeCoordinator() -> Coordinator { Coordinator(self) }

  func makeUIViewController(context: Context) -> Anchor {
    let anchor = Anchor()
    let coordinator = context.coordinator
    coordinator.anchor = anchor
    // 처음부터 열린 채(defaultOpen)면 아직 창에 붙기 전이라 띄울 수 없다 — 화면에 뜬 뒤 다시 본다
    anchor.appeared = { [weak coordinator] in coordinator?.sync() }
    // 열린 채 트리거가 자라거나(고를 때마다 줄이 느는 칸) 회전 · 창 크기가 바뀌면 자리를 다시 잡는다
    anchor.resized = { [weak coordinator] in coordinator?.triggerResized() }
    // 패널을 띄우기 전에 이미 떠 있던 키보드도 피하도록 처음부터 지켜본다
    coordinator.watchKeyboard()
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

  /// 패널 자리(창 좌표) — 고른 쪽으로 트리거에서 gap 띄우고, 가로는 맞춤대로(start 면 패널 앞쪽 끝 = 트리거 앞쪽 끝, 오른쪽에서 왼쪽으로 쓰는 말이면 오른쪽) 두되 칸 가장자리 margin 안으로 당긴다.
  /// 그쪽 자리가 패널보다 작으면 높이를 자리만큼 줄인다(내용이 구른다)
  nonisolated static func frame(_ side: TPopoverPlacement, _ align: TPopoverAlign, anchor: CGRect, panel: CGSize, viewport: CGRect, layoutDirection: LayoutDirection = .leftToRight, gap: CGFloat = TenseigoSpace.s2, margin: CGFloat = TenseigoSpace.s3) -> CGRect {
    let rtl = layoutDirection == .rightToLeft
    let raw = switch align {
    case .start: rtl ? anchor.maxX - panel.width : anchor.minX
    case .center: anchor.midX - panel.width / 2
    case .end: rtl ? anchor.minX : anchor.maxX - panel.width
    }
    let x = min(max(raw, viewport.minX + margin), max(viewport.minX + margin, viewport.maxX - margin - panel.width))
    let room = side == .bottom ? viewport.maxY - margin - anchor.maxY - gap : anchor.minY - gap - viewport.minY - margin
    let height = min(panel.height, max(0, room))
    let y = side == .bottom ? anchor.maxY + gap : anchor.minY - gap - height
    return CGRect(x: x, y: y, width: panel.width, height: height)
  }

  /// 칸에 붙는 겹침이 받을 수 있는 가장 넓은 폭 — 창 안쪽 margin 까지(웹 maxWidth: 창 폭 - 여백)
  nonisolated static func fieldMaxWidth(window: CGFloat, margin: CGFloat = TenseigoSpace.s3) -> CGFloat {
    window - margin * 2
  }

  /// 열리기 전 · 닫힌 뒤의 모양 — 칸 겹침은 트리거 쪽 4pt 에서 내려오고(닫힐 때는 투명도만), 팝오버는 트리거 쪽 가장자리를 붙든 채 0.96 에서 커지며 4pt 다가오고 0.98 로 사라진다.
  /// 동작 줄이기면 투명도만(제자리)
  nonisolated static func hiddenTransform(side: TPopoverPlacement, height: CGFloat, field: Bool, opening: Bool, reduceMotion: Bool) -> CGAffineTransform {
    if reduceMotion { return .identity }
    // 트리거 쪽 — 아래로 열리면 위(-), 위로 열리면 아래(+)
    let toward: CGFloat = side == .bottom ? -1 : 1
    if field { return opening ? CGAffineTransform(translationX: 0, y: toward * TenseigoSpace.s1) : .identity }
    let scale = opening ? openFrom : closeTo
    // 가운데 기준 축소로 트리거 쪽 가장자리가 밀려난 만큼 되돌려 그 가장자리를 붙든다
    let hold = toward * (1 - scale) * height / 2
    let shift = opening ? toward * TenseigoSpace.s1 : 0
    return CGAffineTransform(translationX: 0, y: hold + shift).scaledBy(x: scale, y: scale)
  }

  nonisolated static let openFrom: CGFloat = 0.96 // tokens-only: 웹 Popover 의 여는 시작 크기(토큰 없음)
  nonisolated static let closeTo: CGFloat = 0.98 // tokens-only: 웹 Popover 의 닫히는 끝 크기(토큰 없음)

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

  /// 트리거와 같은 자리 · 크기의 보이지 않는 칸 — 패널 자리를 재는 기준
  final class Anchor: UIViewController {
    var appeared: (() -> Void)?
    var resized: (() -> Void)?
    private var lastSize: CGSize = .zero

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

    override func viewDidLayoutSubviews() {
      super.viewDidLayoutSubviews()
      guard view.bounds.size != lastSize else { return }
      lastSize = view.bounds.size
      resized?()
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

  @MainActor final class Coordinator: NSObject, UIViewControllerTransitioningDelegate {
    var parent: PanelPopover
    var environment = EnvironmentValues()
    weak var anchor: Anchor?
    private var host: Host?
    /// 닫히는 중 — UIKit 은 닫히는 동안 새로 띄우지 못하므로 끝난 뒤 다시 본다
    private var closing = false
    /// 띄우기를 다음 차례로 미뤄 둠 — 한 번에 열림이 여러 번 바뀌어도 한 번만 띄운다
    private var presentQueued = false
    /// 떠 있는 키보드 틀(화면 좌표) — 키보드가 덮은 아래쪽은 패널 자리에서 뺀다
    private var keyboard: CGRect?
    private var keyboardObservers: [NSObjectProtocol] = []
    /// 패널이 지금 붙은 쪽 — 여닫는 움직임이 그쪽에서 온다
    private(set) var side: TPopoverPlacement = .bottom
    /// 열기 전 VoiceOver 초점 — 닫히면 돌려준다
    private var priorFocus: Any?

    init(_ parent: PanelPopover) {
      self.parent = parent
    }

    var reduceMotion: Bool { environment.tenseigo.reduceMotion }

    func watchKeyboard() {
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
      keyboard = screenFrame
      place()
    }

    /// 트리거 크기가 바뀌면 — 칸 겹침의 최소 폭(칸 폭)도 따라가야 하므로 내용부터 다시 만든다. 배치 중이라 다음 차례에
    func triggerResized() {
      guard host != nil else { return }
      DispatchQueue.main.async { [weak self] in
        guard let self, let host else { return }
        host.rootView = root()
        place()
      }
    }

    func sync() {
      // 우리 모르게 내려갔거나 띄우지 못한 호스팅은 버린다 — 남겨 두면 다시 열리지 않는다
      if let h = host, h.presentingViewController == nil, !h.isBeingPresented { host = nil }
      if !parent.isPresented {
        close()
      } else if let host {
        host.rootView = root()
        style(host)
        // 트리거가 자리만 옮긴 경우(크기 그대로)도 — SwiftUI 배치가 끝난 다음 차례에 다시 잰다
        DispatchQueue.main.async { [weak self] in self?.place() }
      } else {
        queuePresent()
      }
    }

    func tearDown() {
      closing = false
      unwatchKeyboard()
      anchor?.resized = nil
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
      host.preferredContentSize = host.sizeThatFits(in: CGSize(width: panelWidthLimit(window), height: window.bounds.height))
      host.modalPresentationStyle = .custom
      host.transitioningDelegate = self
      host.resized = { [weak self] in self?.place() }
      host.escaped = { [weak self] in self?.closeByUser() }
      self.host = host
      priorFocus = UIAccessibility.focusedElement(using: .notificationVoiceOver)
      anchor.present(host, animated: true) {
        UIAccessibility.post(notification: .screenChanged, argument: host.view)
      }
      style(host)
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
      guard host.presentingViewController != nil else { return }
      closing = true
      let focus = priorFocus
      priorFocus = nil
      host.dismiss(animated: true) { [weak self] in
        self?.closing = false
        if let focus { UIAccessibility.post(notification: .layoutChanged, argument: focus) }
        self?.parent.onClosed?()
        self?.sync()
      }
    }

    /// 바깥 누름 · Esc · VoiceOver 닫기 몸짓 — 열림 바인딩도 되돌린다
    func closeByUser() {
      close()
      parent.isPresented = false
    }

    /// 크기 · 키보드가 바뀌면 자리를 다시 잡는다
    private func place() {
      guard let container = host?.presentationController?.containerView else { return }
      container.setNeedsLayout()
      container.layoutIfNeeded()
    }

    /// 패널이 받을 수 있는 가장 넓은 폭 — 칸 겹침은 창 안쪽까지, 팝오버는 최대 폭
    private func panelWidthLimit(_ window: UIWindow) -> CGFloat {
      parent.field ? PanelPopover.fieldMaxWidth(window: window.bounds.width) : PanelPopover.maxWidth(window: window.bounds.width)
    }

    /// 표시 칸(창 전체) 안의 패널 자리 — 쪽 고르기 · 뒤집기 · 당기기는 웹 placeFloating 규칙
    func panelFrame(in container: UIView) -> CGRect {
      guard let host, let source = anchor?.view, let window = source.window else { return .zero }
      var size = host.preferredContentSize
      size.width = min(size.width, panelWidthLimit(window))
      let trigger = source.convert(source.bounds, to: container)
      let keyboardFrame = keyboard.map { window.convert($0, from: window.screen.coordinateSpace) }
      let viewport = PanelPopover.viewport(window: container.bounds, safe: window.safeAreaInsets, keyboard: keyboardFrame)
      side = PanelPopover.side(parent.placement, anchor: trigger, panelHeight: size.height, viewport: viewport)
      return PanelPopover.frame(side, parent.field ? .start : parent.align, anchor: trigger, panel: size, viewport: viewport, layoutDirection: environment.layoutDirection)
    }

    /// 새 호스팅은 트리거 쪽 환경을 모르므로 통째로 건넨다 — 토큰 · 모드 · 언어 · 앱이 넣은 값까지 트리거 자리와 같다
    private func root() -> AnyView {
      let window = anchor?.view.window ?? host?.view.window
      let limit = window.map(panelWidthLimit) ?? TenseigoComponent.Popover.maxWidth
      let panel = parent.panel(limit, window?.bounds.height ?? .infinity)
      // 칸 겹침은 칸 폭 이상 · 내용만큼 · 창 안쪽까지(웹 minWidth: 칸 폭 · w-max · maxWidth)
      let sized = parent.field ? AnyView(FieldPanelWidth(min: anchor?.view.bounds.width ?? 0, max: limit) { panel }) : panel
      return AnyView(sized.environment(\.self, environment))
    }

    private func style(_ host: Host) {
      let ts = environment.tenseigo
      // 패널 안 UIKit 부품(입력칸 · 키보드)도 같은 밝기로
      host.overrideUserInterfaceStyle = ts.theme == .dark ? .dark : .light
      // 열린 채로 모드(밝기 · 계절)가 바뀌면 면도 바로 바꾼다
      (host.presentationController as? PanelPresentation)?.surface.apply(PanelSurface.Style(ts))
    }

    func presentationController(forPresented presented: UIViewController, presenting: UIViewController?, source: UIViewController) -> UIPresentationController? {
      let presentation = PanelPresentation(presentedViewController: presented, presenting: presenting, coordinator: self)
      presentation.surface.apply(PanelSurface.Style(environment.tenseigo))
      presentation.outsideLabel = environment.tenseigo.messages.ui.close
      return presentation
    }

    func animationController(forPresented presented: UIViewController, presenting: UIViewController, source: UIViewController) -> UIViewControllerAnimatedTransitioning? {
      PanelAnimator(opening: true, coordinator: self)
    }

    func animationController(forDismissed dismissed: UIViewController) -> UIViewControllerAnimatedTransitioning? {
      PanelAnimator(opening: false, coordinator: self)
    }

    /// 여닫는 움직임 — 팝오버 열림은 snappy, 칸 겹침 열림 · 동작 줄이기는 fast enter, 닫힘은 fast exit
    func motion(opening: Bool) -> Animation {
      guard opening else { return TenseigoEase.exit(TenseigoDuration.fast) }
      return parent.field || reduceMotion ? TenseigoEase.enter(TenseigoDuration.fast) : environment.tenseigo.springs.snappy
    }
  }
}

/// 떠 있는 패널의 표시 — 창 전체 칸 위에 패널 면을 놓고, 나머지는 바깥 누름 자리(누르면 닫힘)로 덮는다.
/// 칸은 VoiceOver 모달 — 열린 동안 패널과 바깥 닫기만 읽는다(시스템 팝오버와 같다)
final class PanelPresentation: UIPresentationController {
  let surface = PanelSurface()
  private let outside = OutsideView()
  private weak var coordinator: PanelPopover.Coordinator?

  var outsideLabel: String? {
    get { outside.accessibilityLabel }
    set { outside.accessibilityLabel = newValue }
  }

  init(presentedViewController: UIViewController, presenting: UIViewController?, coordinator: PanelPopover.Coordinator) {
    self.coordinator = coordinator
    super.init(presentedViewController: presentedViewController, presenting: presenting)
    outside.close = { [weak coordinator] in coordinator?.closeByUser() }
  }

  override var presentedView: UIView? { surface }

  override func presentationTransitionWillBegin() {
    super.presentationTransitionWillBegin()
    guard let containerView else { return }
    outside.frame = containerView.bounds
    outside.autoresizingMask = [.flexibleWidth, .flexibleHeight]
    containerView.insertSubview(outside, at: 0)
    containerView.accessibilityViewIsModal = true
    surface.embed(presentedViewController.view)
  }

  override var frameOfPresentedViewInContainerView: CGRect {
    guard let containerView, let coordinator else { return .zero }
    return coordinator.panelFrame(in: containerView)
  }

  override func containerViewWillLayoutSubviews() {
    super.containerViewWillLayoutSubviews()
    // 움직이는 동안(transform 이 걸린 채)에도 맞도록 frame 대신 bounds · center 로 놓는다
    let f = frameOfPresentedViewInContainerView
    surface.bounds = CGRect(origin: .zero, size: f.size)
    surface.center = CGPoint(x: f.midX, y: f.midY)
  }

}

/// 패널 바깥 — 손이 닿는 순간 닫는다(웹 pointerdown, 끌어도 닫힌다). VoiceOver 는 「닫기」 단추로 읽고, 두 번 탭 · 닫기 몸짓이 화면 가운데 누름으로 패널에 새지 않게 직접 닫는다
final class OutsideView: UIView {
  var close: (() -> Void)?

  override init(frame: CGRect) {
    super.init(frame: frame)
    backgroundColor = .clear
    isAccessibilityElement = true
    accessibilityTraits = .button
  }

  required init?(coder: NSCoder) {
    fatalError("init(coder:) is not supported")
  }

  override func touchesBegan(_ touches: Set<UITouch>, with event: UIEvent?) {
    close?()
  }

  override func accessibilityActivate() -> Bool {
    close?()
    return true
  }

  override func accessibilityPerformEscape() -> Bool {
    close?()
    return true
  }
}

/// 여닫는 움직임 — 토큰 Animation 을 UIKit 에 그대로 건넨다(UIView.animate(_:changes:))
final class PanelAnimator: NSObject, UIViewControllerAnimatedTransitioning {
  private let opening: Bool
  private weak var coordinator: PanelPopover.Coordinator?

  init(opening: Bool, coordinator: PanelPopover.Coordinator) {
    self.opening = opening
    self.coordinator = coordinator
  }

  func transitionDuration(using context: UIViewControllerContextTransitioning?) -> TimeInterval {
    opening ? TenseigoDuration.base : TenseigoDuration.fast
  }

  func animateTransition(using context: UIViewControllerContextTransitioning) {
    MainActor.assumeIsolated {
      guard let view = context.view(forKey: opening ? .to : .from) else {
        context.completeTransition(!context.transitionWasCancelled)
        return
      }
      if opening, let presented = context.viewController(forKey: .to) {
        // 움직임을 고르기 전에 자리부터 — 붙는 쪽(side)과 패널 높이가 이 계산에서 정해진다
        let f = context.finalFrame(for: presented)
        view.bounds = CGRect(origin: .zero, size: f.size)
        view.center = CGPoint(x: f.midX, y: f.midY)
      }
      let field = coordinator?.parent.field ?? false
      let reduce = coordinator?.reduceMotion ?? false
      let side = coordinator?.side ?? .bottom
      let motion = coordinator?.motion(opening: opening) ?? TenseigoEase.standard(TenseigoDuration.fast)
      let hidden = PanelPopover.hiddenTransform(side: side, height: view.bounds.height, field: field, opening: opening, reduceMotion: reduce)
      if opening {
        context.containerView.addSubview(view)
        view.alpha = 0
        view.transform = hidden
      }
      UIView.animate(motion) {
        view.alpha = opening ? 1 : 0
        view.transform = opening ? .identity : hidden
      } completion: {
        context.completeTransition(!context.transitionWasCancelled)
      }
    }
  }
}

/// 패널 면 — surfaceRaised · border 1 · radius.lg · 그림자 2(웹 shadow-2 = elevation[1]). 내용은 둥근 모서리로 자른다
final class PanelSurface: UIView {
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

  private let clip = UIView()

  override init(frame: CGRect) {
    super.init(frame: frame)
    layer.cornerRadius = TenseigoRadius.lg
    layer.cornerCurve = .continuous
    layer.borderWidth = 1
    clip.layer.cornerRadius = TenseigoRadius.lg
    clip.layer.cornerCurve = .continuous
    clip.clipsToBounds = true
    clip.frame = bounds
    clip.autoresizingMask = [.flexibleWidth, .flexibleHeight]
    addSubview(clip)
  }

  required init?(coder: NSCoder) {
    fatalError("init(coder:) is not supported")
  }

  func embed(_ content: UIView) {
    content.frame = clip.bounds
    content.autoresizingMask = [.flexibleWidth, .flexibleHeight]
    clip.addSubview(content)
  }

  override func layoutSubviews() {
    super.layoutSubviews()
    layer.shadowPath = UIBezierPath(roundedRect: bounds, cornerRadius: TenseigoRadius.lg).cgPath
  }

  func apply(_ s: Style) {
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
