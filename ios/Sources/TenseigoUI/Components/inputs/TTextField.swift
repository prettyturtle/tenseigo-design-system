import SwiftUI
import UIKit

/// 글자 입력칸 — 기본(앞 아이콘 · 지우기 · 단위 · 글자 수 · 마이크) · 검색 · 비밀번호 · 여러 줄 · 일본어 답 · 코드 칸.
/// 높이는 textField.height(앱 48 · 백오피스 36) 이상이고 글자가 커지면 같이 커진다. 상태 테두리는 굵기가 그대로라 글자가 들썩이지 않는다.
/// 입력기(IME) 조합 중에는 검사(`onSettle`) · 제출(`onSubmit`)을 부르지 않고, 조합이 끝난 값으로만 부른다.
public struct TTextField: View {
  public enum Variant: Sendable, CaseIterable {
    case `default`, search, password, multiline, ja, code
  }

  /// 일본어 답의 채점 결과 — correct ○ · partial △(가나 한 글자 차이) · wrong ✓. 폼 성공(초록)이 아니라 correct · wrong 색
  public enum Result: Sendable, CaseIterable {
    case correct, partial, wrong
  }

  /// 일본어 답에서 로마자로 친 글자를 바꿀 가나
  public enum Romaji: Sendable, CaseIterable {
    case hiragana, katakana
  }

  /// 형식 고정 입력 — 숫자만 받고 치는 대로 구분자를 입힌다. 값(value · onSettle · onSubmit)은 숫자만
  public enum Mask: Sendable {
    /// 하이픈 묶음 — [3, 2, 5] → 123-45-67890(사업자 번호)
    case groups([Int])
    /// 세 자리 쉼표(금액, unit 과 같이) — 15자리까지, 앞의 0 은 하나만
    case thousands

    var digitMask: DigitMask {
      switch self {
      // 0 · 음수 묶음은 뺀다 — 묶음을 자를 때 범위가 거꾸로 되어 앱이 죽지 않게
      case .groups(let sizes): .groups(sizes.filter { $0 > 0 })
      case .thousands: .thousands
      }
    }
  }

  let label: String
  let variant: Variant
  let external: Binding<String>?
  let placeholder: String?
  let help: String?
  let reserveHelp: Bool
  let status: TFieldStatus
  let result: Result?
  let mask: DigitMask?
  let unit: String?
  let leadingIcon: TIcon?
  let clearable: Bool
  let showCount: Bool
  let countLimit: Int?
  let micActive: Bool
  let romaji: Romaji?
  let capsLockHint: Bool
  let hideLabel: Bool
  let rows: Int
  let maxRows: Int
  let length: Int
  let readOnly: Bool
  let revealed: Binding<Bool>?
  let keyboard: UIKeyboardType?
  let contentType: UITextContentType?
  let onSettle: ((String) -> Void)?
  let onSubmit: ((String) -> Void)?
  let onMicPress: (() -> Void)?
  let onRomajiInput: ((String, String) -> Void)?
  let onComplete: ((String) -> Void)?
  @State private var own: String

  /// `value` 를 주지 않으면 부품이 값을 스스로 가진다(`defaultValue` 로 시작). `help` 는 도움말 · 오류 · 성공 문구(status 에 따라 색 · 아이콘).
  /// `reserveHelp: false` 면 도움말이 없을 때 자리를 비운다. `romaji` · `onRomajiInput` 은 일본어 답 전용, `rows` · `maxRows` 는 여러 줄,
  /// `length` · `onComplete` 는 코드 칸. `keyboard` · `contentType` 은 키보드 종류와 자동 채우기(기본은 변형에 맞춘다).
  /// `revealed` 는 비밀번호 보기를 부르는 쪽이 가질 때(웹 revealed) — 주지 않으면 부품이 가지고, 포커스를 잃거나 앱이 뒤로 가면 다시 가린다
  public init(
    _ label: String,
    variant: Variant = .default,
    value: Binding<String>? = nil,
    defaultValue: String = "",
    placeholder: String? = nil,
    help: String? = nil,
    reserveHelp: Bool = true,
    status: TFieldStatus = .default,
    result: Result? = nil,
    mask: Mask? = nil,
    unit: String? = nil,
    leadingIcon: TIcon? = nil,
    clearable: Bool = false,
    showCount: Bool = false,
    countLimit: Int? = nil,
    micActive: Bool = false,
    romaji: Romaji? = nil,
    capsLockHint: Bool = false,
    hideLabel: Bool = false,
    rows: Int = 2,
    maxRows: Int = 5,
    length: Int = 6,
    readOnly: Bool = false,
    revealed: Binding<Bool>? = nil,
    keyboard: UIKeyboardType? = nil,
    contentType: UITextContentType? = nil,
    onSettle: ((String) -> Void)? = nil,
    onSubmit: ((String) -> Void)? = nil,
    onMicPress: (() -> Void)? = nil,
    onRomajiInput: ((String, String) -> Void)? = nil,
    onComplete: ((String) -> Void)? = nil
  ) {
    self.init(label, variant: variant, value: value, defaultValue: defaultValue, placeholder: placeholder, help: help, reserveHelp: reserveHelp, status: status, result: result, digitMask: variant == .multiline ? nil : mask?.digitMask, unit: unit, leadingIcon: leadingIcon, clearable: clearable, showCount: showCount, countLimit: countLimit, micActive: micActive, romaji: romaji, capsLockHint: capsLockHint, hideLabel: hideLabel, rows: rows, maxRows: maxRows, length: length, readOnly: readOnly, revealed: revealed, keyboard: keyboard, contentType: contentType, onSettle: onSettle, onSubmit: onSubmit, onMicPress: onMicPress, onRomajiInput: onRomajiInput, onComplete: onComplete)
  }

  init(
    _ label: String, variant: Variant, value: Binding<String>?, defaultValue: String, placeholder: String?, help: String?, reserveHelp: Bool, status: TFieldStatus, result: Result?, digitMask: DigitMask?, unit: String?,
    leadingIcon: TIcon?, clearable: Bool, showCount: Bool, countLimit: Int?, micActive: Bool, romaji: Romaji?, capsLockHint: Bool, hideLabel: Bool, rows: Int, maxRows: Int, length: Int, readOnly: Bool,
    revealed: Binding<Bool>? = nil, keyboard: UIKeyboardType?, contentType: UITextContentType?, onSettle: ((String) -> Void)?, onSubmit: ((String) -> Void)?, onMicPress: (() -> Void)?, onRomajiInput: ((String, String) -> Void)?, onComplete: ((String) -> Void)?
  ) {
    self.label = label
    self.variant = variant
    external = value
    _own = State(initialValue: digitMask.map { $0.digits(defaultValue) } ?? defaultValue)
    self.placeholder = placeholder
    self.help = help
    self.reserveHelp = reserveHelp
    self.status = status
    self.result = variant == .ja ? result : nil
    mask = digitMask
    self.unit = unit
    self.leadingIcon = leadingIcon
    self.clearable = clearable
    self.showCount = showCount
    self.countLimit = countLimit
    self.micActive = micActive
    self.romaji = variant == .ja ? romaji : nil
    self.capsLockHint = capsLockHint
    self.hideLabel = hideLabel
    self.rows = rows
    self.maxRows = max(rows, maxRows)
    self.length = Swift.max(0, length)
    self.readOnly = readOnly
    self.revealed = revealed
    self.keyboard = keyboard
    self.contentType = contentType
    self.onSettle = onSettle
    self.onSubmit = onSubmit
    self.onMicPress = onMicPress
    self.onRomajiInput = onRomajiInput
    self.onComplete = onComplete
  }

  var valueBinding: Binding<String> {
    if let external { return external }
    return Binding(get: { own }, set: { own = $0 })
  }

  public var body: some View {
    if variant == .code {
      CodeField(field: self, value: valueBinding)
    } else {
      TextInput(field: self, value: valueBinding)
    }
  }

  /// 채점 결과가 정답 · 부분 정답으로 바뀌었나 — 성공 진동
  nonisolated static func becameRight(_ old: Result?, _ new: Result?) -> Bool {
    new != old && (new == .correct || new == .partial)
  }

  /// 오답으로 바뀌었나 — 오류 진동
  nonisolated static func becameWrong(_ old: Result?, _ new: Result?) -> Bool {
    new != old && new == .wrong
  }

  /// 자동 고침을 끄는 칸 — 일본어 답 · 비밀번호 · 숫자 형식, 그리고 이름 · 주소 · 카드 · 인증 코드처럼 고치면 안 되는 자동 채우기 칸.
  /// 그 밖에는 걸지 않아(nil) 바깥에서 건 `.autocorrectionDisabled` 를 덮지 않는다
  nonisolated static func disablesAutocorrection(variant: Variant, masked: Bool, contentType: UITextContentType?) -> Bool {
    if variant == .ja || variant == .password || masked { return true }
    guard let contentType else { return false }
    return [.username, .emailAddress, .creditCardNumber, .oneTimeCode].contains(contentType)
  }

  /// 덧붙여 읽어 줄 말 — 오류 상태면 「오류」를 맨 앞에, 그다음 도움말(웹 aria-invalid + aria-describedby)
  nonisolated static func hint(status: TFieldStatus, help: String?, ui: TenseigoMessages.UI) -> String {
    [status == .error ? ui.invalidState : nil, help].compactMap(\.self).joined(separator: ", ")
  }

  /// 글자 수 — 웹 Array.from(v).length 처럼 코드 포인트로 센다
  nonisolated static func count(_ value: String, limit: Int?) -> String {
    let n = value.unicodeScalars.count
    return limit.map { "\(n) / \($0)" } ?? "\(n)"
  }
}

// MARK: - 한 줄 · 여러 줄

/// 입력기 조합 상태와 커서 — SwiftUI TextField 가 알려 주지 않아 편집 중인 UIKit 칸을 들여다본다
@MainActor
final class EditProbe {
  weak var field: (UIView & UITextInput)?
  var wasComposing = false
  /// 마지막으로 정리(settle)한 칸 글자 — 정리하며 바꾼 글자가 다시 들어와도 두 번 부르지 않게
  var settled: String?
  /// 마지막으로 바깥 값에 올린 글자 — 바깥 값이 이것과 다르면 앱이 바꾼 것
  var pushed: String?
  /// 마지막으로 정리한 뒤의 커서 — 지운 뒤에도 커서가 그대로면 앞으로 지우기(Delete 키)다
  var lastCaret: Int?
  /// 커서 되돌리기 차례 — 늦게 도착한 앞 차례가 새 커서를 덮지 않게
  private var generation = 0

  var isComposing: Bool { field?.markedTextRange != nil }

  var caret: Int? {
    guard let f = field, let r = f.selectedTextRange else { return nil }
    return f.offset(from: f.beginningOfDocument, to: r.start)
  }

  /// 글자를 바꾸면 커서가 끝으로 튄다 — SwiftUI 가 새 글자를 칸에 넣은 다음에 되돌린다
  func restoreCaret(_ offset: Int) {
    generation += 1
    let turn = generation
    DispatchQueue.main.async { [weak self] in
      DispatchQueue.main.async {
        // 그사이 다른 칸으로 옮겼거나 새 차례가 왔으면 건드리지 않는다
        guard let self, turn == self.generation, let f = self.field, f.isFirstResponder, let p = f.position(from: f.beginningOfDocument, offset: offset) else { return }
        f.selectedTextRange = f.textRange(from: p, to: p)
      }
    }
  }

  /// 바깥 값이 바뀌었을 때 칸 글자를 어떻게 맞출지
  enum Sync: Equatable {
    /// 그대로 — 이미 같거나, 조합 중에 우리가 올린 값이 돌아온 것
    case keep
    /// 칸 글자를 바꾼다
    case replace(String)
    /// 조합을 끝낸 뒤 바꾼다 — 조합 중에 앱이 값을 바꿨다(비우기 등). 그대로 두면 조합이 끝날 때 옛 글이 되살아난다
    case unmarkAndReplace(String)
  }

  nonisolated static func sync(shown: String, display: String, composing: Bool, pushed: String?, value: String) -> Sync {
    guard display != shown else { return .keep }
    if !composing { return .replace(shown) }
    return value == pushed ? .keep : .unmarkAndReplace(shown)
  }
}

private struct TextInput: View {
  let field: TTextField
  @Binding var value: String
  @State private var display: String
  @State private var ownRevealed = false
  @State private var probe = EditProbe()
  @State private var shakes = 0
  @State private var capsOn = false
  @FocusState private var focused: Bool
  @Environment(\.tenseigo) private var ts
  @Environment(\.isEnabled) private var isEnabled
  @Environment(\.dynamicTypeSize) private var dynamicTypeSize
  @Environment(\.scenePhase) private var scenePhase

  init(field: TTextField, value: Binding<String>) {
    self.field = field
    _value = value
    _display = State(initialValue: field.mask.map { $0.format(value.wrappedValue) } ?? value.wrappedValue)
  }

  private var isSearch: Bool { field.variant == .search }
  private var isPassword: Bool { field.variant == .password }
  private var isArea: Bool { field.variant == .multiline }
  private var isJa: Bool { field.variant == .ja }
  private var inert: Bool { !isEnabled || field.readOnly }

  /// 비밀번호를 보이는 중인가 — 부르는 쪽이 가지면 그 값을 쓴다
  private var revealedPassword: Bool {
    get { field.revealed?.wrappedValue ?? ownRevealed }
    nonmutating set { if let r = field.revealed { r.wrappedValue = newValue } else { ownRevealed = newValue } }
  }

  var body: some View {
    let t = ts.messages.ui
    let helpText = capsOn ? [t.capsLockOn, field.help].compactMap(\.self).joined(separator: "\n") : field.help
    TFieldFrame(
      field.label, hideLabel: field.hideLabel || isSearch, status: field.status, result: field.result, help: helpText,
      aside: field.showCount && !isPassword ? TTextField.count(value, limit: field.countLimit) : nil, reserveHelp: field.reserveHelp, disabled: !isEnabled, describesItself: true,
      content: boxArea(helpText: helpText)
    )
    .onChange(of: value) { _, now in syncDisplay(now) }
    .onChange(of: focused) { _, now in
      if !now {
        capsOn = false
        // 칸을 떠나면 보이던 비밀번호를 다시 가린다(어깨 너머로 보이지 않게)
        if isPassword { revealedPassword = false }
      }
    }
    .onChange(of: scenePhase) { _, now in if now != .active, isPassword { revealedPassword = false } }
    .onChange(of: shakeKind) { old, now in shakeChanged(from: old, to: now) }
    .tenseigoHaptic(.success, trigger: field.result, when: TTextField.becameRight)
    .tenseigoHaptic(.error, trigger: field.result, when: TTextField.becameWrong)
  }

  private func shakeChanged(from old: FieldShake.Kind?, to now: FieldShake.Kind?) {
    if now != nil, now != old, !ts.reduceMotion { shakes += 1 }
  }

  private var shakeKind: FieldShake.Kind? {
    field.result == .wrong ? .wrong : field.status == .error ? .inputError : nil
  }

  @ViewBuilder
  private func boxArea(helpText: String?) -> some View {
    if isArea {
      // 다 자란 높이를 처음부터 잡아 두어 줄이 늘어도 아래가 밀리지 않는다
      let line = TenseigoTextMetrics(ts.type.body, family: .sans, dynamicTypeSize: dynamicTypeSize).lineHeight
      box(helpText: helpText)
        .frame(height: line * CGFloat(field.maxRows) + TenseigoSpace.s6, alignment: .top)
    } else {
      box(helpText: helpText)
    }
  }

  private func box(helpText: String?) -> some View {
    let t = ts.messages.ui
    let lead = field.leadingIcon ?? (isSearch ? TIcon(.search) : nil)
    let canClear = (field.clearable || isSearch) && !inert
    return HStack(alignment: isArea ? .top : .center, spacing: TenseigoSpace.s2) {
      if let lead {
        lead.size(.md)
          .foregroundStyle(focused && !inert ? ts.colors.accentStrong : isSearch ? ts.colors.textMuted : ts.colors.textSubtle)
          .accessibilityHidden(true)
      }
      input(helpText: helpText)
      if let unit = field.unit {
        Text(unit).tenseigoText(ts.type.label, weight: .regular).foregroundStyle(ts.colors.textMuted)
      }
      if isJa {
        // 도장 자리는 늘 잡아 두어 결과가 나와도 글자 칸 너비가 그대로다
        AnswerMark(result: field.result)
          .frame(width: TenseigoComponent.TextField.accessorySize, height: TenseigoComponent.TextField.accessorySize)
      }
      if canClear {
        let shown = !value.isEmpty
        TIconButton(TenseigoMessages.fill(t.clearField, ["label": field.label]), icon: .x, variant: .ghost, size: .sm, action: clear)
          .opacity(shown ? 1 : 0)
          .scaleEffect(shown || ts.reduceMotion ? 1 : ClearButton.hiddenScale)
          .allowsHitTesting(shown)
          .accessibilityHidden(!shown)
          .animation(TenseigoEase.standard(TenseigoDuration.fast), value: shown)
      }
      if isPassword {
        TIconButton(revealedPassword ? t.hidePassword : t.showPassword, icon: revealedPassword ? .eyeOff : .eye, variant: .ghost, size: .sm) {
          revealedPassword.toggle()
          // 칸이 SecureField ↔ TextField 로 바뀌어도 입력을 이어 가게
          DispatchQueue.main.async { focused = true }
        }
        .accessibilityAddTraits(revealedPassword ? .isSelected : [])
      }
      if let onMicPress = field.onMicPress {
        ZStack {
          if field.micActive { MicRing() }
          TIconButton(field.micActive ? t.micStop : t.micInput, icon: .mic, variant: field.micActive ? .filled : .ghost, size: .sm, action: onMicPress)
            .accessibilityAddTraits(field.micActive ? .isSelected : [])
        }
        .disabled(inert)
      }
    }
    .padding(.horizontal, TenseigoComponent.TextField.paddingX(ts.density))
    .padding(.vertical, isArea ? TenseigoSpace.s3 : 0)
    .modifier(FieldBox(status: field.status, result: field.result, readOnly: field.readOnly, focused: focused, round: isSearch, autoHeight: isArea))
    .contentShape(Rectangle())
    // 상자 어디를 눌러도 글자 칸으로
    .onTapGesture { if isEnabled { focused = true } }
    .modifier(FieldShake(kind: shakeKind ?? .inputError, trigger: shakes))
  }

  @ViewBuilder
  private func input(helpText: String?) -> some View {
    if field.readOnly {
      // 읽기 전용은 고칠 수 없는 글 — 입력칸 대신 고를 수 있는 글로 같은 상자에 둔다
      Text(shownValue)
        .modifier(InputText(ja: isJa))
        .foregroundStyle(ts.colors.text)
        .textSelection(.enabled)
        .lineLimit(isArea ? field.maxRows : 1)
        .frame(maxWidth: .infinity, alignment: .leading)
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(field.label)
        .accessibilityValue(shownValue)
        .accessibilityHint(TTextField.hint(status: field.status, help: helpText, ui: ts.messages.ui))
    } else {
      editor(helpText: helpText)
    }
  }

  @ViewBuilder
  private func editor(helpText: String?) -> some View {
    let prompt = field.placeholder.map { Text($0).foregroundStyle(isSearch ? ts.colors.textMuted : ts.colors.textSubtle) }
    Group {
      if isPassword && !revealedPassword {
        SecureField(field.label, text: $display, prompt: prompt)
      } else if isArea {
        TextField(field.label, text: $display, prompt: prompt, axis: .vertical)
          .lineLimit(field.rows...field.maxRows)
      } else {
        TextField(field.label, text: $display, prompt: prompt)
      }
    }
    .modifier(InputText(ja: isJa))
    .focused($focused)
    .keyboardType(field.keyboard ?? (field.mask != nil ? .numberPad : .default))
    .textContentType(field.contentType ?? (isPassword ? .password : nil))
    .textInputAutocapitalization(isJa || isPassword || field.mask != nil ? .never : nil)
    .modifier(AutocorrectionOff(off: TTextField.disablesAutocorrection(variant: field.variant, masked: field.mask != nil, contentType: field.contentType)))
    .submitLabel(isJa ? .done : isSearch ? .search : .return)
    .onSubmit(submit)
    .frame(maxWidth: .infinity, alignment: .leading)
    .accessibilityHint(TTextField.hint(status: field.status, help: helpText, ui: ts.messages.ui))
    .onChange(of: display) { _, now in edited(now) }
    .onReceive(NotificationCenter.default.publisher(for: UITextField.textDidBeginEditingNotification)) { capture($0) }
    .onReceive(NotificationCenter.default.publisher(for: UITextView.textDidBeginEditingNotification)) { capture($0) }
    .onReceive(NotificationCenter.default.publisher(for: UITextField.textDidChangeNotification)) { compositionChanged($0) }
    .onReceive(NotificationCenter.default.publisher(for: UITextView.textDidChangeNotification)) { compositionChanged($0) }
    .onKeyPress(.escape) {
      guard isSearch, !value.isEmpty else { return .ignored }
      clear()
      return .handled
    }
    .onKeyPress(phases: .all) { press in
      // 하드웨어 키보드에서만 알 수 있다 — 화면 키보드만 있으면 알리지 않는다
      // hako-debt: 글자 칸(UITextField)이 키를 먼저 먹어 이 손잡이까지 오는지 실기(하드웨어 키보드)로 확인하지 못했다. 안 오면 UIKit 칸의 pressesBegan 의 modifierFlags.alphaShift 로 읽는다
      if field.capsLockHint && isPassword { capsOn = press.modifiers.contains(.capsLock) }
      return .ignored
    }
  }

  // MARK: 편집

  /// 편집을 시작한 UIKit 칸을 붙잡는다 — 포커스가 이 칸에 왔고 그 칸이 정말 입력을 받는 중일 때만(다른 칸을 붙잡지 않게)
  private func capture(_ note: Notification) {
    guard let f = note.object as? (UIView & UITextInput) else { return }
    DispatchQueue.main.async {
      if focused, f.isFirstResponder {
        probe.field = f
        probe.wasComposing = f.markedTextRange != nil
      }
    }
  }

  /// 조합이 끝나는 순간(글자는 그대로일 수 있다) 정리한다
  private func compositionChanged(_ note: Notification) {
    guard focused, let f = probe.field, f.isFirstResponder, (note.object as AnyObject) === f else { return }
    let now = f.markedTextRange != nil
    defer { probe.wasComposing = now }
    if probe.wasComposing && !now {
      DispatchQueue.main.async { settle(display, force: true) }
    }
  }

  private func edited(_ raw: String) {
    if field.readOnly {
      if raw != shownValue { display = shownValue }
      return
    }
    if raw == probe.settled { return }
    if probe.isComposing {
      // 조합 중에는 모양을 입히지 않고 친 글자를 그대로 둔다 — 값은 따라가되(mask 는 숫자만이라 기다린다) 검사하지 않는다
      if field.mask == nil { push(raw) }
      return
    }
    settle(raw)
  }

  private var shownValue: String { field.mask.map { $0.format(value) } ?? value }

  /// 조합이 끝난 글자 — mask 는 숫자 · 구분자 · 커서를, romaji 는 가나로 바꾼 뒤 onSettle
  private func settle(_ raw: String, force: Bool = false) {
    if !force, raw == probe.settled { return }
    let caret = probe.caret ?? raw.utf16.count
    if let mask = field.mask {
      let forward = DigitMask.isForwardDelete(prevCount: mask.format(value).utf16.count, rawCount: raw.utf16.count, caretBefore: probe.lastCaret, caretAfter: caret)
      let next = mask.edit(prevDigits: value, raw: raw, caret: caret, forward: forward)
      probe.lastCaret = next.caret
      probe.settled = next.formatted
      let changed = next.digits != value
      push(next.digits)
      if display != next.formatted { display = next.formatted }
      probe.restoreCaret(next.caret)
      if changed { field.onSettle?(next.digits) }
      return
    }
    var v = raw
    if let romaji = field.romaji {
      let k = RomajiKana.toKana(raw, katakana: romaji == .katakana)
      field.onRomajiInput?(raw, k)
      if k != raw {
        let head = RomajiKana.toKana(String(decoding: Array(raw.utf16).prefix(caret), as: UTF16.self), katakana: romaji == .katakana)
        probe.restoreCaret(min(k.utf16.count, head.utf16.count))
        v = k
      }
    }
    probe.settled = v
    if display != v { display = v }
    push(v)
    field.onSettle?(v)
  }

  /// 바깥 값에 올린다 — 올린 글자를 기억해 앱이 바꾼 값과 가른다
  private func push(_ v: String) {
    probe.pushed = v
    value = v
  }

  private func submit() {
    guard !isArea, let onSubmit = field.onSubmit else { return }
    if field.mask != nil { return onSubmit(value) }
    var v = display
    if let romaji = field.romaji {
      let raw = v
      v = RomajiKana.finish(raw, katakana: romaji == .katakana)
      field.onRomajiInput?(raw, v)
      if v != raw {
        probe.settled = v
        display = v
        push(v)
        field.onSettle?(v)
      }
    }
    onSubmit(v)
  }

  private func syncDisplay(_ now: String) {
    let shown = field.mask.map { $0.format(now) } ?? now
    switch EditProbe.sync(shown: shown, display: display, composing: probe.isComposing, pushed: probe.pushed, value: now) {
    case .keep:
      return
    case .unmarkAndReplace(let next):
      probe.field?.unmarkText()
      probe.wasComposing = false
      probe.settled = next
      display = next
    case .replace(let next):
      probe.settled = next
      display = next
    }
  }

  private func clear() {
    probe.settled = ""
    display = ""
    push("")
    field.onSettle?("")
    focused = true
  }
}

/// 자동 고침 끄기 — 끌 때만 건다. false 를 걸면 바깥에서 건 값까지 덮는다
private struct AutocorrectionOff: ViewModifier {
  let off: Bool

  func body(content: Content) -> some View {
    if off { content.autocorrectionDisabled(true) } else { content }
  }
}

/// 입력 글자 — 일본어 답은 jaLine · 일본어 글꼴, 그 밖은 body
private struct InputText: ViewModifier {
  let ja: Bool
  @Environment(\.tenseigo) private var ts

  func body(content: Content) -> some View {
    if ja {
      content.tenseigoText(ts.type.jaLine, family: .jp)
    } else {
      content.tenseigoText(ts.type.body)
    }
  }
}

enum ClearButton {
  /// 지우기 × 가 나타날 때 시작 크기 — 웹 scale-60
  static let hiddenScale: CGFloat = 0.6 // tokens-only: 웹 TextField 지우기 버튼의 등장 크기(scale-60)
}

/// 마이크가 듣는 동안 퍼지는 고리 — 0.85 → 1.35배로 퍼지며 사라지고 slow 만큼 쉬었다 되풀이. 동작 줄이기에서는 옅게 고정
private struct MicRing: View {
  @Environment(\.tenseigo) private var ts

  struct Pulse {
    var scale: CGFloat = MicRing.from
    var opacity: Double = MicRing.startOpacity
  }

  nonisolated static let from: CGFloat = 0.85 // tokens-only: 웹 MicRing 시작 크기
  nonisolated static let to: CGFloat = 1.35 // tokens-only: 웹 MicRing 끝 크기
  nonisolated static let startOpacity = 0.8 // tokens-only: 웹 MicRing 시작 투명도
  nonisolated static let reducedOpacity = 0.6 // tokens-only: 웹 MicRing 동작 줄이기 투명도

  var body: some View {
    let ring = Circle().stroke(ts.colors.accent, lineWidth: FocusRingGeometry.width).padding(-TenseigoSpace.s1)
    Group {
      if ts.reduceMotion {
        ring.opacity(Self.reducedOpacity)
      } else {
        ring.keyframeAnimator(initialValue: Pulse(), repeating: true) { view, p in
          view.scaleEffect(p.scale).opacity(p.opacity)
        } keyframes: { _ in
          KeyframeTrack(\.scale) {
            CubicKeyframe(Self.to, duration: TenseigoDuration.deliberate)
            LinearKeyframe(Self.to, duration: TenseigoDuration.slow)
          }
          KeyframeTrack(\.opacity) {
            CubicKeyframe(0, duration: TenseigoDuration.deliberate)
            LinearKeyframe(0, duration: TenseigoDuration.slow)
          }
        }
      }
    }
    .allowsHitTesting(false)
    .accessibilityHidden(true)
  }
}

/// 일본어 답 채점 표시 — ○ 정답 · △ 부분 정답 · ✓ 오답. 찍힐 때 1.3배 → 1(동작 줄이기는 투명도만)
// hako-debt: 도장 부품(TStamp, G6)이 아직 없어 선 하나로 그린다 — TStamp 가 생기면 maru · sankaku · check 도장으로 바꾼다
private struct AnswerMark: View {
  let result: TTextField.Result?
  @Environment(\.tenseigo) private var ts

  var body: some View {
    ZStack {
      if let result {
        let color = result == .wrong ? ts.colors.wrong : ts.colors.correct
        GeometryReader { geo in
          let w = geo.size.width * TenseigoComponent.Stamp.stroke / 100
          Group {
            switch result {
            case .correct: Circle().inset(by: w).stroke(color, lineWidth: w)
            case .partial: TriangleMark().stroke(color, style: StrokeStyle(lineWidth: w, lineJoin: .round))
            case .wrong: CheckMarkShape().stroke(color, style: StrokeStyle(lineWidth: w, lineCap: .round, lineJoin: .round))
            }
          }
        }
        .id(result)
        .transition(ts.reduceMotion ? AnyTransition.opacity : .scale(scale: AnswerMark.stampFrom).combined(with: .opacity))
      }
    }
    .animation(ts.reduceMotion ? TenseigoEase.standard(TenseigoDuration.fast) : ts.springs.bouncy, value: result)
    .accessibilityHidden(true)
  }

  nonisolated static let stampFrom: CGFloat = 1.3 // tokens-only: 웹 Stamp 찍힘 시작 크기(1.3배)
}

private struct TriangleMark: Shape {
  func path(in rect: CGRect) -> Path {
    let r = rect.insetBy(dx: rect.width / 6, dy: rect.height / 6)
    var p = Path()
    p.move(to: CGPoint(x: r.midX, y: r.minY))
    p.addLine(to: CGPoint(x: r.maxX, y: r.maxY))
    p.addLine(to: CGPoint(x: r.minX, y: r.maxY))
    p.closeSubpath()
    return p
  }
}

private struct CheckMarkShape: Shape {
  func path(in rect: CGRect) -> Path {
    let k = rect.width / 24
    var p = Path()
    p.move(to: CGPoint(x: rect.minX + 5 * k, y: rect.minY + 12.5 * k))
    p.addLine(to: CGPoint(x: rect.minX + 9.5 * k, y: rect.minY + 17 * k))
    p.addLine(to: CGPoint(x: rect.minX + 19 * k, y: rect.minY + 7.5 * k))
    return p
  }
}

// MARK: - 코드 칸

/// 한 칸 한 글자 — 보이지 않는 글자 칸 하나가 키보드 · 붙여넣기 · 자동 채우기(oneTimeCode)를 받고, 칸들은 그 값을 나눠 그린다.
/// 지우기는 앞 칸으로 자연히 돌아가고, 칸 어디를 눌러도 이어서 친다
private struct CodeField: View {
  let field: TTextField
  @Binding var value: String
  /// 숨은 글자 칸의 글자 — 걸러진 값과 어긋나지 않게 칠 때마다 정리해 되쓴다(7번째 숫자 · 지우기 · 하드웨어 키)
  @State private var draft: String
  @State private var shakes = 0
  @FocusState private var focused: Bool
  @Environment(\.tenseigo) private var ts
  @Environment(\.isEnabled) private var isEnabled

  init(field: TTextField, value: Binding<String>) {
    self.field = field
    _value = value
    _draft = State(initialValue: value.wrappedValue)
  }

  var body: some View {
    let digits = TTextField.codeDigits(value, length: field.length)
    TFieldFrame(field.label, hideLabel: field.hideLabel, status: field.status, result: nil, help: field.help, aside: nil, reserveHelp: field.reserveHelp, disabled: !isEnabled, describesItself: true, content: cells(digits))
      .onChange(of: field.status) { old, now in
        if now == .error, old != .error, !ts.reduceMotion { shakes += 1 }
      }
      .tenseigoHaptic(.success, trigger: digits.count == field.length) { old, new in !old && new }
      .onChange(of: draft) { _, raw in typed(raw) }
      // 앱이 값을 바꾸면(비우기 등) 숨은 칸도 따라간다
      .onChange(of: value) { _, now in if draft != now { draft = now } }
  }

  private func cells(_ digits: [Character]) -> some View {
    let at = Swift.min(digits.count, field.length - 1)
    return ZStack {
      HStack(spacing: TenseigoComponent.Otp.gap) {
        ForEach(0..<field.length, id: \.self) { i in
          let c = i < digits.count ? String(digits[i]) : ""
          Text(c)
            .monospacedDigit()
            // 코드 글자 22pt 600 — 같은 크기의 글자 단계(jaLine 22)를 굵기만 바꿔 쓴다
            .tenseigoText(ts.type.jaLine, weight: .semibold)
            .frame(maxWidth: TenseigoComponent.Otp.cellWidth)
            .frame(maxWidth: .infinity)
            .modifier(FieldBox(status: field.status, readOnly: field.readOnly, focused: focused && i == at, round: false))
            .overlay {
              // 찬 칸은 테두리를 조금 진하게(웹 inset-ring-text-muted)
              if !c.isEmpty, field.status == .default, !(focused && i == at), isEnabled, !field.readOnly {
                RoundedRectangle(cornerRadius: ts.density == .admin ? TenseigoRadius.sm : TenseigoRadius.md).strokeBorder(ts.colors.textMuted, lineWidth: 1)
              }
            }
        }
      }
      .accessibilityHidden(true)
      // 그림은 누름을 받지 않는다 — 위의 숨은 칸이 받아 길게 눌러 붙여넣기도 된다
      .allowsHitTesting(false)
      TextField(field.label, text: $draft)
        .keyboardType(.numberPad)
        .textContentType(.oneTimeCode)
        .focused($focused)
        .foregroundStyle(.clear)
        .tint(.clear)
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .accessibilityHint(TTextField.hint(status: field.status, help: field.help, ui: ts.messages.ui))
    }
    .modifier(FieldShake(kind: .inputError, trigger: shakes))
  }

  private func typed(_ raw: String) {
    let r = TTextField.typed(raw, current: value, length: field.length, readOnly: field.readOnly)
    if r.draft != draft { draft = r.draft }
    guard let next = r.value else { return }
    value = next
    field.onSettle?(next)
    if next.count == field.length { field.onComplete?(next) }
  }
}

extension TTextField {
  /// 코드 칸 값 — 숫자만(전각은 반각으로) 칸 수까지
  nonisolated static func codeDigits(_ raw: String, length: Int) -> [Character] {
    Array(DigitMask.halfWidth(raw).filter(\.isASCIIDigit).prefix(Swift.max(0, length)))
  }

  /// 숨은 칸에 친 글자를 정리한다 — 칸에 되쓸 글자(draft)와 바뀐 값(바뀌지 않았으면 nil). 읽기 전용이면 지금 값으로 되돌린다
  nonisolated static func typed(_ raw: String, current: String, length: Int, readOnly: Bool) -> (draft: String, value: String?) {
    if readOnly { return (current, nil) }
    let next = String(codeDigits(raw, length: length))
    return (next, next == current ? nil : next)
  }
}

// MARK: - 형식 고정(mask)

extension Character {
  var isASCIIDigit: Bool { isASCII && isNumber }
}

/// 숫자만 받는 형식 — 웹 inputs/mask.ts 를 옮긴 것. digits 는 친 글자에서 값을 뽑고, format 은 값에 구분자를 입힌다
struct DigitMask: Sendable {
  let format: @Sendable (String) -> String
  let digits: @Sendable (String) -> String
  /// 받을 숫자 수 — 다 채운 칸에 끼워 친 숫자는 받지 않는다. 번호마다 다르면 지금 숫자로 정한다
  let maxLength: (@Sendable (String) -> Int)?

  /// 전각 숫자(일본어 입력기의 １２３)를 반각으로
  static func halfWidth(_ s: String) -> String {
    String(String.UnicodeScalarView(s.unicodeScalars.map { u in (0xFF10...0xFF19).contains(u.value) ? Unicode.Scalar(u.value - 0xFEE0)! : u }))
  }

  static func onlyDigits(_ s: String) -> String { s.filter(\.isASCIIDigit) }

  /// 앞에서부터 sizes 만큼 끊어 sep 로 잇는다 — 치는 중이면 있는 만큼만
  static func groupDigits(_ d: String, _ sizes: [Int], sep: String = "-") -> String {
    let chars = Array(d)
    var out: [String] = []
    var i = 0
    for n in sizes {
      if i >= chars.count { break }
      out.append(String(chars[i..<Swift.min(chars.count, i + n)]))
      i += n
    }
    return out.joined(separator: sep)
  }

  /// 묶음 크기로 끊는 형식 — 묶음을 다 채우면 더 받지 않는다
  static func groups(_ sizes: [Int], sep: String = "-") -> DigitMask {
    let max = sizes.reduce(0, +)
    return DigitMask(format: { groupDigits($0, sizes, sep: sep) }, digits: { String(onlyDigits($0).prefix(max)) }, maxLength: { _ in max })
  }

  /// 세 자리마다 쉼표(금액) — 15자리까지, 앞의 0 은 하나만
  static let thousands = DigitMask(
    format: { d in
      let chars = Array(d)
      var out = ""
      for (i, c) in chars.enumerated() {
        if i > 0, (chars.count - i) % 3 == 0 { out += "," }
        out.append(c)
      }
      return out
    },
    digits: { raw in
      // 앞의 0 을 한 번에 걷어 낸다(하나씩 지우면 긴 붙여넣기에서 느려진다). 모두 0 이면 0 하나
      let all = onlyDigits(raw)
      let trimmed = all.drop { $0 == "0" }
      return String((trimmed.isEmpty && !all.isEmpty ? "0" : trimmed).prefix(15))
    },
    maxLength: { _ in 15 }
  )

  /// 입력칸이 바뀐 뒤(raw · 커서 caret, UTF-16 자리)의 숫자 · 모양 · 커서 자리 — 웹 `editMasked` 와 같다.
  /// 커서 앞 숫자 개수를 지켜 구분자가 생기고 없어져도 커서가 튀지 않고, 구분자만 지운 경우는 옆 숫자를 지운다. forward 는 Delete 키
  func edit(prevDigits: String, raw rawIn: String, caret: Int, forward: Bool = false) -> (digits: String, formatted: String, caret: Int) {
    let raw = Self.halfWidth(rawIn)
    let rawUnits = Array(raw.utf16)
    var digits = self.digits(raw)
    let head = String(decoding: rawUnits.prefix(Swift.max(0, caret)), as: UTF16.self)
    var before = Self.onlyDigits(head).count
    let prevFormatted = format(prevDigits)
    let prevCount = prevFormatted.utf16.count
    if let ml = maxLength {
      let limit = Swift.min(ml(prevDigits), ml(digits))
      if prevDigits.count >= limit, Self.onlyDigits(raw).count > limit, Self.onlyInserted(Array(prevFormatted.utf16), rawUnits) {
        return (prevDigits, prevFormatted, Swift.max(0, caret - (rawUnits.count - prevCount)))
      }
    }
    let shrank = rawUnits.count < prevCount
    if digits == prevDigits && shrank {
      let at = forward ? before : before - 1
      if at >= 0 && at < digits.count {
        var a = Array(digits)
        a.remove(at: at)
        digits = String(a)
        before = at
      }
    }
    let formatted = format(digits)
    let f = Array(formatted)
    var pos = Self.afterDigits(f, Swift.min(before, digits.count))
    // 치는 중에 커서 바로 뒤에 구분자가 오면 넘어간다
    if !shrank && pos < f.count && !f[pos].isASCIIDigit { pos += 1 }
    return (digits, formatted, pos)
  }

  /// 글이 줄었는데 커서가 제자리면 앞으로 지우기(하드웨어 Delete 키) — 뒤로 지우기는 커서가 왼쪽으로 간다. 앞 커서를 모르면 뒤로 지우기로 본다
  static func isForwardDelete(prevCount: Int, rawCount: Int, caretBefore: Int?, caretAfter: Int) -> Bool {
    guard let caretBefore else { return false }
    return rawCount < prevCount && caretAfter == caretBefore
  }

  /// formatted 에서 n 번째 숫자 바로 뒤 자리
  static func afterDigits(_ f: [Character], _ n: Int) -> Int {
    if n <= 0 { return 0 }
    var seen = 0
    for (i, c) in f.enumerated() where c.isASCIIDigit {
      seen += 1
      if seen == n { return i + 1 }
    }
    return f.count
  }

  /// next 가 prev 사이에 글자를 끼워 넣기만 한 것인가
  static func onlyInserted(_ prev: [UInt16], _ next: [UInt16]) -> Bool {
    if next.count <= prev.count { return false }
    var p = 0
    while p < prev.count && prev[p] == next[p] { p += 1 }
    var s = 0
    while s < prev.count - p && prev[prev.count - 1 - s] == next[next.count - 1 - s] { s += 1 }
    return p + s == prev.count
  }
}
