import SwiftUI
#if os(iOS)
import UIKit
#endif

/// 편집이 시작되거나 끝난 까닭 — 끝난 방법이지 성공 여부가 아니다(웹 `InlineEditReason`)
public enum TInlineEditReason: Sendable, Equatable {
  /// 읽기 글자를 누름
  case start
  /// Return · 키보드 위 「완료」 — 값이 그대로여도
  case save
  /// Esc(하드웨어 키보드) · 키보드 위 「취소」
  case cancel
  /// 칸 밖으로 나감 — 바뀌었으면 저장
  case blur
}

/// 제자리 편집 — 평소에는 글자로 보이고, 누르면 같은 자리 같은 크기의 입력칸이 된다.
/// 완료(Return · 키보드 위 「완료」) · 칸 밖으로 나가면 저장, Esc(하드웨어 키보드) · 키보드 위 「취소」는 취소. 저장이 끝날 때까지 「저장 중」, 실패하면 원래 값으로 돌아가고 오류 문구와 오류 진동.
/// `maxLength` 는 입력기 조합이 끝난 뒤에 자른다 — 조합 중에 자르면 가나 · 한글 조합이 깨진다.
/// `isEditing` 을 주면 앱이 편집을 열고 닫는다(목록 줄의 「이름 수정」 메뉴 등) — 주지 않으면 예전과 같다.
public struct TInlineEdit: View {
  /// 읽기 → 편집 → (저장 중) → 읽기. 저장 중에는 글자 · 취소 · 다시 시작을 받지 않는다(웹 `inlineEditReducer`)
  struct Machine: Equatable {
    enum Mode: Equatable {
      case read, edit, pending
    }

    enum Action: Equatable {
      case start(String), type(String), cancel, save, resolve, reject
      /// 앱이 편집을 쥐고 있을 때(isEditing)의 실패 — 고친 글자를 둔 채 편집으로 돌아간다
      case rejectKeepingEdit
    }

    /// 앱이 쓴 isEditing 을 따라 할 일
    enum Follow: Equatable {
      case start, close
    }

    /// 저장이 끝난 뒤 — 기계에 줄 일, 부품이 isEditing 에 false 를 쓸지, 알릴지
    struct Ending: Equatable {
      var action: Action
      var writesFalse: Bool
      var notifies: Bool
    }

    var mode: Mode = .read
    var draft = ""
    /// 마지막 저장이 실패했는가 — 다시 편집을 시작하면 지운다
    var failed = false

    func reduce(_ a: Action) -> Machine {
      var s = self
      switch a {
      case .start(let v): if mode == .read { s = Machine(mode: .edit, draft: v, failed: false) }
      case .type(let v): if mode == .edit { s.draft = v }
      case .cancel: if mode == .edit { s.mode = .read; s.failed = false }
      case .save: if mode == .edit { s.mode = .pending; s.failed = false }
      case .resolve: if mode == .pending { s.mode = .read; s.failed = false }
      case .reject: if mode == .pending { s.mode = .read; s.failed = true }
      case .rejectKeepingEdit: if mode == .pending { s.mode = .edit; s.failed = true }
      }
      return s
    }

    /// app 은 지금의 isEditing(nil = 제어하지 않음). 앱이 열면 읽기에서만 시작하고, 닫으면 저장 없이 닫는다 — 저장 중이면 끝날 때까지 기다린다(웹 useLayoutEffect)
    static func follow(app: Bool?, enabled: Bool, mode: Mode) -> Follow? {
      guard let app else { return nil }
      if app && enabled && mode == .read { return .start }
      if !app && mode == .edit { return .close }
      return nil
    }

    /// app 은 저장이 끝난 때의 isEditing — 저장 중에 앱이 닫았으면(false) 알리지 않는다.
    /// 앱이 쥔 편집(true)이 실패하면 닫지도 알리지도 않는다 — 알리면 앱이 줄을 거둬 실패 문구가 사라진다
    static func ending(saved: Bool, app: Bool?) -> Ending {
      if saved { return Ending(action: .resolve, writesFalse: app == true, notifies: app != false) }
      if app == true { return Ending(action: .rejectKeepingEdit, writesFalse: false, notifies: false) }
      return Ending(action: .reject, writesFalse: false, notifies: app == nil)
    }
  }

  @Binding private var text: String
  private let label: String
  private let showLabel: Bool
  private let placeholder: String?
  private let errorText: String?
  private let help: String?
  private let reserveHelp: Bool
  private let status: TFieldStatus
  private let maxLength: Int?
  private let onSave: ((String) async throws -> Void)?
  private let isEditing: Binding<Bool>?
  private let onEditingChange: ((Bool, TInlineEditReason) -> Void)?
  @State private var machine = Machine()
  /// 앱이 연 편집 — 칸이 편집을 시작하면 글자 전체를 고른다(사용자가 눌러 연 편집은 예전대로 커서만)
  @State private var selectsAll = false
  /// 앱이 막 연 편집 — 메뉴 · 시트가 다 닫힐 때까지(deliberate) 포커스를 잃어도 blur 저장으로 닫지 않고 칸으로 되돌린다
  @State private var opening = false
  @State private var fails = 0
  @State private var probe = EditProbe()
  @FocusState private var focused: Bool
  @Environment(\.tenseigo) private var ts
  @Environment(\.isEnabled) private var isEnabled

  /// `onSave` 는 바뀐 값을 저장한다 — 끝날 때까지 「저장 중」, 오류를 던지면 원래 값으로 돌아가고 `errorText`(기본 사전 문구)를 보인다.
  /// `showLabel` 은 라벨을 눈에도 보일지(기본은 숨김 — 제목처럼 글자 자체가 내용일 때)
  /// `isEditing` 은 편집 중인가(제어) — true 로 쓰면 칸에 포커스를 주고 글자 전체를 고르고, false 로 쓰면 저장 없이 닫고 알리지 않는다(저장 중이면 끝날 때까지 기다린다).
  /// 부품도 쓴다 — 읽기 글자를 누르면 true, 끝남을 알릴 때 false. 제어 중 저장이 실패하면 쓰지 않고 편집을 연 채 오류 문구를 보인다.
  /// 칸 밖 단추로 저장 없이 닫으려면 그 단추에 `.tenseigoKeepsKeyboard()` — 아니면 단추를 누를 때 먼저 blur 저장이 된다.
  /// `onEditingChange` 는 편집이 시작되거나 끝났을 때 — 끝남은 저장이 끝난 뒤에 오고, 같은 값 저장 · 취소에도 온다. 비제어 실패는 같은 reason 으로 알린다
  public init(_ label: String, text: Binding<String>, showLabel: Bool = false, placeholder: String? = nil, errorText: String? = nil, help: String? = nil, reserveHelp: Bool = false, status: TFieldStatus = .default, maxLength: Int? = nil, isEditing: Binding<Bool>? = nil, onSave: ((String) async throws -> Void)? = nil, onEditingChange: ((Bool, TInlineEditReason) -> Void)? = nil) {
    _text = text
    self.label = label
    self.showLabel = showLabel
    self.placeholder = placeholder
    self.errorText = errorText
    self.help = help
    self.reserveHelp = reserveHelp
    self.status = status
    self.maxLength = maxLength
    self.onSave = onSave
    self.isEditing = isEditing
    self.onEditingChange = onEditingChange
  }

  public var body: some View {
    let t = ts.messages.ui
    let editing = machine.mode != .read
    // 비제어의 실패는 읽기에만 있다 — 제어 중 실패는 편집 칸에 남는다
    let failed = machine.failed && machine.mode != .pending
    let fieldStatus: TFieldStatus = failed ? .error : status
    TFieldFrame(label, hideLabel: !showLabel, status: fieldStatus, result: nil, help: failed ? (errorText ?? t.inlineEditFailed) : help, aside: nil, reserveHelp: reserveHelp, disabled: !isEnabled, describesItself: editing, content:
      Group {
        if editing { editor(fieldStatus) } else { reader(failed: failed) }
      }
    )
    .tenseigoHaptic(.error, trigger: fails)
    .onChange(of: Machine.follow(app: isEditing?.wrappedValue, enabled: isEnabled, mode: machine.mode), initial: true) { _, next in follow(next) }
  }

  private func reader(failed: Bool) -> some View {
    let t = ts.messages.ui
    return Button(action: start) {
      HStack(spacing: TenseigoSpace.s2) {
        Text(text.isEmpty ? (placeholder ?? t.inlineEditEmpty) : text)
          .tenseigoText(ts.type.body)
          .foregroundStyle(text.isEmpty || !isEnabled ? ts.colors.textSubtle : ts.colors.text)
          .lineLimit(1)
          .frame(maxWidth: .infinity, alignment: .leading)
        // 마우스를 올릴 수 없는 화면이라 연필을 옅게 늘 보인다
        TIcon(.pencil, size: .sm).foregroundStyle(ts.colors.textSubtle).opacity(isEnabled ? 1 : 0)
      }
      .padding(.horizontal, TenseigoComponent.TextField.paddingX(ts.density))
      .frame(minHeight: TenseigoComponent.TextField.height(ts.density))
      .overlay { if failed { RoundedRectangle(cornerRadius: TenseigoRadius.md).strokeBorder(ts.colors.danger, lineWidth: 1) } }
      .contentShape(Rectangle())
    }
    .buttonStyle(TPressStyle(shape: RoundedRectangle(cornerRadius: TenseigoRadius.md)))
    .tenseigoFocusRing(cornerRadius: TenseigoRadius.md)
    .accessibilityLabel(TenseigoMessages.fill(t.inlineEditEdit, ["label": label]))
    .accessibilityValue(text.isEmpty ? (placeholder ?? t.inlineEditEmpty) : text)
  }

  private func editor(_ fieldStatus: TFieldStatus) -> some View {
    let t = ts.messages.ui
    let pending = machine.mode == .pending
    return HStack(spacing: TenseigoSpace.s2) {
      TextField(label, text: Binding(get: { machine.draft }, set: { v in
        machine = machine.reduce(.type(probe.isComposing ? v : TextEdits.limited(v, max: maxLength)))
      }), prompt: Text(placeholder ?? t.inlineEditEmpty).foregroundStyle(ts.colors.textSubtle))
        .accessibilityLabel(label)
        .tenseigoText(ts.type.body)
        .focused($focused)
        .submitLabel(.done)
        // 입력기 변환 중 Return 은 저장이 아니다
        .onSubmit { if !probe.isComposing { save(.save) } }
        .watchesComposition(probe, focused: { focused }, ended: { machine = machine.reduce(.type(TextEdits.limited(machine.draft, max: maxLength))) })
        // 화면 키보드에는 Esc 가 없어 키보드 위에 「취소 · 완료」를 둔다
        .modifier(KeyboardBar(shown: focused && machine.mode == .edit, onCancel: { cancel(.cancel) }, onDone: { save(.save) }))
        .disabled(pending)
        .onKeyPress(.escape) {
          // 저장 중은 받지 않는다(웹과 같다). 받으면 .handled 라 감싼 시트가 함께 닫히지 않는다
          guard machine.mode == .edit else { return .ignored }
          cancel(.cancel)
          return .handled
        }
      // 연필 자리와 같은 자리 — 저장 중에는 돌기 표시
      ZStack {
        if pending { TSpinner(size: .sm, label: t.inlineEditSaving) }
      }
      .frame(width: TenseigoIcon.sizeSm, height: TenseigoIcon.sizeSm)
    }
    .padding(.horizontal, TenseigoComponent.TextField.paddingX(ts.density))
    .modifier(FieldBox(status: fieldStatus, focused: focused))
    .tenseigoKeepsKeyboard()
    .onAppear { focused = true }
    .onChange(of: focused) { _, now in
      guard !now else { return }
      if opening {
        selectsAll = true
        focused = true
      } else {
        save(.blur)
      }
    }
    #if os(iOS)
    .onReceive(NotificationCenter.default.publisher(for: UITextField.textDidBeginEditingNotification)) { note in
      guard selectsAll, let f = note.object as? UITextField else { return }
      // UIKit 이 편집을 시작하며 커서를 놓은 다음 차례에 고른다 — 그사이 포커스가 이 칸에 왔는지도 그때 본다
      DispatchQueue.main.async {
        guard selectsAll, focused, f.isFirstResponder else { return }
        selectsAll = false
        f.selectedTextRange = f.textRange(from: f.beginningOfDocument, to: f.endOfDocument)
      }
    }
    #endif
  }

  private func start() {
    guard machine.mode == .read else { return }
    selectsAll = false
    machine = machine.reduce(.start(text))
    isEditing?.wrappedValue = true
    onEditingChange?(true, .start)
  }

  /// 앱이 쓴 isEditing 을 따라간다 — 앱이 한 일이라 알리지 않는다
  private func follow(_ next: Machine.Follow?) {
    switch next {
    case .start?:
      selectsAll = true
      opening = true
      machine = machine.reduce(.start(text))
      // 단추로 열었으면 다음 차례에 바로 칸으로
      DispatchQueue.main.async { if machine.mode == .edit { focused = true } }
      // 메뉴 시트는 고른 뒤에 닫히기 시작한다(TActionSheet) — 시스템 시트가 다 내려간 뒤 포커스를 못 받았으면 다시 주고 전체 선택
      // hako-debt: 닫힘 길이를 시간 토큰으로 어림한다. 시트 닫힘이 deliberate 보다 길어지면 onClosed 신호를 받아 끝내는 쪽으로
      Task {
        try? await Task.sleep(for: .seconds(TenseigoDuration.deliberate))
        if machine.mode == .edit && !focused {
          selectsAll = true
          focused = true
        }
        opening = false
      }
    case .close?:
      machine = machine.reduce(.cancel)
    case nil:
      break
    }
  }

  /// 저장 없이 끝낸다 — 취소, 또는 값이 그대로인 저장
  private func cancel(_ reason: TInlineEditReason) {
    guard machine.mode == .edit else { return }
    machine = machine.reduce(.cancel)
    isEditing?.wrappedValue = false
    onEditingChange?(false, reason)
  }

  private func save(_ reason: TInlineEditReason) {
    guard machine.mode == .edit else { return }
    let next = TextEdits.limited(machine.draft, max: maxLength)
    if next == text { return cancel(reason) }
    machine = machine.reduce(.save)
    Task {
      var saved = true
      do { try await onSave?(next) } catch { saved = false }
      if saved { text = next } else { fails += 1 }
      // 끝난 때의 isEditing 으로 정한다 — 저장 중에 앱이 닫았을 수 있다
      let end = Machine.ending(saved: saved, app: isEditing?.wrappedValue)
      machine = machine.reduce(end.action)
      if end.writesFalse { isEditing?.wrappedValue = false }
      if end.notifies { onEditingChange?(false, reason) }
      // 앱이 쥔 편집으로 돌아왔다 — 키로 끝냈으면 칸에 다시 포커스(저장 중 꺼진 칸이 포커스를 잃었다). 칸 밖으로 나가 끝냈으면 그대로
      // 꺼졌던 칸이 다시 켜지는 그림 뒤에 — 같은 갱신에서 주면 꺼진 칸이라 받지 못한다
      if end.action == .rejectKeepingEdit && reason != .blur { DispatchQueue.main.async { if machine.mode == .edit { focused = true } } }
    }
  }
}
