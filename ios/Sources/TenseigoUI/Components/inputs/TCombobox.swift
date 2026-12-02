import SwiftUI

/// 찾아 고르기 — 글자를 치면 아래 목록이 좁혀진다(라벨 · 앞 표시 · 찾기 낱말에서, 전각 · 반각 · 대소문자 무시).
/// 입력기(IME) 조합 중에는 좁히지 않고 조합이 끝난 글자로 좁힌다. 고르면 칸에 그 이름이 들어가고 가볍게 진동한다.
/// `freeText` 면 목록에 없는 글자도 값이 된다(검색창 · 이메일 도메인 추천) — 목록은 추천일 뿐이고 Return 은 친 글자를 `onSubmit` 으로 낸다.
/// `removable` 보기는 줄 끝 × 로 `onRemoveOption` 을 부른다(목록에서 빼는 일은 앱). 좁은 화면에서 `presentation` 이면 찾기 칸이 붙은 아래 시트로 연다.
/// 칸 아래 자리가 키보드에 가려 모자라면 목록을 칸 위로 연다. 하드웨어 키보드: ↑↓ 로 칸을 옮기고 Return 으로 고른다
public struct TCombobox: View {
  private let label: String
  private let hideLabel: Bool
  private let freeText: Bool
  private let leadingIcon: TIcon?
  private let options: [TSelectOption]
  private let value: Binding<String>
  private let presentation: TSelectPresentation
  private let placeholder: String?
  private let emptyText: String?
  private let help: String?
  private let status: TFieldStatus
  private let reserveHelp: Bool
  private let onSubmit: ((String) -> Void)?
  private let onRemoveOption: ((String) -> Void)?
  private let submitLabel: SubmitLabel?
  private let onNext: (() -> Void)?
  /// 칸에 보이는 글자
  @State private var text = ""
  /// 좁히기에 쓰는 글자 — 조합이 끝난 것만
  @State private var query = ""
  @State private var open = false
  @State private var sheetOpen = false
  @State private var tick = 0
  @State private var probe = EditProbe()
  /// 연 때의 갈래(시트인가) — 열린 동안 지킨다
  @State private var frozenSheet: Bool?
  /// 화살표로 고른 칸(하드웨어 키보드)
  @State private var active: String?
  @State private var fieldFrame: CGRect = .zero
  @State private var keyboardTop: CGFloat?
  @State private var listHeight: CGFloat = 0
  @FocusState private var focused: Bool
  @Environment(\.tenseigo) private var ts
  @Environment(\.isEnabled) private var isEnabled
  @Environment(\.horizontalSizeClass) private var sizeClass

  /// `leadingIcon` 은 앞 아이콘(기본 돋보기, nil 이면 없음). `onSubmit` 은 freeText 에서 Return 을 누르거나 추천을 골랐을 때 그 글자로.
  /// `onNext` 는 Return 으로 고른(낸) 뒤 다음 칸으로 초점을 넘길 때 — 주면 반환 키가 「다음」(`submitLabel` 을 주지 않았을 때)
  public init(
    _ label: String,
    hideLabel: Bool = false,
    freeText: Bool = false,
    leadingIcon: TIcon? = .search,
    options: [TSelectOption],
    value: Binding<String>,
    presentation: TSelectPresentation = .popover,
    placeholder: String? = nil,
    emptyText: String? = nil,
    help: String? = nil,
    status: TFieldStatus = .default,
    reserveHelp: Bool = true,
    onSubmit: ((String) -> Void)? = nil,
    onRemoveOption: ((String) -> Void)? = nil,
    submitLabel: SubmitLabel? = nil,
    onNext: (() -> Void)? = nil
  ) {
    self.label = label
    self.hideLabel = hideLabel
    self.freeText = freeText
    self.leadingIcon = leadingIcon
    self.options = options
    self.value = value
    self.presentation = presentation
    self.placeholder = placeholder
    self.emptyText = emptyText
    self.help = help
    self.status = status
    self.reserveHelp = reserveHelp
    self.onSubmit = onSubmit
    self.onRemoveOption = onRemoveOption
    self.submitLabel = submitLabel
    self.onNext = onNext
  }

  public var body: some View {
    let sheet = presentation.usesSheet(compact: sizeClass == .compact, frozen: frozenSheet)
    let shown = SelectOptions.filter(options, query: query)
    let up = KeyboardSpace.opensUp(fieldTop: fieldFrame.minY, fieldBottom: fieldFrame.maxY, keyboardTop: keyboardTop, listHeight: listHeight + TenseigoSpace.s1)
    TFieldFrame(label, hideLabel: hideLabel, status: status, help: help, reserveHelp: reserveHelp, disabled: !isEnabled, announces: focused || open || sheetOpen) {
      Group {
        if sheet {
          sheetField
        } else {
          inputField
            .overlay(alignment: up ? .top : .bottom) {
              // 칸 가장자리의 높이 0 띠에 목록을 매달아 레이아웃 밖으로 — 다음 칸을 밀지 않는다. 아래 자리가 키보드에 가려 모자라면 위로
              // hako-debt: 칸 위치는 창 좌표 · 키보드는 화면 좌표라 아이패드 창 모드(Stage Manager)에서는 어긋날 수 있다 — 보고되면 창의 coordinateSpace 로 키보드를 바꿔 잰다
              Color.clear.frame(maxWidth: .infinity).frame(height: 0)
                .overlay(alignment: up ? .bottom : .top) {
                  if Self.showsList(open: open, freeText: freeText, matches: shown.count) {
                    dropdown(shown).tenseigoKeepsKeyboard()
                      .fixedSize(horizontal: false, vertical: true)
                      .onGeometryChange(for: CGFloat.self) { $0.size.height } action: { listHeight = $0 }
                      .offset(y: up ? -TenseigoSpace.s1 : TenseigoSpace.s1)
                      .transition(ts.reduceMotion ? .opacity : .opacity.combined(with: .offset(y: up ? TenseigoSpace.s1 : -TenseigoSpace.s1)))
                  }
                }
                .animation(openMotion, value: open)
            }
            // 초점이 있거나 열려 있을 때만 잰다 — 쓰지 않는 칸까지 스크롤마다 상태를 바꾸지 않게. 초점을 받을 때 재 두어야 여는 첫 그림부터 위 · 아래가 맞다
            .onGeometryChange(for: CGRect.self) { focused || open ? $0.frame(in: .global) : .zero } action: { fieldFrame = $0 }
            .onKeyboardTop { keyboardTop = $0 }
        }
      }
      .tenseigoHaptic(.selection, trigger: tick)
    }
    // 연 때의 갈래를 열린 동안 지킨다
    .onChange(of: open || sheetOpen) { _, now in frozenSheet = now ? sheet : nil }
    // 아래로 떨어지는 목록이 다음 칸들 위에 그려지게
    .zIndex(open ? 1 : 0)
    .onAppear { syncText() }
    // 앱이 값을 바꾸면 칸 글자를 맞춘다 — freeText 는 칸에 초점이 있어도(앱이 비우면 글자가 남지 않게), 고르기는 초점이 없을 때만
    .onChange(of: value.wrappedValue) { _, now in if Self.syncsText(freeText: freeText, focused: focused, value: now, text: text) { syncText() } }
    // 보기가 늦게 오면(서버) 이미 고른 값의 이름을 다시 찾는다
    .onChange(of: options) { _, _ in if !focused { syncText() } }
  }

  // MARK: 칸에 붙는 목록

  /// 열고 닫는 움직임 — 목록과 꺾쇠에만 건다. 칸 전체에 걸면 같은 순간 바뀐 도움말 · 라벨(앱이 넘긴 값)까지 따라 움직이고 바깥 이웃은 바로 옮겨 들썩인다
  private var openMotion: Animation {
    open ? TenseigoEase.enter(TenseigoDuration.fast) : TenseigoEase.exit(TenseigoDuration.fast)
  }

  private var inputField: some View {
    HStack(spacing: TenseigoSpace.s2) {
      if let leadingIcon { leadingIcon.size(.md).foregroundStyle(ts.colors.textMuted) }
      // 안내 글자가 없어도 빈 prompt 를 준다 — prompt 가 nil 이면 시스템이 라벨을 칸 안에 그린다
      TextField(label, text: $text, prompt: Text(placeholder ?? "").foregroundStyle(ts.colors.textSubtle))
        // prompt 를 주면 제목 인자는 읽기 이름이 되지 않는다 — 이름을 따로 단다(안내 글자가 없으면 이름 없는 칸이 된다)
        .accessibilityLabel(label)
        .tenseigoText(ts.type.body)
        .focused($focused)
        .textInputAutocapitalization(.never)
        .autocorrectionDisabled()
        .submitLabel(submitLabel ?? (onNext != nil ? .next : freeText ? .search : .done))
        .onSubmit(submit)
        .onChange(of: text) { _, now in typed(now) }
        .onChange(of: focused) { _, now in
          if now { open = true } else { close(revert: true) }
        }
        .onReceive(NotificationCenter.default.publisher(for: UITextField.textDidBeginEditingNotification)) { note in
          guard let f = note.object as? (UIView & UITextInput) else { return }
          DispatchQueue.main.async { if focused { probe.field = f } }
        }
        .onReceive(NotificationCenter.default.publisher(for: UITextField.textDidChangeNotification)) { note in
          // 조합이 끝나는 순간 그 글자로 좁힌다
          guard let f = probe.field, (note.object as AnyObject) === f, f.markedTextRange == nil else { return }
          DispatchQueue.main.async { query = text }
        }
        .onKeyPress(.escape) {
          guard open else { return .ignored }
          close(revert: true)
          return .handled
        }
        // hako-debt: 칸이 ↑↓ 로 커서도 옮기는지 기기 미확인 — 옮기면 keyCommands 로
        .onKeyPress(keys: [.upArrow, .downArrow]) { press in
          guard open else {
            open = true
            return .handled
          }
          let shown = SelectOptions.filter(options, query: query)
          let at = active.flatMap { a in shown.firstIndex { $0.value == a } }
          guard let next = ListKeys.step(active: at, down: press.key == .downArrow, enabled: shown.map { !$0.disabled }) else { return .ignored }
          active = shown[next].value
          return .handled
        }
        // 고른 이름 · 친 글자에 열림 상태를 붙여 읽는다(웹 aria-expanded)
        .accessibilityValue(text.isEmpty ? TAccordion.stateText(open: open, ts.messages.ui) : "\(text), \(TAccordion.stateText(open: open, ts.messages.ui))")
      TIconButton(label, icon: .chevronDown, size: .sm) {
        open.toggle()
        if open { focused = true }
      }
      .rotationEffect(.degrees(open ? 180 : 0)) // tokens-only: 계약의 「꺾쇠 180° 돎」(각도 토큰 없음)
      .animation(openMotion, value: open)
      .accessibilityHidden(true)
    }
    .padding(.leading, TenseigoComponent.TextField.paddingX(ts.density))
    .padding(.trailing, TenseigoSpace.s1)
    .frame(maxWidth: .infinity, alignment: .leading)
    .modifier(FieldBox(status: status, focused: focused))
    // 꺾쇠로 목록을 여닫아도 키보드가 그대로
    .tenseigoKeepsKeyboard()
  }

  /// 칸 아래 떠 있는 목록 — surfaceRaised · elevation.3 · radius.md, 칸 폭 그대로
  private func dropdown(_ shown: [TSelectOption]) -> some View {
    let e = ts.elevation[2]
    return Group {
      if shown.isEmpty {
        Text(emptyText ?? ts.messages.ui.noMatch).tenseigoText(ts.type.label, weight: .regular).foregroundStyle(ts.colors.textMuted)
          .padding(.horizontal, TenseigoSpace.s3)
          .frame(maxWidth: .infinity, minHeight: TenseigoSize.touch, alignment: .leading)
      } else {
        ScrollView {
          SelectOptionList(options: shown, selected: [value.wrappedValue], marked: !freeText, onRemove: removeAction, active: active, choose: pick)
            .padding(.horizontal, TenseigoSpace.s3)
        }
        .scrollBounceBehavior(.basedOnSize)
        // 목록을 굴려도 키보드가 그대로 — 바깥 화면의 끌어내려 내리기가 여기까지 오지 않게
        .scrollDismissesKeyboard(.never)
        .frame(maxHeight: TenseigoSize.touch * 5)
        .padding(.horizontal, -TenseigoSpace.s3)
      }
    }
    .padding(TenseigoSpace.s2)
    .background(ts.colors.surfaceRaised, in: RoundedRectangle(cornerRadius: TenseigoRadius.md))
    .overlay { RoundedRectangle(cornerRadius: TenseigoRadius.md).strokeBorder(ts.colors.border, lineWidth: 1) }
    .shadow(color: .black.opacity(e.opacity), radius: e.blur / 2, y: e.y)
  }

  // MARK: 시트

  private var sheetField: some View {
    Button { sheetOpen = true } label: {
      HStack(spacing: TenseigoSpace.s2) {
        if let leadingIcon { leadingIcon.size(.md).foregroundStyle(ts.colors.textMuted) }
        Text(value.wrappedValue.isEmpty ? (placeholder ?? "") : shownLabel).tenseigoText(ts.type.body)
          .foregroundStyle(value.wrappedValue.isEmpty ? ts.colors.textSubtle : ts.colors.text)
          .lineLimit(1)
        Spacer(minLength: 0)
      }
      .padding(.horizontal, TenseigoComponent.TextField.paddingX(ts.density))
      .frame(maxWidth: .infinity, alignment: .leading)
      .modifier(FieldBox(status: status, focused: sheetOpen))
      .contentShape(Rectangle())
    }
    .buttonStyle(.plain)
    .accessibilityLabel(label)
    .accessibilityValue(shownLabel.isEmpty ? TAccordion.stateText(open: sheetOpen, ts.messages.ui) : "\(shownLabel), \(TAccordion.stateText(open: sheetOpen, ts.messages.ui))")
    .tSheet(isPresented: $sheetOpen, title: label, showClose: true) {
      // freeText 면 시트의 찾기 칸이 곧 값 — 친 글자가 바로 값이 되고, Return 은 그 글자로 onSubmit 뒤 닫는다
      SelectPanel(
        options: options, selected: [value.wrappedValue], searchable: true, emptyText: emptyText, marked: !freeText, onRemove: removeAction,
        query: freeText ? value : nil,
        onSubmit: freeText ? { v in
          onSubmit?(v)
          sheetOpen = false
        } : nil
      ) { v in
        pick(v)
        sheetOpen = false
      }
    }
  }

  // MARK: 고르기

  private var shownLabel: String {
    Self.label(for: value.wrappedValue, in: options, freeText: freeText)
  }

  private var removeAction: ((TSelectOption) -> Void)? {
    guard let onRemoveOption else { return nil }
    return { o in
      onRemoveOption(o.value)
      AccessibilityNotification.Announcement(TenseigoMessages.fill(ts.messages.ui.itemRemovedOf, ["label": o.label])).post()
    }
  }

  private func typed(_ now: String) {
    open = focused
    active = nil
    // 조합 중에는 좁히지 않는다 — 조합이 끝나면 textDidChange 가 좁힌다
    if !probe.isComposing { query = now }
    if freeText, value.wrappedValue != now { value.wrappedValue = now }
  }

  private func pick(_ v: String) {
    if v != value.wrappedValue { tick += 1 }
    value.wrappedValue = v
    if freeText { onSubmit?(v) }
    syncText()
    query = ""
    open = false
    focused = false
  }

  private func submit() {
    guard !probe.isComposing else { return }
    defer { onNext?() }
    // 화살표로 고른 칸이 있으면 그것을
    if open, let a = active, SelectOptions.filter(options, query: query).contains(where: { $0.value == a && !$0.disabled }) {
      pick(a)
      return
    }
    if freeText {
      onSubmit?(text)
      open = false
      return
    }
    // 찾기 칸에서 Return — 친 글자가 있으면 좁혀진 첫 칸을 고르고, 비었으면 값을 바꾸지 않고 닫는다(「완료」만 눌러도 첫 칸이 골라지지 않게)
    if let v = Self.submitPick(query: query, options: options) {
      pick(v)
    } else {
      close(revert: true)
      focused = false
    }
  }

  /// 닫기 — 고른 값이 있는 칸은 그 이름으로 되돌린다(freeText 는 친 글자가 남는다)
  private func close(revert: Bool) {
    open = false
    active = nil
    if revert && !freeText { syncText() }
    query = ""
  }

  private func syncText() {
    text = shownLabel
  }

  // MARK: - 화면과 테스트가 같이 쓰는 규칙

  /// 칸에 보일 이름 — 고른 값의 라벨, freeText 면 값(친 글자) 그대로
  nonisolated static func label(for value: String, in options: [TSelectOption], freeText: Bool) -> String {
    if freeText { return value }
    return options.first { $0.value == value }?.label ?? ""
  }

  /// 찾기 칸에서 Return 으로 고를 값 — 앞뒤 빈칸을 뺀 검색어가 비면 nil(고르지 않음), 아니면 좁혀진 첫 고를 수 있는 칸
  nonisolated static func submitPick(query: String, options: [TSelectOption]) -> String? {
    let q = query.trimmingCharacters(in: .whitespacesAndNewlines)
    guard !q.isEmpty else { return nil }
    return SelectOptions.filter(options, query: q).first { !$0.disabled }?.value
  }

  /// 바뀐 값을 칸 글자에 옮길지 — freeText 는 값이 칸 글자와 다르면(앱이 바꿈), 고르기는 초점이 없을 때
  nonisolated static func syncsText(freeText: Bool, focused: Bool, value: String, text: String) -> Bool {
    freeText ? value != text : !focused
  }

  /// 목록을 보일지 — freeText 는 맞는 추천이 없으면 닫아 둔다
  nonisolated static func showsList(open: Bool, freeText: Bool, matches: Int) -> Bool {
    open && (!freeText || matches > 0)
  }
}
