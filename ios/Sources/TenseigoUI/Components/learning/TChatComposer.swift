import SwiftUI
#if canImport(GameController)
import GameController
#endif

/// 답변 예시 칩을 누를 때 — fill 칸에 채운다(고쳐서 보냄) · send 바로 보낸다
public enum TChatComposerPickMode: Sendable, CaseIterable {
  case fill, send
}

/// AI 회화 연습의 입력 줄 — 위에 답변 예시 칩, 아래에 [마이크] [여러 줄 칸] [보내기]. 칸은 한 줄에서 maxRows 까지 자란다.
/// 보내기 버튼으로 보내고(줄바꿈은 화면 키보드의 Return), 비어 있으면 보내기가 꺼진다. 하드웨어 키보드는 Return 이 보내기, Shift+Return 이 줄바꿈(웹 Enter 와 같다 — 입력기 조합 중 Return 은 조합 확정).
/// 화면 아래에 둘 때는 `.safeAreaInset(edge: .bottom)` 에 넣는다 — 바탕이 홈 표시줄 아래까지 깔린다.
public struct TChatComposer<Mic: View>: View {
  public typealias PickMode = TChatComposerPickMode

  @Binding private var text: String
  private let label: String?
  private let placeholder: String?
  private let sendLabel: String?
  private let suggestions: [String]
  private let suggestionsLabel: String?
  private let pickMode: PickMode
  private let lang: TenseigoLanguage
  private let maxRows: Int
  private let autoFocus: Bool
  private let external: FocusState<Bool>.Binding?
  private let disabled: Bool
  private let sendDisabled: Bool
  private let onPick: ((String) -> Void)?
  private let onSend: (String) -> Void
  private let mic: Mic
  @State private var probe = EditProbe()
  @FocusState private var own: Bool
  /// autoFocus 를 이미 시도했나 — 다른 화면에서 돌아올 때마다 키보드를 다시 올리지 않게(웹은 처음 붙을 때만)
  @State private var autoFocused = false
  @Environment(\.tenseigo) private var ts

  /// `onSend` 는 앞뒤 공백을 뺀 글로 부른다 — 보낸 뒤 칸은 비워진다. `mic` 은 칸 앞 자리(보통 마이크 버튼). `lang` 은 입력 언어(일본어면 자동 고침을 끈다).
  /// `suggestionsLabel` 은 칩 묶음의 읽어 주는 이름(기본 「답변 예시」). `disabled` 는 칸 · 칩까지 끄고, `sendDisabled` 는 보내기만 끈다 —
  /// 상대가 답하는 동안 이어서 칠 수 있게(칸을 끄면 매 턴 키보드가 내려간다).
  /// `autoFocus` 는 처음 뜰 때(그리고 disabled 가 풀릴 때) 포커스가 아무 데도 없으면 칸에 커서를 둔다 — 다른 칸의 포커스는 빼앗지 않는다. 키보드가 화면을 가리는 아이폰에서는 앱이 끈다.
  /// `focused` 는 앱이 칸에 포커스를 주고 읽는 자리(`@FocusState`)
  public init(text: Binding<String>, label: String? = nil, placeholder: String? = nil, sendLabel: String? = nil, suggestions: [String] = [], suggestionsLabel: String? = nil, pickMode: PickMode = .fill, lang: TenseigoLanguage = .ja, maxRows: Int = 5, autoFocus: Bool = false, focused: FocusState<Bool>.Binding? = nil, disabled: Bool = false, sendDisabled: Bool = false, onPick: ((String) -> Void)? = nil, onSend: @escaping (String) -> Void, @ViewBuilder mic: () -> Mic = { EmptyView() }) {
    _text = text
    self.label = label
    self.placeholder = placeholder
    self.sendLabel = sendLabel
    self.suggestions = suggestions
    self.suggestionsLabel = suggestionsLabel
    self.pickMode = pickMode
    self.lang = lang
    self.maxRows = Swift.max(1, maxRows)
    self.autoFocus = autoFocus
    external = focused
    self.disabled = disabled
    self.sendDisabled = sendDisabled
    self.onPick = onPick
    self.onSend = onSend
    self.mic = mic()
  }

  public var body: some View {
    let t = ts.messages.ui
    let ready = Self.canSend(text) && !disabled && !sendDisabled
    let focused = focus.wrappedValue
    VStack(alignment: .leading, spacing: TenseigoSpace.s3) {
      if !suggestions.isEmpty {
        ScrollView(.horizontal, showsIndicators: false) {
          HStack(spacing: TenseigoSpace.s2) {
            ForEach(suggestions, id: \.self) { s in
              chip(s)
                .environment(\.locale, Locale(identifier: lang == .ja ? "ja_JP" : "ko_KR"))
            }
          }
        }
        // 바깥 화면(TAppScreen)의 끌어내려 키보드 내리기가 칩을 옆으로 굴릴 때 걸리지 않게
        .scrollDismissesKeyboard(.never)
        .accessibilityElement(children: .contain)
        .accessibilityLabel(suggestionsLabel ?? t.composerSuggestions)
        .disabled(disabled)
      }
      HStack(alignment: .bottom, spacing: TenseigoSpace.s2) {
        mic
        TextField(label ?? t.composerLabel, text: $text, prompt: Text(placeholder ?? "").foregroundStyle(ts.colors.textSubtle), axis: .vertical)
          .accessibilityLabel(label ?? t.composerLabel)
          .lineLimit(1...maxRows)
          .modifier(ComposerText(lang: lang))
          .focused(focus)
          .autocorrectionDisabled(lang == .ja)
          .watchesComposition(probe, focused: { focus.wrappedValue })
          .onChange(of: text) { old, now in returnTyped(old: old, now: now) }
          .padding(.horizontal, TenseigoComponent.TextField.paddingX(ts.density))
          .padding(.vertical, TenseigoSpace.s3)
          .modifier(FieldBox(focused: focused, autoHeight: true))
          .disabled(disabled)
        TIconButton(sendLabel ?? t.composerSend, icon: .arrowUp, variant: .filled, size: .lg) { send(text, typed: true) }
          .disabled(!ready)
      }
    }
    .padding(TenseigoSpace.s3)
    // 화면 아래(safeAreaInset)에 두면 홈 표시줄 자리까지 같은 바탕
    .background(ts.colors.bg.ignoresSafeArea(edges: .bottom))
    // 보내기 · 제안 칩 · 마이크를 눌러도 키보드가 그대로 — 이어서 친다
    .tenseigoKeepsKeyboard(!disabled)
    // 처음 붙을 때 · autoFocus 가 켜질 때 · disabled 가 풀릴 때(웹 effect [autoFocus, disabled])
    .onAppear {
      guard !autoFocused else { return }
      autoFocused = true
      claimFocus()
    }
    .onChange(of: autoFocus) { _, _ in claimFocus() }
    .onChange(of: disabled) { _, _ in claimFocus() }
  }

  /// 칸의 포커스 — 앱이 준 FocusState 가 있으면 그것에 바로 묶는다(두 값을 맞추면 처음 값 · 묶이지 않은 값이 새어 나간다)
  private var focus: FocusState<Bool>.Binding { external ?? $own }

  /// autoFocus — 켜져 있고 꺼지지 않았고 다른 입력칸에 포커스가 없을 때만 칸에 둔다(웹 shouldAutoFocus)
  private func claimFocus() {
    guard autoFocus, !disabled else { return }
    // 칸이 다시 켜진 다음 차례에 — 꺼진 칸은 포커스를 받지 않는다
    Task { @MainActor in
      if Self.shouldAutoFocus(disabled: disabled, otherFocused: FirstResponder.isOtherInput(than: probe.field)) { focus.wrappedValue = true }
    }
  }

  /// 칸에 커서를 둘 때인가 — 꺼지지 않았고 다른 칸 · 버튼에 포커스가 없을 때(웹 shouldAutoFocus)
  nonisolated static func shouldAutoFocus(disabled: Bool, otherFocused: Bool) -> Bool { !disabled && !otherFocused }

  /// fill 은 고름을 칸 글에서 끌어낸다(칸 글이 그 예시와 같을 때만 고른 모양) · send 는 고름 없는 행동 칩
  @ViewBuilder private func chip(_ s: String) -> some View {
    if pickMode == .fill {
      TChip(s, selected: Binding(get: { Self.chipSelected(text: text, suggestion: s) }, set: { _ in pick(s) }))
    } else {
      TChip(s, toggle: false) { pick(s) }
    }
  }

  /// `typed` 는 칸 글을 보낼 때 — 입력기 조합 중이면 먼저 확정한다(확정 전 가나가 나가거나, 비운 칸에 조합 글이 되살아나지 않게).
  /// 초점은 건드리지 않는다 — 키보드가 내려가 있던 사람에게 칩 하나로 키보드가 올라오지 않게
  private func send(_ raw: String, typed: Bool = false) {
    var s = raw
    #if os(iOS)
    if typed, probe.isComposing, let f = probe.field {
      f.unmarkText()
      probe.wasComposing = false
      s = (f as? UITextView)?.text ?? s
    }
    #endif
    guard Self.canSend(s), !disabled, !sendDisabled else { return }
    onSend(s.trimmingCharacters(in: .whitespacesAndNewlines))
    guard typed || s == text else { return }
    text = ""
    // 확정한 글이 다음 차례에 칸으로 돌아와도 다시 비운다
    DispatchQueue.main.async { if text == s { text = "" } }
  }

  private func pick(_ s: String) {
    onPick?(s)
    if pickMode == .send { return send(s) }
    text = s
  }

  /// 하드웨어 키보드의 Return — 줄바꿈 하나가 들어왔으면 지우고 보낸다(Shift+Return · 화면 키보드 · 조합 확정은 그대로)
  private func returnTyped(old: String, now: String) {
    // 줄바꿈이 들어왔을 때만 키보드 상태를 읽는다(글자마다 읽지 않게)
    guard TextEdits.insertedNewline(old: old, now: now),
          Self.returnSends(old: old, now: now, composing: probe.isComposing, hardwareReturn: Self.hardwareReturnSends) else { return }
    text = old
    send(old, typed: true)
  }

  // hako-debt: 하드웨어 키보드 실기로 확인하지 못했다 — GCKeyboard 가 키 상태를 못 주면(앱이 비활성 등) Return 이 줄바꿈으로 남는다. 실기 보고가 오면 UITextView 의 pressesBegan 으로
  /// 하드웨어 키보드가 붙어 있고 Shift 를 누르지 않았나
  private static var hardwareReturnSends: Bool {
    #if canImport(GameController)
    guard let keys = GCKeyboard.coalesced?.keyboardInput else { return false }
    let shift = (keys.button(forKeyCode: .leftShift)?.isPressed ?? false) || (keys.button(forKeyCode: .rightShift)?.isPressed ?? false)
    return !shift
    #else
    return false
    #endif
  }

  /// 칸 글이 바뀐 것이 「보내기 Return」인가 — 줄바꿈 하나가 들어왔고, 조합 확정이 아니고, 하드웨어 Return(Shift 없이)일 때만
  nonisolated static func returnSends(old: String, now: String, composing: Bool, hardwareReturn: Bool) -> Bool {
    TextEdits.insertedNewline(old: old, now: now) && !composing && hardwareReturn
  }

  /// fill 칩의 고른 모양 — 칸 글이 그 예시와 같을 때(웹 `selected={value === s}`)
  nonisolated static func chipSelected(text: String, suggestion: String) -> Bool { text == suggestion }

  /// 공백만 있으면 보낼 수 없다(웹 `canSend`)
  nonisolated static func canSend(_ s: String) -> Bool { !s.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty }
}

private struct ComposerText: ViewModifier {
  let lang: TenseigoLanguage
  @Environment(\.tenseigo) private var ts

  func body(content: Content) -> some View {
    content.tenseigoText(ts.type.body, family: lang == .ja ? .jp : .sans)
  }
}

/// 지금 포커스(first responder)가 다른 곳에 있나 — autoFocus 가 앱 · 다른 칸의 포커스를 빼앗지 않게
@MainActor
enum FirstResponder {
  fileprivate static weak var found: UIResponder?

  /// 다른 입력칸이 포커스를 갖고 있나 — 하드웨어 키보드 때문에 화면 · 창이 first responder 인 것은 「다른 칸」이 아니다
  static func isOtherInput(than field: UIResponder?) -> Bool {
    found = nil
    // 대상 없이 보낸 동작은 first responder 가 먼저 받는다 — 지금 포커스를 찾는 공개 API 길
    UIApplication.shared.sendAction(#selector(UIResponder.tenseigoCaptureFirstResponder), to: nil, from: nil, for: nil)
    guard let found else { return false }
    return otherInput(isTextInput: found is UITextInput, isField: found === field)
  }

  /// first responder 가 이 칸이 아닌 입력칸인가
  nonisolated static func otherInput(isTextInput: Bool, isField: Bool) -> Bool { isTextInput && !isField }
}

extension UIResponder {
  @objc fileprivate func tenseigoCaptureFirstResponder() { FirstResponder.found = self }
}
