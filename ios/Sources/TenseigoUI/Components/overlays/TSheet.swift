import SwiftUI
import UIKit

/// 시트가 닫아 달라고 한 까닭 — 손잡이 누름 · 끌어내림(시스템 시트의 바깥 누름 포함) · 닫기(×) · 바깥 누름(부모 틀 안 시트) · Esc
public enum TSheetCloseReason: Sendable {
  case handle, drag, close, outside, escape
}

/// 시트가 멈출 높이 — 절반 · 화면 가득 · 화면 높이의 비율(0–1)
public enum TSheetSnapPoint: Hashable, Sendable {
  case half, full
  case fraction(Double)

  /// 낮은 것부터 늘어놓을 때 쓰는 높이 비율
  var ratio: Double {
    switch self {
    case .half: 0.5
    case .full: 1
    case .fraction(let f): min(1, max(0, f))
    }
  }

  var detent: PresentationDetent {
    switch self {
    case .half: .medium
    case .full: .large
    case .fraction(let f): .fraction(min(1, max(0, f)))
    }
  }
}

extension View {
  /// 아래에서 올라오는 시트(시스템 시트 위에 손잡이 · 머리 · 아래 버튼 자리를 계약대로). 내용이 길면 내용 칸만 구르고 머리 · 아래 버튼은 남는다.
  /// 손잡이를 끌어내리거나 눌러서(버튼 대체) 닫는다. `onRequestClose` 를 주면 닫기 요청을 받아 앱이 `isPresented` 를 내리고, 주지 않으면 스스로 닫힌다.
  /// `dismissible: false` 면 손잡이를 그리지 않고 끌리지 않는다 — 아래 버튼으로만 닫힌다(읽기 프로그램의 닫기 몸짓은 그대로 요청한다).
  /// `contained` 는 화면이 아니라 이 뷰 안에 띄운다(휴대폰 틀 미리보기 — 모달 아님). `snapPoints` 를 주면 그 높이들에만 멈춘다(`snapIndex` 는 낮은 것부터 0).
  /// 멈출 높이가 둘 이상이면 손잡이를 누를 때 다음 높이로 바뀌고(마지막 다음은 처음), 하나 이하면 손잡이를 누르면 닫힌다.
  /// 시스템 시트를 끌어내리는 것은 이미 닫힌 뒤의 알림(`.drag`)이라 거절할 수 없다 — 닫히면 안 되는 시트는 `dismissible: false` 로 끌기를 막는다(이때 바깥 누름 튐은 없다)
  /// 아이패드처럼 넓은 화면(가로 regular)에서는 가운데 창으로 떠 높이가 내용만큼이고, 손잡이 대신 닫기(×)를 단다 — 이때 `snapPoints` 는 쓰지 않는다.
  /// 안쪽 입력칸에 글을 치는 동안에는 높이를 붙잡아 둔다(찾기 결과가 줄어도 시트가 들썩이지 않게) — 키보드를 내리면 내용에 맞춘다.
  /// 읽어 주는 이름은 `title`, 없으면 `label` — 둘 다 없으면 개발 빌드에서 멈춘다
  public func tSheet<Content: View, Footer: View>(
    isPresented: Binding<Bool>,
    contained: Bool = false,
    dismissible: Bool = true,
    label: String? = nil,
    title: String? = nil,
    description: String? = nil,
    snapPoints: [TSheetSnapPoint]? = nil,
    snapIndex: Binding<Int>? = nil,
    showClose: Bool = false,
    onRequestClose: ((TSheetCloseReason) -> Void)? = nil,
    onClosed: (() -> Void)? = nil,
    @ViewBuilder footer: () -> Footer,
    @ViewBuilder content: () -> Content
  ) -> some View {
    modifier(SheetModifier(
      isPresented: isPresented, contained: contained, dismissible: dismissible, label: label, title: title, description: description,
      snapPoints: snapPoints, snapIndex: snapIndex, showClose: showClose, onRequestClose: onRequestClose, onClosed: onClosed,
      panel: SheetPanelContent(content: content(), footer: footer())
    ))
  }

  /// 아래 버튼 자리 없는 시트
  public func tSheet<Content: View>(
    isPresented: Binding<Bool>,
    contained: Bool = false,
    dismissible: Bool = true,
    label: String? = nil,
    title: String? = nil,
    description: String? = nil,
    snapPoints: [TSheetSnapPoint]? = nil,
    snapIndex: Binding<Int>? = nil,
    showClose: Bool = false,
    onRequestClose: ((TSheetCloseReason) -> Void)? = nil,
    onClosed: (() -> Void)? = nil,
    @ViewBuilder content: () -> Content
  ) -> some View {
    tSheet(
      isPresented: isPresented, contained: contained, dismissible: dismissible, label: label, title: title, description: description,
      snapPoints: snapPoints, snapIndex: snapIndex, showClose: showClose, onRequestClose: onRequestClose, onClosed: onClosed,
      footer: { EmptyView() }, content: content
    )
  }
}

/// 시트 안에 놓을 내용 · 아래 버튼
struct SheetPanelContent<Content: View, Footer: View> {
  let content: Content
  let footer: Footer
}

struct SheetModifier<Inner: View, Foot: View>: ViewModifier {
  let isPresented: Binding<Bool>
  let contained: Bool
  let dismissible: Bool
  let label: String?
  let title: String?
  let description: String?
  let snapPoints: [TSheetSnapPoint]?
  let snapIndex: Binding<Int>?
  let showClose: Bool
  let onRequestClose: ((TSheetCloseReason) -> Void)?
  let onClosed: (() -> Void)?
  let panel: SheetPanelContent<Inner, Foot>
  @State private var fitHeight: CGFloat = 0
  @State private var ownSnap = 0
  @State private var nudge = false
  /// 부모 틀 안 시트가 그려져 있는가 — isPresented 를 움직임과 함께 따라간다
  @State private var visible = false
  @Environment(\.tenseigo) private var ts
  @Environment(\.horizontalSizeClass) private var sizeClass

  func body(content: Content) -> some View {
    if contained {
      content.overlay { containedSheet }.clipped()
    } else {
      let regular = sizeClass == .regular
      content.sheet(isPresented: systemBinding, onDismiss: onClosed) {
        SheetPanel(
          title: title, description: description, label: label, dismissible: dismissible,
          showClose: Self.showsClose(showClose, snapPoints: snapPoints, regular: regular, dismissible: dismissible), scrolls: true,
          content: panel.content, footer: panel.footer, request: request, fitHeight: $fitHeight,
          snap: !regular && sortedSnaps.count >= 2 ? SheetSnapCycle(index: snapIndex ?? $ownSnap, count: sortedSnaps.count) : nil,
          regular: regular
        )
        // 넓은 화면의 가운데 창은 멈출 높이를 무시한다 — 폭은 시스템 창 폭, 높이는 내용만큼(화면보다 길면 시스템이 자른다)
        .frame(idealHeight: fitHeight > 0 ? fitHeight : nil)
        .presentationSizing(.form.fitted(horizontal: false, vertical: true))
        .presentationDetents(detents, selection: detentSelection)
        .presentationDragIndicator(.hidden)
        .presentationCornerRadius(TenseigoRadius.xl)
        .presentationBackground(ts.colors.surfaceRaised)
        .interactiveDismissDisabled(!dismissible)
      }
    }
  }

  /// 끌어내림 · 시스템 시트의 바깥 누름은 시스템이 이미 닫는다 — 상태를 맞추고 까닭을 알린다
  private var systemBinding: Binding<Bool> {
    Binding(get: { isPresented.wrappedValue }, set: { shown in
      guard !shown, isPresented.wrappedValue else { return }
      isPresented.wrappedValue = false
      onRequestClose?(.drag)
    })
  }

  private func request(_ reason: TSheetCloseReason) {
    if let onRequestClose { onRequestClose(reason) } else { isPresented.wrappedValue = false }
  }

  private var sortedSnaps: [TSheetSnapPoint] { Self.sorted(snapPoints ?? []) }

  /// 멈출 높이 — 정해 두지 않았으면 내용 높이 하나(화면보다 길면 시스템이 가득으로 자른다)
  private var detents: Set<PresentationDetent> {
    if !sortedSnaps.isEmpty { return Set(sortedSnaps.map(\.detent)) }
    return [fitHeight > 0 ? .height(fitHeight) : .medium]
  }

  private var detentSelection: Binding<PresentationDetent> {
    let snaps = sortedSnaps
    guard !snaps.isEmpty else { return .constant(fitHeight > 0 ? .height(fitHeight) : .medium) }
    let index = snapIndex ?? $ownSnap
    return Binding(
      get: { snaps[Self.clamp(index.wrappedValue, count: snaps.count)].detent },
      set: { new in if let i = snaps.firstIndex(where: { $0.detent == new }) { index.wrappedValue = i } }
    )
  }

  // MARK: 부모 틀 안 시트(모달 아님)

  @ViewBuilder private var containedSheet: some View {
    ZStack(alignment: .bottom) {
      if visible {
        TenseigoScrim()
          .transition(.opacity)
          .onTapGesture { dismissible ? request(.outside) : bump() }
          .accessibilityHidden(true)
        SheetPanel(
          title: title, description: description, label: label, dismissible: dismissible,
          showClose: Self.showsClose(showClose, snapPoints: snapPoints), scrolls: false,
          content: panel.content, footer: panel.footer, request: request, fitHeight: $fitHeight
        )
        .background(ts.colors.surfaceRaised, in: UnevenRoundedRectangle(topLeadingRadius: TenseigoRadius.xl, topTrailingRadius: TenseigoRadius.xl))
        .frame(maxWidth: TenseigoComponent.Sheet.maxWidth)
        .padding(.top, TenseigoSpace.s12)
        .offset(y: nudge && !ts.reduceMotion ? -TenseigoSpace.s2 : 0)
        .opacity(nudge && ts.reduceMotion ? Self.nudgeOpacity : 1)
        .transition(ts.reduceMotion ? .opacity : .move(edge: .bottom))
      }
    }
    .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .bottom)
    .onChange(of: isPresented.wrappedValue, initial: true) { _, now in
      guard now != visible else { return }
      let animation = now ? (ts.reduceMotion ? TenseigoEase.standard(TenseigoDuration.base) : ts.springs.gentle) : TenseigoEase.exit(TenseigoDuration.base)
      withAnimation(animation) { visible = now } completion: {
        // 닫히는 움직임이 끝난 뒤에 알린다 — 그사이 다시 열렸으면 알리지 않는다
        if !now, !isPresented.wrappedValue { onClosed?() }
      }
    }
  }

  /// 닫지 않는 시트의 바깥 누름 — 8pt 위로 튀었다 돌아온다(동작 줄이기는 투명도 1 → 0.8 → 1)
  private func bump() {
    withAnimation(TenseigoEase.standard(TenseigoDuration.base / 2)) { nudge = true } completion: {
      withAnimation(TenseigoEase.standard(TenseigoDuration.base / 2)) { nudge = false }
    }
  }

  // MARK: 화면과 테스트가 같이 쓰는 규칙

  static var nudgeOpacity: Double { 0.8 } // tokens-only: 계약의 「투명도 1 → 0.8 → 1」(튐 투명도 토큰 없음)

  /// 멈출 높이를 낮은 것부터
  nonisolated static func sorted(_ points: [TSheetSnapPoint]) -> [TSheetSnapPoint] {
    var seen = Set<TSheetSnapPoint>()
    return points.filter { seen.insert($0).inserted }.sorted { $0.ratio < $1.ratio }
  }

  /// 멈출 높이가 둘 이상이면 닫기(×)를 기본으로 보인다 — 손잡이를 누르면 높이가 바뀌므로.
  /// 넓은 화면(가로 regular)의 가운데 창은 손잡이가 없으니 닫히는 시트면 닫기를 단다
  nonisolated static func showsClose(_ showClose: Bool, snapPoints: [TSheetSnapPoint]?, regular: Bool = false, dismissible: Bool = true) -> Bool {
    showClose || (snapPoints?.count ?? 0) >= 2 || (regular && dismissible)
  }

  nonisolated static func clamp(_ i: Int, count: Int) -> Int {
    max(0, min(count - 1, i))
  }
}

/// 손잡이로 높이를 바꾸는 시트 — 지금 높이 번호와 높이 수
struct SheetSnapCycle {
  let index: Binding<Int>
  let count: Int

  /// 손잡이를 누르면 다음 높이 — 마지막 다음은 처음(웹 cycleSnap)
  nonisolated static func next(_ index: Int, count: Int) -> Int {
    count > 1 ? (index + 1) % count : 0
  }

  /// 손잡이의 읽어 주는 이름 — 누르면 높아지면 「시트 펼치기」, 낮아지면 「시트 접기」(웹과 같다)
  nonisolated static func label(_ index: Int, count: Int, ui: TenseigoMessages.UI) -> String {
    next(index, count: count) > index ? ui.sheetExpand : ui.sheetCollapse
  }

  /// 위 · 아래로 쓸기 — 한 단계씩, 끝에서 멈춘다
  nonisolated static func step(_ index: Int, by delta: Int, count: Int) -> Int {
    max(0, min(count - 1, index + delta))
  }
}

/// 시트 면 — 손잡이 줄 24(누르면 닫힘 · 높이가 여럿이면 다음 높이, 누르는 영역 44) · 머리(제목 · 설명 · 닫기) · 내용 · 아래 버튼(위 선 + 안전 영역)
struct SheetPanel<Content: View, Footer: View>: View {
  let title: String?
  let description: String?
  let label: String?
  let dismissible: Bool
  let showClose: Bool
  /// 시스템 시트는 높이를 시트가 정하므로 늘 구르는 칸, 부모 틀 안 시트는 넘칠 때만 구른다
  let scrolls: Bool
  let content: Content
  let footer: Footer
  let request: (TSheetCloseReason) -> Void
  @Binding var fitHeight: CGFloat
  /// 멈출 높이가 둘 이상인 시스템 시트 — 손잡이가 닫기 대신 높이를 바꾼다
  var snap: SheetSnapCycle?
  /// 넓은 화면(가로 regular)의 가운데 창 — 손잡이 자리를 비운다(닫기는 머리의 ×)
  var regular = false
  @State private var headerHeight: CGFloat = 0
  @State private var bodyHeight: CGFloat = 0
  @State private var footerHeight: CGFloat = 0
  /// 안쪽 입력칸에 글을 치는 중 — 그동안은 높이를 붙잡는다
  @State private var editing = false
  @Environment(\.tenseigo) private var ts

  var body: some View {
    let ui = ts.messages.ui
    VStack(spacing: 0) {
      VStack(spacing: 0) {
        handle(ui)
        if title != nil || description != nil || showClose {
          HStack(alignment: .top, spacing: TenseigoSpace.s3) {
            VStack(alignment: .leading, spacing: TenseigoSpace.s1) {
              if let title {
                Text(title).tenseigoText(ts.type.headline).foregroundStyle(ts.colors.text).accessibilityAddTraits(.isHeader)
              }
              if let description {
                Text(description).tenseigoText(ts.type.label, weight: .regular).foregroundStyle(ts.colors.textMuted)
              }
            }
            .padding(.top, TenseigoSpace.s2)
            .frame(maxWidth: .infinity, alignment: .leading)
            if showClose { TIconButton(ui.close, icon: .x) { request(.close) } }
          }
          .padding(.horizontal, TenseigoSpace.s5)
          .padding(.top, TenseigoSpace.s1)
          .padding(.bottom, TenseigoSpace.s1)
        }
      }
      .onGeometryChange(for: CGFloat.self) { $0.size.height } action: { headerHeight = $0; update() }
      bodyArea
      if Footer.self != EmptyView.self {
        footer
          .padding(.horizontal, TenseigoSpace.s5)
          .padding(.top, TenseigoSpace.s3)
          .padding(.bottom, TenseigoSpace.s4)
          .overlay(alignment: .top) { Rectangle().fill(ts.colors.border).frame(height: 1) }
          .onGeometryChange(for: CGFloat.self) { $0.size.height } action: { footerHeight = $0; update() }
      }
    }
    .frame(maxWidth: TenseigoComponent.Sheet.maxWidth)
    .accessibilityElement(children: .contain)
    .accessibilityLabel(Self.name(title: title, label: label))
    .accessibilityAction(.escape) { request(.escape) }
    // Esc — .onKeyPress 는 포커스가 있어야 받으므로, 보이지 않는 취소 단추에 키를 단다
    .background { EscapeKey { request(.escape) } }
    .onReceive(NotificationCenter.default.publisher(for: UITextField.textDidBeginEditingNotification)) { _ in editing = true }
    .onReceive(NotificationCenter.default.publisher(for: UITextView.textDidBeginEditingNotification)) { _ in editing = true }
    .onReceive(NotificationCenter.default.publisher(for: UITextField.textDidEndEditingNotification)) { _ in editing = false; update() }
    .onReceive(NotificationCenter.default.publisher(for: UITextView.textDidEndEditingNotification)) { _ in editing = false; update() }
  }

  /// 읽어 주는 이름 — 제목, 없으면 label. 둘 다 없으면 이름 없는 묶음이 되므로 개발 빌드에서 멈춘다
  nonisolated static func name(title: String?, label: String?) -> String {
    assert(title != nil || label != nil, "TenseigoUI: 제목 없는 시트 · 팝오버에는 label 을 줍니다(읽기 프로그램이 읽을 이름)")
    return title ?? label ?? ""
  }

  private var padded: some View {
    content
      .frame(maxWidth: .infinity, alignment: .leading)
      .padding(.horizontal, TenseigoSpace.s5)
      .padding(.top, TenseigoSpace.s3)
      .padding(.bottom, TenseigoSpace.s5)
  }

  @ViewBuilder private var bodyArea: some View {
    if scrolls {
      ScrollView {
        padded.onGeometryChange(for: CGFloat.self) { $0.size.height } action: { bodyHeight = $0; update() }
      }
      .scrollBounceBehavior(.basedOnSize)
    } else {
      ViewThatFits(in: .vertical) {
        padded
        ScrollView { padded }
      }
    }
  }

  @ViewBuilder private func handle(_ ui: TenseigoMessages.UI) -> some View {
    if regular {
      Color.clear.frame(height: TenseigoSpace.s6).accessibilityHidden(true)
    } else if let snap {
      let i = SheetModifier<EmptyView, EmptyView>.clamp(snap.index.wrappedValue, count: snap.count)
      Button { snap.index.wrappedValue = SheetSnapCycle.next(i, count: snap.count) } label: { grip }
        .buttonStyle(.plain)
        .tenseigoHitArea()
        .tenseigoFocusRing(cornerRadius: TenseigoRadius.sm)
        .accessibilityLabel(SheetSnapCycle.label(i, count: snap.count, ui: ui))
        .accessibilityAdjustableAction { direction in
          switch direction {
          case .increment: snap.index.wrappedValue = SheetSnapCycle.step(i, by: 1, count: snap.count)
          case .decrement: snap.index.wrappedValue = SheetSnapCycle.step(i, by: -1, count: snap.count)
          @unknown default: break
          }
        }
    } else if dismissible {
      Button { request(.handle) } label: { grip }
        .buttonStyle(.plain)
        .tenseigoHitArea()
        .tenseigoFocusRing(cornerRadius: TenseigoRadius.sm)
        .accessibilityLabel(ui.closeSheet)
    } else {
      // 손잡이 자리 높이는 같게 — 닫지 않는 시트도 머리 위치가 같다
      Color.clear.frame(height: TenseigoSpace.s6).accessibilityHidden(true)
    }
  }

  private var grip: some View {
    Capsule().fill(ts.colors.borderStrong)
      .frame(width: TenseigoSpace.s10, height: TenseigoSpace.s1)
      .frame(maxWidth: .infinity, minHeight: TenseigoSpace.s6)
      .contentShape(Rectangle())
  }

  /// 시스템 시트의 높이 — 머리 + 내용 + 아래 버튼
  private func update() {
    fitHeight = Self.nextFit(current: fitHeight, measured: Self.fit(header: headerHeight, body: bodyHeight, footer: footerHeight), editing: editing)
  }

  nonisolated static func fit(header: CGFloat, body: CGFloat, footer: CGFloat) -> CGFloat {
    (header + body + footer).rounded(.up)
  }

  /// 글을 치는 동안은 잰 높이가 바뀌어도 지금 높이를 지킨다(아직 재지 않았으면 잰 값)
  nonisolated static func nextFit(current: CGFloat, measured: CGFloat, editing: Bool) -> CGFloat {
    editing && current > 0 ? current : measured
  }
}
