import SwiftUI

/// 확인 창 변형 — 버튼 배치 · 처음 포커스 · 바깥 눌러 닫기가 변형마다 정해져 있다(DESIGN.md 「변형 목록 — Dialog」 표)
public enum TDialogVariant: Sendable, CaseIterable {
  /// 확인 1개 — 알려 주기만
  case alert
  /// 취소 · 확인
  case confirm
  /// 취소 · 위험(빨강) — 처음 포커스 취소, 바깥 눌러도 닫히지 않음
  case danger
  /// 버튼 셋 세로 — 취소 맨 아래
  case stacked
  /// 입력칸 + 취소 · 저장
  case input
  /// 위쪽 그림 크게 — 레벨 업 · 하나마루
  case celebration
}

/// 확인 창 버튼. `role` 이 cancel 이면 가로 배치에서 왼쪽, 세로 배치에서 맨 아래
public struct TDialogAction: Sendable, Identifiable {
  public enum Role: Sendable {
    case cancel, confirm, destructive
  }

  /// onRequestClose 로 돌려받는 값 — 한 창 안에서 버튼마다 달라야 한다(처음 포커스 · 목록 id 로 쓴다)
  public let value: String
  public let label: String
  public let role: Role?
  public let disabled: Bool
  public let loading: Bool
  public var id: String { value }

  public init(value: String, label: String, role: Role? = nil, disabled: Bool = false, loading: Bool = false) {
    self.value = value
    self.label = label
    self.role = role
    self.disabled = disabled
    self.loading = loading
  }
}

extension View {
  /// 화면 가운데 확인 창. 열리면 뒤 화면을 막고(누르기 · 굴리기 · 읽기 프로그램 모두) 닫히면 연 요소로 포커스가 돌아간다.
  /// 버튼을 누르면 그 `value`, 바깥을 누르면 "outside", Esc · 읽기 프로그램의 닫기 몸짓이면 "escape" 로 `onRequestClose` 를 부른다 — 앱이 `isPresented` 를 내린다.
  /// 바깥 눌러 닫기는 변형을 따르고(`closeOnOutside` 로 덮어쓰기), 닫지 않는 창은 바깥을 누르면 살짝 튄다. 0.94배 · 8pt 아래에서 gentle 스프링으로 떠오른다(동작 줄이기면 투명도만).
  /// 뒤 클로저는 설명 아래 내용(입력 변형의 입력칸 등). 입력칸의 처음 포커스는 앱이 정한다 — 입력칸에 `.focused($f)` 를 걸고 `.task { f = true }` 로.
  /// 시스템 전체 화면 덮개는 한 뷰에 하나만 뜬다 — 다음 창은 앞 창의 `onClosed` 에서 열고(onRequestClose 에서 열면 조용히 뜨지 않는다), 시트 위의 창은 시트 내용 쪽에 붙인다.
  public func tDialog<Extra: View>(
    isPresented: Binding<Bool>,
    variant: TDialogVariant = .confirm,
    title: String,
    description: String? = nil,
    actions: [TDialogAction]? = nil,
    art: AnyView? = nil,
    closeOnOutside: Bool? = nil,
    onSubmit: (() -> Void)? = nil,
    onRequestClose: ((String) -> Void)? = nil,
    onClosed: (() -> Void)? = nil,
    @ViewBuilder content: () -> Extra
  ) -> some View {
    modifier(DialogModifier(
      isPresented: isPresented,
      spec: DialogSpec(variant: variant, title: title, description: description, actions: actions, closeOnOutside: closeOnOutside),
      art: art, onSubmit: onSubmit, onRequestClose: onRequestClose, onClosed: onClosed, extra: content()
    ))
  }

  /// 내용 자리 없는 확인 창
  public func tDialog(
    isPresented: Binding<Bool>,
    variant: TDialogVariant = .confirm,
    title: String,
    description: String? = nil,
    actions: [TDialogAction]? = nil,
    art: AnyView? = nil,
    closeOnOutside: Bool? = nil,
    onSubmit: (() -> Void)? = nil,
    onRequestClose: ((String) -> Void)? = nil,
    onClosed: (() -> Void)? = nil
  ) -> some View {
    tDialog(
      isPresented: isPresented, variant: variant, title: title, description: description, actions: actions, art: art,
      closeOnOutside: closeOnOutside, onSubmit: onSubmit, onRequestClose: onRequestClose, onClosed: onClosed, content: { EmptyView() }
    )
  }
}

/// 변형 표 — 세 플랫폼이 같은 표를 쓴다(웹 DIALOG_VARIANTS)
struct DialogSpec {
  enum Layout: Equatable { case row, column }
  enum Focus: Equatable { case confirm, cancel, field }

  let variant: TDialogVariant
  let title: String
  let description: String?
  let actions: [TDialogAction]?
  let closeOnOutside: Bool?

  nonisolated static func closesOnOutside(_ v: TDialogVariant) -> Bool {
    switch v {
    case .alert, .confirm, .celebration: true
    case .danger, .stacked, .input: false
    }
  }

  nonisolated static func layout(_ v: TDialogVariant) -> Layout { v == .stacked ? .column : .row }

  nonisolated static func initialFocus(_ v: TDialogVariant) -> Focus {
    switch v {
    case .danger: .cancel
    case .input: .field
    default: .confirm
    }
  }

  /// 취소는 가로 배치에서 왼쪽, 세로 배치에서 맨 아래 — 넘긴 순서와 상관없이
  nonisolated static func ordered(_ actions: [TDialogAction], layout: Layout) -> [TDialogAction] {
    let cancel = actions.filter { $0.role == .cancel }
    let rest = actions.filter { $0.role != .cancel }
    return layout == .row ? cancel + rest : rest + cancel
  }

  /// 변형마다 기본 버튼 — 글자는 화면 언어의 기본 문구
  static func defaults(_ v: TDialogVariant, _ ui: TenseigoMessages.UI) -> [TDialogAction] {
    let cancel = TDialogAction(value: "cancel", label: ui.cancel, role: .cancel)
    switch v {
    case .alert: return [TDialogAction(value: "confirm", label: ui.ok, role: .confirm)]
    case .confirm: return [cancel, TDialogAction(value: "confirm", label: ui.ok, role: .confirm)]
    case .danger: return [cancel, TDialogAction(value: "confirm", label: ui.delete, role: .destructive)]
    case .stacked: return [cancel]
    case .input: return [cancel, TDialogAction(value: "confirm", label: ui.save, role: .confirm)]
    case .celebration: return [TDialogAction(value: "confirm", label: ui.continue, role: .confirm)]
    }
  }

  /// 버튼 모양 — 확인 primary · 위험 danger · 세로 배치의 취소 ghost · 나머지 secondary
  nonisolated static func buttonVariant(_ role: TDialogAction.Role?, layout: Layout) -> TButton.Variant {
    switch role {
    case .confirm: .primary
    case .destructive: .danger
    case .cancel where layout == .column: .ghost
    default: .secondary
    }
  }
}

/// 카드가 어디쯤인지 — 떠오르기 전 · 열림 · 사라지는 중
enum DialogPhase: Equatable {
  case hidden, shown, leaving
}

struct DialogModifier<Extra: View>: ViewModifier {
  let isPresented: Binding<Bool>
  let spec: DialogSpec
  let art: AnyView?
  let onSubmit: (() -> Void)?
  let onRequestClose: ((String) -> Void)?
  let onClosed: (() -> Void)?
  let extra: Extra
  /// 덮개(전체 화면 겹)가 떠 있는지 — 카드가 사라지는 움직임이 끝난 뒤에 내린다
  @State private var covered = false
  @State private var phase = DialogPhase.hidden
  @Environment(\.tenseigo) private var ts

  func body(content: Content) -> some View {
    content
      // hako-debt: 시스템 덮개는 한 번에 하나라 앞 창이 닫히기 전에 연 창 · 시트 위에서 연 창은 조용히 뜨지 않는다(문서로 안내). 잦으면 창 순서를 정하는 공용 조정자 + 대기열로
      .fullScreenCover(isPresented: $covered) {
        DialogSurface(spec: spec, art: art, phase: phase, onSubmit: onSubmit, request: request, extra: extra)
          .presentationBackground(.clear)
          .onAppear { appear() }
      }
      .onChange(of: isPresented.wrappedValue, initial: true) { _, open in open ? present() : dismiss() }
  }

  /// 시스템 덮개의 올라오는 움직임은 끄고, 카드 움직임만 보인다
  private func present() {
    switch Self.step(open: true, covered: covered, phase: phase) {
    case .cover:
      phase = .hidden
      var t = Transaction()
      t.disablesAnimations = true
      withTransaction(t) { covered = true }
    case .reshow:
      // 사라지는 중에 다시 열렸다 — 덮개는 그대로 두고 카드만 되돌린다
      appear()
    case .none, .leave:
      break
    }
  }

  private func appear() {
    withAnimation(ts.reduceMotion ? TenseigoEase.standard(TenseigoDuration.base) : ts.springs.gentle) { phase = .shown }
  }

  private func dismiss() {
    guard Self.step(open: false, covered: covered, phase: phase) == .leave else { return }
    withAnimation(TenseigoEase.exit(TenseigoDuration.fast)) { phase = .leaving } completion: {
      // 사라지는 동안 다시 열렸으면 덮개를 내리지 않고 닫힘도 알리지 않는다
      guard Self.finishesClose(isPresented: isPresented.wrappedValue) else { return }
      var t = Transaction()
      t.disablesAnimations = true
      withTransaction(t) { covered = false }
      onClosed?()
    }
  }

  private func request(_ reason: String) {
    if let onRequestClose { onRequestClose(reason) } else { isPresented.wrappedValue = false }
  }

  /// isPresented 가 바뀌었을 때 할 일 — 덮개 띄우기 · 사라지던 카드 되돌리기 · 사라지기 · 할 일 없음
  enum Step: Equatable {
    case none, cover, reshow, leave
  }

  nonisolated static func step(open: Bool, covered: Bool, phase: DialogPhase) -> Step {
    switch (open, covered) {
    case (true, false): .cover
    case (true, true): phase == .leaving ? .reshow : .none
    case (false, true): phase == .leaving ? .none : .leave
    case (false, false): .none
    }
  }

  /// 사라지는 움직임이 끝났을 때 덮개를 내리고 onClosed 를 부를지 — 그동안 다시 열렸으면 아니다
  nonisolated static func finishesClose(isPresented: Bool) -> Bool {
    !isPresented
  }
}

/// 덮개 안 — 막(scrim) + 가운데 카드. 카드는 340(축하 360), 좁은 화면에서는 양옆 space.4 를 남기고 꽉. 길면 창 전체가 구른다
struct DialogSurface<Extra: View>: View {
  let spec: DialogSpec
  let art: AnyView?
  let phase: DialogPhase
  let onSubmit: (() -> Void)?
  let request: (String) -> Void
  let extra: Extra
  @State private var nudge = false
  @State private var celebrated = 0
  @AccessibilityFocusState private var focused: String?
  @Environment(\.tenseigo) private var ts

  var body: some View {
    let v = spec.variant
    let layout = DialogSpec.layout(v)
    let list = DialogSpec.ordered(spec.actions ?? DialogSpec.defaults(v, ts.messages.ui), layout: layout)
    let card = Self.card(phase, reduceMotion: ts.reduceMotion)
    GeometryReader { g in
      ScrollView {
        cardView(list: list, layout: layout)
          .scaleEffect(nudge && !ts.reduceMotion ? Self.nudgeScale : 1)
          .opacity(nudge && ts.reduceMotion ? Self.nudgeOpacity : 1)
          .scaleEffect(card.scale)
          .offset(y: card.offsetY)
          .opacity(card.opacity)
          .padding(TenseigoSpace.s4)
          .frame(maxWidth: .infinity, minHeight: g.size.height)
          // 카드 밖(막 위)을 누르면 바깥 누름 — 카드는 자기 누름을 먹어 여기까지 오지 않는다
          .contentShape(Rectangle())
          .onTapGesture { outside() }
      }
      .scrollBounceBehavior(.basedOnSize)
    }
    .background {
      ts.colors.scrim.ignoresSafeArea().opacity(phase == .shown ? 1 : 0).accessibilityHidden(true)
    }
    .accessibilityAction(.escape) { request("escape") }
    // Esc — .onKeyPress 는 포커스가 있어야 받으므로, 보이지 않는 취소 단추에 키를 단다
    .background { EscapeKey { request("escape") } }
    .tenseigoHaptic(.success, trigger: celebrated) { _, new in new > 0 }
    .task {
      if v == .celebration { celebrated += 1 }
      // 카드가 떠오른 뒤 처음 포커스(위험 변형은 취소 — 실수로 지우지 않게)를 읽기 프로그램에 준다
      try? await Task.sleep(for: .seconds(TenseigoDuration.base))
      focused = Self.firstFocus(list, variant: v)
    }
  }

  @ViewBuilder private func cardView(list: [TDialogAction], layout: DialogSpec.Layout) -> some View {
    let celebration = spec.variant == .celebration
    let shadow = ts.elevation[2]
    let align: HorizontalAlignment = celebration ? .center : .leading
    let textAlign: TextAlignment = celebration ? .center : .leading
    VStack(alignment: align, spacing: 0) {
      if celebration {
        // hako-debt: 기본 그림(하나마루 도장)과 계절 조각은 TStamp · TSeasonParticles 가 생기면 넣는다 — 지금은 앱이 넘긴 art 만
        VStack { art }
          .frame(maxWidth: .infinity, minHeight: TenseigoSpace.s10 * 2 + TenseigoSpace.s16 + TenseigoSpace.s12)
          .background(LinearGradient(colors: [ts.colors.wash, ts.colors.surfaceRaised], startPoint: .top, endPoint: .bottom))
          .accessibilityHidden(art == nil)
      }
      VStack(alignment: align, spacing: 0) {
        Text(spec.title).tenseigoText(ts.type.headline).foregroundStyle(ts.colors.text)
          .multilineTextAlignment(textAlign)
          .accessibilityAddTraits(.isHeader)
        if let description = spec.description {
          Text(description).tenseigoText(ts.type.label, weight: .regular).foregroundStyle(ts.colors.textMuted)
            .multilineTextAlignment(textAlign)
            .padding(.top, TenseigoSpace.s2)
        }
        if Extra.self != EmptyView.self {
          extra.frame(maxWidth: .infinity, alignment: .leading).padding(.top, TenseigoSpace.s4)
        }
        actions(list, layout: layout).padding(.top, TenseigoSpace.s5)
      }
      .padding(.horizontal, TenseigoSpace.s6)
      .padding(.top, celebration ? TenseigoSpace.s1 : TenseigoSpace.s6)
      .padding(.bottom, TenseigoSpace.s6)
    }
    .frame(maxWidth: celebration ? TenseigoComponent.Dialog.widthWide : TenseigoComponent.Dialog.width)
    .background(ts.colors.surfaceRaised)
    .clipShape(RoundedRectangle(cornerRadius: TenseigoRadius.xl))
    .overlay { RoundedRectangle(cornerRadius: TenseigoRadius.xl).strokeBorder(ts.colors.border, lineWidth: 1) }
    .shadow(color: .black.opacity(shadow.opacity), radius: shadow.blur / 2, y: shadow.y)
    .contentShape(Rectangle())
    .onTapGesture {}
    .accessibilityElement(children: .contain)
  }

  @ViewBuilder private func actions(_ list: [TDialogAction], layout: DialogSpec.Layout) -> some View {
    if layout == .column {
      VStack(spacing: TenseigoSpace.s2) { ForEach(list) { button($0, layout: layout) } }
    } else {
      // 가로로 들어가면 같은 폭, 글이 길면 확인이 위로 오게 쌓는다(웹 flex-wrap-reverse)
      ViewThatFits(in: .horizontal) {
        HStack(spacing: TenseigoSpace.s2) { ForEach(list) { button($0, layout: layout) } }
        VStack(spacing: TenseigoSpace.s2) { ForEach(list.reversed()) { button($0, layout: layout) } }
      }
    }
  }

  private func button(_ a: TDialogAction, layout: DialogSpec.Layout) -> some View {
    TButton(a.label, variant: DialogSpec.buttonVariant(a.role, layout: layout), loading: a.loading, block: true) { press(a) }
      .disabled(a.disabled)
      .accessibilityFocused($focused, equals: a.value)
  }

  private func press(_ a: TDialogAction) {
    if spec.variant == .input, a.role == .confirm, let onSubmit {
      onSubmit()
      return
    }
    request(a.value)
  }

  private func outside() {
    if spec.closeOnOutside ?? DialogSpec.closesOnOutside(spec.variant) {
      request("outside")
      return
    }
    // 닫지 않는 창 — 1 → 1.025 → 1 로 튄다(동작 줄이기는 투명도 1 → 0.7 → 1)
    withAnimation(TenseigoEase.standard(TenseigoDuration.base / 2)) { nudge = true } completion: {
      withAnimation(TenseigoEase.standard(TenseigoDuration.base / 2)) { nudge = false }
    }
  }

  // MARK: 화면과 테스트가 같이 쓰는 규칙

  static var nudgeScale: CGFloat { 1.025 } // tokens-only: 계약의 「1 → 1.025 → 1」 튐(튐 크기 토큰 없음)
  static var nudgeOpacity: Double { 0.7 } // tokens-only: 계약의 동작 줄이기 튐 투명도(토큰 없음)

  struct CardState: Equatable {
    let scale: CGFloat
    let offsetY: CGFloat
    let opacity: Double
  }

  /// 떠오르기 전 0.94배 · 8pt 아래, 열림 제자리, 사라질 때 0.97배. 동작 줄이기는 투명도만
  nonisolated static func card(_ phase: DialogPhase, reduceMotion: Bool) -> CardState {
    switch (phase, reduceMotion) {
    case (.shown, _): CardState(scale: 1, offsetY: 0, opacity: 1)
    case (_, true): CardState(scale: 1, offsetY: 0, opacity: 0)
    case (.hidden, false): CardState(scale: 0.94, offsetY: TenseigoSpace.s2, opacity: 0) // tokens-only: 계약의 「0.94 → 1」 떠오름 시작 크기
    case (.leaving, false): CardState(scale: 0.97, offsetY: 0, opacity: 0) // tokens-only: 계약의 「0.97배로 줄며 사라짐」
    }
  }

  /// 처음 포커스 — 위험은 취소, 입력은 입력칸(앱이 둔 칸이라 여기서는 정하지 않는다), 나머지는 확인(없으면 첫 버튼)
  nonisolated static func firstFocus(_ list: [TDialogAction], variant: TDialogVariant) -> String? {
    switch DialogSpec.initialFocus(variant) {
    case .cancel: list.first { $0.role == .cancel }?.value ?? list.first?.value
    case .field: nil
    case .confirm: list.first { $0.role == .confirm || $0.role == .destructive }?.value ?? list.first?.value
    }
  }
}

/// 키보드 Esc(취소 단축키)를 받는 보이지 않는 단추 — 확인 창 · 시트가 뒤에 깐다. 읽기 프로그램은 escape 동작을 따로 받는다
struct EscapeKey: View {
  let action: () -> Void

  var body: some View {
    Button(action: action) { Color.clear }
      .keyboardShortcut(.cancelAction)
      .opacity(0)
      .allowsHitTesting(false)
      .accessibilityHidden(true)
  }
}
