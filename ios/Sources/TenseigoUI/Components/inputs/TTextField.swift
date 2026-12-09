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
  let submitLabel: SubmitLabel?
  let onSettle: ((String) -> Void)?
  let onSubmit: ((String) -> Void)?
  let onMicPress: (() -> Void)?
  let onRomajiInput: ((String, String) -> Void)?
  let onComplete: ((String) -> Void)?
  let onNext: (() -> Void)?
  @State private var own: String

  /// `value` 를 주지 않으면 부품이 값을 스스로 가진다(`defaultValue` 로 시작). `help` 는 도움말 · 오류 · 성공 문구(status 에 따라 색 · 아이콘).
  /// `reserveHelp: false` 면 도움말이 없을 때 자리를 비운다. `romaji` · `onRomajiInput` 은 일본어 답 전용, `rows` · `maxRows` 는 여러 줄,
  /// `length` · `onComplete` 는 코드 칸. `keyboard` · `contentType` 은 키보드 종류와 자동 채우기(기본은 변형에 맞춘다).
  /// `submitLabel` 은 반환 키 이름(기본: 일본어 답 완료 · 검색 검색 · 그 밖 Return) — 숫자판 · 전화 · 여러 줄처럼 반환 키가 없는 키보드는 포커스가 있을 때 키보드 위에 「완료」 막대를 단다.
  /// `onNext` 는 다음 칸으로 초점을 넘길 때 — 주면 반환 키가 「다음」이 되고(`submitLabel` 을 주지 않았을 때), 키보드 위 막대도 「완료」 대신 「다음」. `onSubmit` 다음에 부른다.
  /// 키보드 종류를 주지 않으면 자동 채우기 종류로 고른다(이메일 · 주소 · 전화). 이메일 · 주소 · 아이디 · 비밀번호 칸은 첫 글자를 대문자로 바꾸지 않는다 — 그 밖에는 걸지 않아 바깥에서 건 값을 덮지 않는다.
  /// `revealed` 는 비밀번호 보기를 부르는 쪽이 가질 때(웹 revealed) — 주지 않으면 부품이 가지고, 포커스를 잃거나 앱이 뒤로 가면 다시 가린다.
  /// 편집 중 보기를 바꾸면 바깥 `.focused` 값이 한순간 nil 을 거쳐 돌아온다 — 그 값의 onChange 로 「칸을 떠남」을 판단하면 이 순간을 걸러야 한다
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
    submitLabel: SubmitLabel? = nil,
    onSettle: ((String) -> Void)? = nil,
    onSubmit: ((String) -> Void)? = nil,
    onMicPress: (() -> Void)? = nil,
    onRomajiInput: ((String, String) -> Void)? = nil,
    onComplete: ((String) -> Void)? = nil,
    onNext: (() -> Void)? = nil
  ) {
    self.init(label, variant: variant, value: value, defaultValue: defaultValue, placeholder: placeholder, help: help, reserveHelp: reserveHelp, status: status, result: result, digitMask: variant == .multiline ? nil : mask?.digitMask, unit: unit, leadingIcon: leadingIcon, clearable: clearable, showCount: showCount, countLimit: countLimit, micActive: micActive, romaji: romaji, capsLockHint: capsLockHint, hideLabel: hideLabel, rows: rows, maxRows: maxRows, length: length, readOnly: readOnly, revealed: revealed, keyboard: keyboard, contentType: contentType, submitLabel: submitLabel, onSettle: onSettle, onSubmit: onSubmit, onMicPress: onMicPress, onRomajiInput: onRomajiInput, onComplete: onComplete, onNext: onNext)
  }

  init(
    _ label: String, variant: Variant, value: Binding<String>?, defaultValue: String, placeholder: String?, help: String?, reserveHelp: Bool, status: TFieldStatus, result: Result?, digitMask: DigitMask?, unit: String?,
    leadingIcon: TIcon?, clearable: Bool, showCount: Bool, countLimit: Int?, micActive: Bool, romaji: Romaji?, capsLockHint: Bool, hideLabel: Bool, rows: Int, maxRows: Int, length: Int, readOnly: Bool,
    revealed: Binding<Bool>? = nil, keyboard: UIKeyboardType?, contentType: UITextContentType?, submitLabel: SubmitLabel? = nil, onSettle: ((String) -> Void)?, onSubmit: ((String) -> Void)?, onMicPress: (() -> Void)?, onRomajiInput: ((String, String) -> Void)?, onComplete: ((String) -> Void)?,
    onNext: (() -> Void)? = nil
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
    self.submitLabel = submitLabel
    self.onSettle = onSettle
    self.onSubmit = onSubmit
    self.onMicPress = onMicPress
    self.onRomajiInput = onRomajiInput
    self.onComplete = onComplete
    self.onNext = onNext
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

  /// 자동 고침을 끄는 칸 — 일본어 답 · 비밀번호 · 숫자 형식, 아이디 · 이메일 · 웹 주소(URL) · 비밀번호 · 카드 · 인증 코드 자동 채우기, 이메일 · URL 키보드.
  /// 그 밖에는 걸지 않아(nil) 바깥에서 건 `.autocorrectionDisabled` 를 덮지 않는다
  nonisolated static func disablesAutocorrection(variant: Variant, masked: Bool, contentType: UITextContentType?, keyboard: UIKeyboardType = .default) -> Bool {
    if variant == .ja || variant == .password || masked { return true }
    if [.emailAddress, .URL].contains(keyboard) { return true }
    guard let contentType else { return false }
    return [.username, .emailAddress, .URL, .password, .newPassword, .creditCardNumber, .oneTimeCode].contains(contentType)
  }

  /// 첫 글자 대문자를 끄는 칸 — 일본어 답 · 비밀번호 · 숫자 형식, 아이디 · 이메일 · 웹 주소(URL) · 비밀번호 · 인증 코드 자동 채우기, 이메일 · URL 키보드.
  /// 그 밖에는 걸지 않는다 — nil 을 걸면 바깥에서 건 `.textInputAutocapitalization(.never)` 를 덮는다
  nonisolated static func disablesAutocapitalization(variant: Variant, masked: Bool, contentType: UITextContentType?, keyboard: UIKeyboardType) -> Bool {
    if variant == .ja || variant == .password || masked { return true }
    if [.emailAddress, .URL].contains(keyboard) { return true }
    guard let contentType else { return false }
    return [.username, .emailAddress, .URL, .password, .newPassword, .oneTimeCode].contains(contentType)
  }

  /// 키보드 종류 — 주지 않으면 숫자 형식은 숫자판, 자동 채우기가 이메일 · 주소 · 전화면 그 키보드
  nonisolated static func resolvedKeyboard(_ explicit: UIKeyboardType?, contentType: UITextContentType?, masked: Bool) -> UIKeyboardType {
    if let explicit { return explicit }
    if masked { return .numberPad }
    if contentType == .emailAddress { return .emailAddress }
    if contentType == .URL { return .URL }
    if contentType == .telephoneNumber { return .phonePad }
    return .default
  }

  #if os(iOS)
  /// 키보드 위 「완료」 막대가 필요한가 — 반환 키가 없는 숫자판 · 전화 키패드, 그리고 반환 키가 줄바꿈인 여러 줄
  nonisolated static func needsDoneBar(keyboard: UIKeyboardType, multiline: Bool) -> Bool {
    multiline || [.numberPad, .phonePad, .decimalPad, .asciiCapableNumberPad].contains(keyboard)
  }
  #endif

  /// 읽어 줄 값 — 오류 상태면 값 뒤에 「오류」(웹 aria-invalid). 힌트를 끈 사람도 듣게 힌트가 아니라 값에 둔다
  nonisolated static func spokenValue(_ value: String, error: Bool, ui: TenseigoMessages.UI) -> String {
    guard error else { return value }
    return value.isEmpty ? ui.invalidState : "\(value), \(ui.invalidState)"
  }

  /// 가린 비밀번호 칸의 읽기 이름 — 값을 덮으면 가린 글이 읽히므로 오류는 이름 뒤에 붙인다
  nonisolated static func spokenLabel(_ label: String, error: Bool, ui: TenseigoMessages.UI) -> String {
    error ? "\(label), \(ui.invalidState)" : label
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
  #if os(iOS)
  /// 비밀번호 보기를 바꾸는 동안 첫 응답자를 맡는 보이지 않는 칸(KeyboardHolder)
  weak var holder: HolderField?
  /// 칸을 갈아 끼우기 전 커서 — 새 칸이 편집을 시작하면 되돌린다
  var swapCaret: Int?
  #endif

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

  // 화면 키보드가 있는 iOS 만 — 맥에는 내려갔다 올라올 키보드가 없다
  #if os(iOS)
  /// SecureField ↔ TextField 를 갈아 끼우기 전에 첫 응답자를 붙잡이에게 곧바로 넘긴다 — 첫 응답자가 한순간도 비지 않아 키보드가 내려가지 않는다.
  /// 붙잡이는 새 칸과 같은 키보드(보안 · 종류 · 자동 채우기 · 키보드 위 막대)로 맞춰 키보드 모양이 한 번만 바뀐다
  @discardableResult
  func hold(secure: Bool, keyboard: UIKeyboardType, contentType: UITextContentType?) -> Bool {
    guard let h = holder, let f = field, f.isFirstResponder else { return false }
    let at = caret
    h.isSecureTextEntry = secure
    h.keyboardType = keyboard
    h.textContentType = contentType
    h.inputAccessoryView = f.inputAccessoryView
    h.accepting = true
    defer { h.accepting = false }
    guard h.becomeFirstResponder() else { return false }
    swapCaret = at
    return true
  }

  /// 새 칸이 편집을 시작했다 — 붙잡이를 비우고, 가린 칸이면 글을 다시 넣어 다음 글자가 글 전체를 지우지 않게(UIKit 보안 칸은 편집을 새로 시작하면 첫 입력에 글을 비운다), 커서를 옛 자리로.
  /// 붙잡이가 쥔 동안 친 글자는 옛 커서 자리에 옮겨 넣는다
  func resumeAfterSwap(_ f: UIView & UITextInput) {
    guard let at = swapCaret else { return }
    swapCaret = nil
    let pending = holder?.text ?? ""
    clearHolder()
    if let t = f as? UITextField, t.isSecureTextEntry, let text = t.text, !text.isEmpty {
      t.text = ""
      t.insertText(text)
    }
    if !pending.isEmpty, let p = f.position(from: f.beginningOfDocument, offset: at) {
      f.selectedTextRange = f.textRange(from: p, to: p)
      f.insertText(pending)
    }
    restoreCaret(at + pending.utf16.count)
  }

  /// 붙잡이를 다음 토글까지 빈 칸으로 — 비밀번호 조각이 숨은 칸에 남지 않게
  private func clearHolder() {
    holder?.text = ""
    holder?.textContentType = nil
    holder?.inputAccessoryView = nil
  }

  /// 붙잡이에 첫 응답자가 남았으면 놓는다 — 새 칸으로 초점이 가지 못했을 때 보이지 않는 칸에 글이 들어가지 않게
  func releaseHolder() {
    guard let h = holder, h.isFirstResponder else { return }
    swapCaret = nil
    clearHolder()
    h.resignFirstResponder()
  }
  #endif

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
  /// 보기 단추로 SecureField ↔ TextField 를 바꾸는 중 — 그동안 첫 응답자는 붙잡이(KeyboardHolder)가 맡아 SwiftUI 포커스가 잠깐 풀린다.
  /// 그걸 「칸을 떠남」으로 보고 다시 가리거나 테두리를 끄지 않게
  @State private var swapping = false
  /// 보기 바꾸기 차례 — 빠르게 두 번 누르면 앞 차례의 안전망이 뒤 차례를 정리하지 않게
  @State private var swapGen = 0
  @State private var probe = EditProbe()
  @State private var shakes = 0
  @State private var capsOn = false
  @FocusState private var focused: Bool
  @Environment(\.tenseigo) private var ts
  @Environment(\.isEnabled) private var isEnabled
  @Environment(\.dynamicTypeSize) private var dynamicTypeSize
  @Environment(\.scenePhase) private var scenePhase
  /// 입력 확인 창(TDialog .input) 안이면 — Return 으로 저장 · 첫 칸 포커스
  @Environment(\.tenseigoDialogInput) private var dialogInput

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
  /// 포커스 모양 — 칸을 갈아 끼우는 동안에도 켜 둔다(테두리 · 아이콘이 깜빡이지 않게)
  private var lit: Bool { focused || swapping }
  private var keyboardType: UIKeyboardType { TTextField.resolvedKeyboard(field.keyboard, contentType: field.contentType, masked: field.mask != nil) }
  private var isError: Bool { field.status == .error }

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
      content: boxArea(helpText: helpText), announces: lit
    )
    .onChange(of: value) { _, now in syncDisplay(now) }
    .onChange(of: focused) { _, now in
      if now {
        // 보기 바꾸기(toggleReveal)는 새 칸이 초점을 돌려받는 여기서 끝난다
        swapping = false
        // 확인 창 안에서 앱(또는 사람)이 먼저 초점을 줬으면 미뤄 둔 첫 포커스가 뺏지 않게
        dialogInput?.focusTaken = true
      } else if !swapping {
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
          .foregroundStyle(lit && !inert ? ts.colors.accentStrong : isSearch ? ts.colors.textMuted : ts.colors.textSubtle)
          // 색만 옮겨 간다(웹 transition-colors) — 상자 움직임은 FieldBox 가 칠에만 건다
          .animation(TenseigoEase.standard(TenseigoDuration.fast), value: lit)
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
        TIconButton(revealedPassword ? t.hidePassword : t.showPassword, icon: revealedPassword ? .eyeOff : .eye, variant: .ghost, size: .sm, action: toggleReveal)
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
    .modifier(FieldBox(status: field.status, result: field.result, readOnly: field.readOnly, focused: lit, round: isSearch, autoHeight: isArea))
    .contentShape(Rectangle())
    // 상자 어디를 눌러도 글자 칸으로
    .onTapGesture { if isEnabled { focused = true } }
    // 보기 · 지우기 · 마이크 같은 칸 안 단추를 눌러도 키보드가 그대로 — 꺼진 · 읽기 전용 칸은 아니다
    .tenseigoKeepsKeyboard(!field.readOnly)
    .modifier(FieldShake(kind: shakeKind ?? .inputError, trigger: shakes))
    #if os(iOS)
    .background {
      if isPassword && !field.readOnly { KeyboardHolder(probe: probe).focusable(false).accessibilityHidden(true) }
    }
    #endif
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
        .accessibilityValue(TTextField.spokenValue(shownValue, error: isError, ui: ts.messages.ui))
        .accessibilityHint(helpText ?? "")
    } else {
      editor(helpText: helpText)
    }
  }

  @ViewBuilder
  private func editor(helpText: String?) -> some View {
    // 자리표시가 없을 때 nil 을 넘기면 SwiftUI 가 이름(label)을 자리표시로 그린다 — 웹처럼 비워 둔다
    let prompt = Text(field.placeholder ?? "").foregroundStyle(isSearch ? ts.colors.textMuted : ts.colors.textSubtle)
    let ui = ts.messages.ui
    let secure = isPassword && !revealedPassword
    Group {
      if secure {
        SecureField(field.label, text: $display, prompt: prompt)
      } else if isArea {
        TextField(field.label, text: $display, prompt: prompt, axis: .vertical)
          .lineLimit(field.rows...field.maxRows)
          .accessibilityValue(TTextField.spokenValue(display, error: isError, ui: ui))
      } else {
        TextField(field.label, text: $display, prompt: prompt)
          .accessibilityValue(TTextField.spokenValue(display, error: isError, ui: ui))
      }
    }
    .modifier(InputText(ja: isJa))
    .focused($focused)
    .keyboardType(keyboardType)
    .textContentType(field.contentType ?? (isPassword ? .password : nil))
    .modifier(AutocapitalizationOff(off: TTextField.disablesAutocapitalization(variant: field.variant, masked: field.mask != nil, contentType: field.contentType, keyboard: keyboardType)))
    .modifier(AutocorrectionOff(off: TTextField.disablesAutocorrection(variant: field.variant, masked: field.mask != nil, contentType: field.contentType, keyboard: keyboardType)))
    .submitLabel(field.submitLabel ?? (field.onNext != nil && !isArea ? .next : isJa ? .done : isSearch ? .search : .return))
    .onSubmit { submit() }
    #if os(iOS)
    .modifier(KeyboardBar(shown: focused && TTextField.needsDoneBar(keyboard: keyboardType, multiline: isArea), onNext: field.onNext == nil ? nil : { submit(fromBar: true) }) { focused = false })
    #endif
    .frame(maxWidth: .infinity, alignment: .leading)
    // prompt 를 주면 SwiftUI 는 이름을 읽기 이름으로 쓰지 않는다 — 직접 단다. 오류는 값에(가린 칸은 이름에)
    .accessibilityLabel(secure ? TTextField.spokenLabel(field.label, error: isError, ui: ui) : field.label)
    .accessibilityHint(helpText ?? "")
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
    .onAppear {
      // 입력 확인 창의 첫 칸만 — 창이 떠오른 뒤에 포커스를 가져간다
      guard !field.readOnly, dialogInput?.claimFirstFocus() == true else { return }
      DispatchQueue.main.asyncAfter(deadline: .now() + TenseigoDuration.base) {
        if dialogInput?.focusTaken != true { focused = true }
      }
    }
  }

  /// 보기 · 가리기 — 칸이 SecureField ↔ TextField 로 바뀌어도 키보드 · 입력 · 커서가 이어지게.
  /// 편집 중이면 붙잡이가 첫 응답자를 먼저 받아 두고(키보드가 그대로), 새 칸이 뜨면 초점을 돌려받아 커서를 옛 자리로 되돌린다
  /// 편집 중이 아니면 보기만 바꾼다 — 초점을 잡으면 단추 하나에 키보드가 올라온다.
  /// 앞 바꾸기가 끝나기 전(초점이 아직 돌아오지 않음)에 다시 누른 것도 편집 중으로 본다
  private func toggleReveal() {
    let next = !revealedPassword
    guard focused || swapping else {
      revealedPassword = next
      return
    }
    swapping = true
    swapGen += 1
    let gen = swapGen
    #if os(iOS)
    // 앞 바꾸기에서 붙잡이가 이미 쥐고 있으면 그대로 둔다(hold 가 false)
    probe.hold(secure: !next, keyboard: keyboardType, contentType: field.contentType ?? .password)
    #endif
    revealedPassword = next
    // 새 칸이 그려진 다음 차례에 초점을 돌려준다
    DispatchQueue.main.async { focused = true }
    // 안전망 — 초점이 끝내 돌아오지 않았으면 갈아 끼우기를 끝내고 붙잡이를 놓는다(보통은 초점이 돌아올 때 onChange 가 먼저 끝낸다)
    Task {
      try? await Task.sleep(for: .seconds(TenseigoDuration.slow))
      // 그 사이 다시 눌렀으면 정리는 마지막 차례의 몫
      guard gen == swapGen else { return }
      swapping = false
      #if os(iOS)
      probe.releaseHolder()
      #endif
      // 초점이 끝내 돌아오지 않았으면 칸을 떠난 것 — onChange(of: focused) 가 swapping 때문에 건너뛴 떠남 처리를 여기서
      if !focused {
        capsOn = false
        if isPassword { revealedPassword = false }
      }
    }
  }

  // MARK: 편집

  /// 편집을 시작한 UIKit 칸을 붙잡는다 — 포커스가 이 칸에 왔고 그 칸이 정말 입력을 받는 중일 때만(다른 칸을 붙잡지 않게)
  private func capture(_ note: Notification) {
    guard let f = note.object as? (UIView & UITextInput) else { return }
    #if os(iOS)
    // 붙잡이도 편집 시작을 알린다 — 그걸 붙잡으면 진짜 새 칸에서 커서 복원 · 글 다시 넣기를 건너뛴다
    guard f !== probe.holder else { return }
    #endif
    DispatchQueue.main.async {
      if focused, f.isFirstResponder {
        probe.field = f
        probe.wasComposing = f.markedTextRange != nil
        #if os(iOS)
        // 비밀번호 칸은 가림 · 보임 어느 쪽이든 예측 막대가 없게 — 자동 고침은 이미 끄고(AutocorrectionOff) 자동 채우기 종류도 같아 두 키보드 높이가 같다
        if isPassword, let t = f as? UITextField {
          t.spellCheckingType = .no
          t.inlinePredictionType = .no
        }
        probe.resumeAfterSwap(f)
        #endif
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

  /// 반환 키(여러 줄은 키보드 위 「다음」만) — onSubmit 다음에 onNext
  private func submit(fromBar: Bool = false) {
    switch TTextField.submitRoute(multiline: isArea, fromBar: fromBar, hasSubmit: field.onSubmit != nil, hasNext: field.onNext != nil, inDialog: dialogInput != nil, composing: probe.isComposing) {
    case .dialogSave:
      // 남은 로마자를 가나로 마무리해 값에 올린 뒤 저장
      if field.mask == nil { finishRomaji() }
      dialogInput?.submit()
      return
    case .ignore: return
    case .field: break
    }
    defer { field.onNext?() }
    if field.mask != nil {
      field.onSubmit?(value)
      return
    }
    field.onSubmit?(finishRomaji())
  }

  /// 로마자 칸이면 남은 로마자를 가나로 마무리해 값에 올린다 — 마무리한 글(로마자 칸이 아니면 지금 글)
  @discardableResult
  private func finishRomaji() -> String {
    let raw = display
    guard let romaji = field.romaji else { return raw }
    let v = RomajiKana.finish(raw, katakana: romaji == .katakana)
    field.onRomajiInput?(raw, v)
    if v != raw {
      probe.settled = v
      display = v
      push(v)
      field.onSettle?(v)
    }
    return v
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

#if os(iOS)
/// 비밀번호 보기를 바꾸는 동안 첫 응답자를 맡는 보이지 않는 칸 — 크기 0 · 누를 수 없고 읽지 않는다
private struct KeyboardHolder: UIViewRepresentable {
  let probe: EditProbe

  func makeUIView(context: Context) -> HolderField {
    let f = HolderField(frame: .zero)
    f.autocorrectionType = .no
    f.spellCheckingType = .no
    f.inlinePredictionType = .no
    f.autocapitalizationType = .none
    f.isAccessibilityElement = false
    f.accessibilityElementsHidden = true
    f.tintColor = .clear
    f.textColor = .clear
    probe.holder = f
    return f
  }

  func updateUIView(_ f: HolderField, context: Context) {
    probe.holder = f
  }

  func sizeThatFits(_ proposal: ProposedViewSize, uiView: HolderField, context: Context) -> CGSize? { .zero }
}

/// 붙잡이 칸 — 붙잡는 순간(hold)에만 첫 응답자가 될 수 있다.
/// 그 밖에는 앱이 바깥 .focused(…, equals:) 로 비밀번호 칸을 고를 때 SwiftUI 가 이 숨은 칸에 초점을 주어 키보드만 뜨고 칸은 비어 있었다
final class HolderField: UITextField {
  var accepting = false
  override var canBecomeFirstResponder: Bool { accepting && super.canBecomeFirstResponder }
}
#endif

/// 키보드 위 막대 — 「완료」(키보드 닫기)와 고를 때만 「취소」. 이 칸에 포커스가 있을 때만 건다 —
/// 키보드 막대는 화면에 있는 모든 칸의 것이 한데 모여, 늘 걸어 두면 칸 수만큼 「완료」가 겹친다. 화면 키보드가 없는 맥에서는 아무것도 걸지 않는다
struct KeyboardBar: ViewModifier {
  let shown: Bool
  let onCancel: (() -> Void)?
  /// 주면 「완료」 대신 「다음」 — 다음 칸으로 초점을 넘긴다
  let onNext: (() -> Void)?
  let onDone: () -> Void
  @Environment(\.tenseigo) private var ts

  init(shown: Bool, onCancel: (() -> Void)? = nil, onNext: (() -> Void)? = nil, onDone: @escaping () -> Void) {
    self.shown = shown
    self.onCancel = onCancel
    self.onNext = onNext
    self.onDone = onDone
  }

  func body(content: Content) -> some View {
    #if os(iOS)
    let t = ts.messages.ui
    content.toolbar {
      if shown {
        ToolbarItemGroup(placement: .keyboard) {
          if let onCancel {
            Button(action: onCancel) { Text(t.cancel).tenseigoText(ts.type.body).foregroundStyle(ts.colors.accentStrong) }
          }
          Spacer()
          Button(action: onNext ?? onDone) { Text(onNext == nil ? t.keyboardDone : t.keyboardNext).tenseigoText(ts.type.body, weight: .semibold).foregroundStyle(ts.colors.accentStrong) }
        }
      }
    }
    #else
    content
    #endif
  }
}

/// 첫 글자 대문자 끄기 — 끌 때만 건다. nil 을 걸면 바깥에서 건 값까지 덮는다
private struct AutocapitalizationOff: ViewModifier {
  let off: Bool

  func body(content: Content) -> some View {
    if off { content.textInputAutocapitalization(.never) } else { content }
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
    TFieldFrame(field.label, hideLabel: field.hideLabel, status: field.status, result: nil, help: field.help, aside: nil, reserveHelp: field.reserveHelp, disabled: !isEnabled, describesItself: true, content: cells(digits), announces: focused)
      .onChange(of: field.status) { old, now in
        if now == .error, old != .error, !ts.reduceMotion { shakes += 1 }
      }
      .tenseigoHaptic(.success, trigger: digits.count == field.length) { old, new in !old && new }
      .onChange(of: draft) { _, raw in typed(raw) }
      // 읽기 전용 — VoiceOver · Tab 으로 숨은 칸에 와도 숫자판을 올리지 않는다
      .onChange(of: focused) { _, now in if now, field.readOnly { focused = false } }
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
            // 웹 minmax(0, --otp-cell-width) — 칸은 48 까지만 넓어지고 좁은 화면에선 줄어든다. 넓은 화면(아이패드)에서 남는 폭은 오른쪽에 둔다
            .frame(minWidth: 0, maxWidth: TenseigoComponent.Otp.cellWidth)
            .modifier(FieldBox(status: field.status, readOnly: field.readOnly, focused: focused && i == at, round: false))
            .overlay {
              // 찬 칸은 테두리를 조금 진하게(웹 inset-ring-text-muted)
              if !c.isEmpty, field.status == .default, !(focused && i == at), isEnabled, !field.readOnly {
                RoundedRectangle(cornerRadius: ts.density == .admin ? TenseigoRadius.sm : TenseigoRadius.md).strokeBorder(ts.colors.textMuted, lineWidth: 1)
              }
            }
        }
      }
      .frame(maxWidth: .infinity, alignment: .leading)
      .accessibilityHidden(true)
      // 그림은 누름을 받지 않는다 — 위의 숨은 칸이 받아 길게 눌러 붙여넣기도 된다
      .allowsHitTesting(false)
      // 숨은 칸 — prompt 를 비우지 않으면 SwiftUI 가 이름을 자리표시로 첫 칸 위에 그린다
      TextField(field.label, text: $draft, prompt: Text(verbatim: ""))
        .keyboardType(.numberPad)
        .textContentType(.oneTimeCode)
        .focused($focused)
        .modifier(KeyboardBar(shown: focused) { focused = false })
        .foregroundStyle(.clear)
        .tint(.clear)
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        // 읽기 전용은 눌러도 숫자판이 뜨지 않게 — 끄지(.disabled) 않고 누름만 막아 읽기 프로그램이 흐리게 읽지 않게
        .allowsHitTesting(!field.readOnly)
        .accessibilityLabel(field.label)
        .accessibilityValue(TTextField.spokenValue(draft, error: field.status == .error, ui: ts.messages.ui))
        .accessibilityHint(field.help ?? "")
    }
    .modifier(FieldShake(kind: .inputError, trigger: shakes))
    .tenseigoKeepsKeyboard(!field.readOnly)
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
  /// 반환 키 · 키보드 위 「다음」을 누가 받나
  enum SubmitRoute: Equatable {
    /// 입력 확인 창의 저장
    case dialogSave
    /// 칸의 onSubmit · onNext
    case field
    /// 아무것도 하지 않는다
    case ignore
  }

  /// 입력 확인 창 안의 한 줄 칸이 따로 할 일이 없으면 창의 저장(조합 중이면 무시 — 조합 확정 Return 이다).
  /// 그 밖에는 onSubmit · onNext 가 있을 때만 — 여러 줄 칸은 반환 키가 줄바꿈이라 키보드 위 막대에서만
  nonisolated static func submitRoute(multiline: Bool, fromBar: Bool, hasSubmit: Bool, hasNext: Bool, inDialog: Bool, composing: Bool) -> SubmitRoute {
    if !multiline, !fromBar, !hasSubmit, !hasNext, inDialog { return composing ? .ignore : .dialogSave }
    guard !multiline || fromBar, hasSubmit || hasNext else { return .ignore }
    return .field
  }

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
