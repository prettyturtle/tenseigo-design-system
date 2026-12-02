import SwiftUI

/// 제자리 편집 — 평소에는 글자로 보이고, 누르면 같은 자리 같은 크기의 입력칸이 된다.
/// 완료(Return · 키보드 위 「완료」) · 칸 밖으로 나가면 저장, Esc(하드웨어 키보드) · 키보드 위 「취소」는 취소. 저장이 끝날 때까지 「저장 중」, 실패하면 원래 값으로 돌아가고 오류 문구와 오류 진동.
/// `maxLength` 는 입력기 조합이 끝난 뒤에 자른다 — 조합 중에 자르면 가나 · 한글 조합이 깨진다.
public struct TInlineEdit: View {
  /// 읽기 → 편집 → (저장 중) → 읽기. 저장 중에는 글자 · 취소 · 다시 시작을 받지 않는다(웹 `inlineEditReducer`)
  struct Machine: Equatable {
    enum Mode: Equatable {
      case read, edit, pending
    }

    enum Action: Equatable {
      case start(String), type(String), cancel, save, resolve, reject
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
      case .cancel: if mode == .edit { s.mode = .read }
      case .save: if mode == .edit { s.mode = .pending }
      case .resolve: if mode == .pending { s.mode = .read; s.failed = false }
      case .reject: if mode == .pending { s.mode = .read; s.failed = true }
      }
      return s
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
  @State private var machine = Machine()
  @State private var fails = 0
  @State private var probe = EditProbe()
  @FocusState private var focused: Bool
  @Environment(\.tenseigo) private var ts
  @Environment(\.isEnabled) private var isEnabled

  /// `onSave` 는 바뀐 값을 저장한다 — 끝날 때까지 「저장 중」, 오류를 던지면 원래 값으로 돌아가고 `errorText`(기본 사전 문구)를 보인다.
  /// `showLabel` 은 라벨을 눈에도 보일지(기본은 숨김 — 제목처럼 글자 자체가 내용일 때)
  public init(_ label: String, text: Binding<String>, showLabel: Bool = false, placeholder: String? = nil, errorText: String? = nil, help: String? = nil, reserveHelp: Bool = false, status: TFieldStatus = .default, maxLength: Int? = nil, onSave: ((String) async throws -> Void)? = nil) {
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
  }

  public var body: some View {
    let t = ts.messages.ui
    let editing = machine.mode != .read
    let failed = machine.failed && !editing
    let fieldStatus: TFieldStatus = failed ? .error : status
    TFieldFrame(label, hideLabel: !showLabel, status: fieldStatus, result: nil, help: failed ? (errorText ?? t.inlineEditFailed) : help, aside: nil, reserveHelp: reserveHelp, disabled: !isEnabled, describesItself: editing, content:
      Group {
        if editing { editor(fieldStatus) } else { reader(failed: failed) }
      }
    )
    .tenseigoHaptic(.error, trigger: fails)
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
        .onSubmit(save)
        .watchesComposition(probe, focused: { focused }, ended: { machine = machine.reduce(.type(TextEdits.limited(machine.draft, max: maxLength))) })
        // 화면 키보드에는 Esc 가 없어 키보드 위에 「취소 · 완료」를 둔다
        .modifier(KeyboardBar(shown: focused && machine.mode == .edit, onCancel: { machine = machine.reduce(.cancel) }, onDone: save))
        .disabled(pending)
        .onKeyPress(.escape) {
          guard machine.mode == .edit else { return .ignored }
          machine = machine.reduce(.cancel)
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
    .onChange(of: focused) { _, now in if !now { save() } }
  }

  private func start() {
    machine = machine.reduce(.start(text))
  }

  private func save() {
    guard machine.mode == .edit else { return }
    let next = TextEdits.limited(machine.draft, max: maxLength)
    if next == text {
      machine = machine.reduce(.cancel)
      return
    }
    machine = machine.reduce(.save)
    Task {
      do {
        try await onSave?(next)
        text = next
        machine = machine.reduce(.resolve)
      } catch {
        fails += 1
        machine = machine.reduce(.reject)
      }
    }
  }
}
