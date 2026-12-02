import SwiftUI

/// 답변 예시 칩을 누를 때 — fill 칸에 채운다(고쳐서 보냄) · send 바로 보낸다
public enum TChatComposerPickMode: Sendable, CaseIterable {
  case fill, send
}

/// AI 회화 연습의 입력 줄 — 위에 답변 예시 칩, 아래에 [마이크] [여러 줄 칸] [보내기]. 칸은 한 줄에서 maxRows 까지 자란다.
/// 보내기 버튼으로 보내고(줄바꿈은 키보드의 Return), 비어 있으면 보내기가 꺼진다. 화면 아래에 둘 때는 `.safeAreaInset(edge: .bottom)` 에 넣는다.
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
  private let disabled: Bool
  private let onPick: ((String) -> Void)?
  private let onSend: (String) -> Void
  private let mic: Mic
  @FocusState private var focused: Bool
  @Environment(\.tenseigo) private var ts

  /// `onSend` 는 앞뒤 공백을 뺀 글로 부른다 — 보낸 뒤 칸은 비워진다. `mic` 은 칸 앞 자리(보통 마이크 버튼). `lang` 은 입력 언어(일본어면 자동 고침을 끈다).
  /// `suggestionsLabel` 은 칩 묶음의 읽어 주는 이름(기본 「답변 예시」)
  public init(text: Binding<String>, label: String? = nil, placeholder: String? = nil, sendLabel: String? = nil, suggestions: [String] = [], suggestionsLabel: String? = nil, pickMode: PickMode = .fill, lang: TenseigoLanguage = .ja, maxRows: Int = 5, disabled: Bool = false, onPick: ((String) -> Void)? = nil, onSend: @escaping (String) -> Void, @ViewBuilder mic: () -> Mic = { EmptyView() }) {
    _text = text
    self.label = label
    self.placeholder = placeholder
    self.sendLabel = sendLabel
    self.suggestions = suggestions
    self.suggestionsLabel = suggestionsLabel
    self.pickMode = pickMode
    self.lang = lang
    self.maxRows = Swift.max(1, maxRows)
    self.disabled = disabled
    self.onPick = onPick
    self.onSend = onSend
    self.mic = mic()
  }

  public var body: some View {
    let t = ts.messages.ui
    let ready = Self.canSend(text) && !disabled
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
        .accessibilityElement(children: .contain)
        .accessibilityLabel(suggestionsLabel ?? t.composerSuggestions)
        .disabled(disabled)
      }
      HStack(alignment: .bottom, spacing: TenseigoSpace.s2) {
        mic
        // hako-debt: 하드웨어 키보드 Return 으로 보내기(웹 Enter)가 없다 — TextField 가 Return 을 먼저 먹어 onKeyPress 로는 못 받고, 입력기 조합 중 Return 을 가르려면 UITextView 의 markedTextRange 를 봐야 한다. iPad 키보드 사용자 요청이 오면 UITextView 감싸기로
        TextField(label ?? t.composerLabel, text: $text, prompt: Text(placeholder ?? "").foregroundStyle(ts.colors.textSubtle), axis: .vertical)
          .accessibilityLabel(label ?? t.composerLabel)
          .lineLimit(1...maxRows)
          .modifier(ComposerText(lang: lang))
          .focused($focused)
          .autocorrectionDisabled(lang == .ja)
          .padding(.horizontal, TenseigoComponent.TextField.paddingX(ts.density))
          .padding(.vertical, TenseigoSpace.s3)
          .modifier(FieldBox(focused: focused, autoHeight: true))
          .disabled(disabled)
        TIconButton(sendLabel ?? t.composerSend, icon: .arrowUp, variant: .filled, size: .lg) { send(text) }
          .disabled(!ready)
      }
    }
    .padding(TenseigoSpace.s3)
    .background(ts.colors.bg)
    // 보내기 · 제안 칩 · 마이크를 눌러도 키보드가 그대로 — 이어서 친다
    .tenseigoKeepsKeyboard(!disabled)
  }

  /// fill 은 고름을 칸 글에서 끌어낸다(칸 글이 그 예시와 같을 때만 고른 모양) · send 는 고름 없는 행동 칩
  @ViewBuilder private func chip(_ s: String) -> some View {
    if pickMode == .fill {
      TChip(s, selected: Binding(get: { Self.chipSelected(text: text, suggestion: s) }, set: { _ in pick(s) }))
    } else {
      TChip(s, toggle: false) { pick(s) }
    }
  }

  private func send(_ s: String) {
    guard Self.canSend(s), !disabled else { return }
    onSend(s.trimmingCharacters(in: .whitespacesAndNewlines))
    if s == text { text = "" }
    focused = true
  }

  private func pick(_ s: String) {
    onPick?(s)
    if pickMode == .send { return send(s) }
    text = s
    focused = true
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
