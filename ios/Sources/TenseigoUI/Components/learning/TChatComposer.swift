import SwiftUI
#if canImport(GameController)
import GameController
#endif

/// 답변 예시 칩을 누를 때 — fill 칸에 채운다(고쳐서 보냄) · send 바로 보낸다
public enum TChatComposerPickMode: Sendable, CaseIterable {
  case fill, send
}

/// default 칸만 테두리 상자이고 마이크 · 보내기는 밖 · box 테두리 상자 하나가 앞 도구 · 칸 · 마이크와 뒤 도구 · 주 버튼을 모두 품는다
public enum TChatComposerVariant: Sendable, CaseIterable {
  case `default`, box
}

/// 보낸 뒤 칸에 커서를 다시 둘지 — always 늘 · never 칸에 있던 커서를 빼 키보드를 내림 · auto Mac 이나 하드웨어 키보드를 쓸 때만 둠(웹 true · false · 'auto')
public enum TChatComposerRefocus: Sendable, CaseIterable {
  case always, never, auto
}

/// 보내기 직전 포커스가 있던 곳 — 보낸 뒤 포커스를 어디로 둘지 정한다
enum ComposerSendOrigin: Sendable {
  case field, action, chip, elsewhere
}

/// 보낸 뒤 할 일 — 그대로 · 칸으로 · 칸에서 빼기
enum ComposerFocusMove: Sendable {
  case stay, field, release
}

/// 주 버튼이 지금 할 일 — 보내기 · 음성 모드 시작 · 답변 정지
enum ComposerAction: Sendable, CaseIterable {
  case send, voice, stop
}

/// AI 회화 연습의 입력 줄 — 위에 답변 예시 칩, 아래에 [마이크] [여러 줄 칸] [보내기]. 칸은 한 줄에서 maxRows 까지 자란다.
/// 보내기 버튼으로 보내고(줄바꿈은 화면 키보드의 Return), 비어 있으면 보내기가 꺼진다. 하드웨어 키보드는 Return 이 보내기, Shift+Return 이 줄바꿈(웹 Enter 와 같다 — 입력기 조합 중 Return 은 조합 확정).
/// 화면 아래에 둘 때는 `.safeAreaInset(edge: .bottom)` 에 넣는다 — 바탕이 홈 표시줄 아래까지 깔린다.
/// `variant: .box` 는 상자 하나가 [앞 도구] [칸] [마이크 · 뒤 도구] [주 버튼] 을 품고, 글이 줄을 바꾸거나 도구가 넘치면 위 칸 / 아래 도구 줄로 나뉜다.
public struct TChatComposer<Mic: View>: View {
  public typealias PickMode = TChatComposerPickMode
  public typealias Variant = TChatComposerVariant
  public typealias Refocus = TChatComposerRefocus

  @Binding private var text: String
  private let variant: Variant
  private let label: String?
  private let placeholder: String?
  private let sendLabel: String?
  private let voiceModeLabel: String?
  private let stopLabel: String?
  private let suggestions: [String]
  private let suggestionsLabel: String?
  private let wrapSuggestions: Bool
  private let pickMode: PickMode
  private let lang: TenseigoLanguage
  private let maxRows: Int
  private let autoFocus: Bool
  private let external: FocusState<Bool>.Binding?
  private let refocusOnSend: Refocus
  private let disabled: Bool
  private let sendDisabled: Bool
  private let responding: Bool
  private let onPick: ((String) -> Void)?
  private let onVoiceMode: (() -> Void)?
  private let onStop: (() -> Void)?
  private let onSend: (String) -> Void
  private let mic: Mic
  private let leading: AnyView?
  private let trailing: AnyView?
  @State private var probe = EditProbe()
  @FocusState private var own: Bool
  /// autoFocus 를 이미 시도했나 — 다른 화면에서 돌아올 때마다 키보드를 다시 올리지 않게(웹은 처음 붙을 때만)
  @State private var autoFocused = false
  /// 주 버튼의 키보드 포커스 — 꺼지는 상태로 바뀌면 칸으로 옮긴다
  @FocusState private var actionFocused: Bool
  /// 키보드로 옮겨 간 칩 — 손가락으로 누른 칩은 포커스를 가져가지 않는다
  @FocusState private var chipFocused: String?
  /// box 의 두 줄 모양과 그 판정에 쓰는 잰 값(상자 안쪽 폭 · 앞 도구 폭 · 뒤 묶음 폭 · 칸 높이 · 상자 높이)
  @State private var stacked = false
  @State private var inner: CGFloat = 0
  @State private var leadWidth: CGFloat = 0
  @State private var tailWidth: CGFloat = 0
  @State private var fieldHeight: CGFloat = 0
  @State private var boxHeight: CGFloat = 0
  /// 처음 잰 값으로 모양을 정한 뒤 — 그 뒤의 바뀜만 스프링으로
  @State private var settled = false
  @Environment(\.tenseigo) private var ts
  @Environment(\.dynamicTypeSize) private var dynamicTypeSize

  /// `onSend` 는 앞뒤 공백을 뺀 글로 부른다 — 보낸 뒤 칸은 비워진다. `mic` 은 칸 앞 자리(보통 마이크 버튼, box 에서는 뒤 도구 맨 앞). `lang` 은 입력 언어(일본어면 자동 고침을 끈다).
  /// `suggestionsLabel` 은 칩 묶음의 읽어 주는 이름(기본 「답변 예시」). `wrapSuggestions` 는 칩 줄을 옆으로 밀지 않고 줄을 바꿔 감는다 — 줄보다 긴 칩은 말줄임(…)으로 자른다.
  /// `disabled` 는 칸 · 칩까지 끄고, `sendDisabled` 는 보내기만 끈다 —
  /// 상대가 답하는 동안 이어서 칠 수 있게(칸을 끄면 매 턴 키보드가 내려간다).
  /// `autoFocus` 는 처음 뜰 때(그리고 disabled 가 풀릴 때) 포커스가 아무 데도 없으면 칸에 커서를 둔다 — 다른 칸의 포커스는 빼앗지 않는다. 키보드가 화면을 가리는 아이폰에서는 앱이 끈다.
  /// `focused` 는 앱이 칸에 포커스를 주고 읽는 자리(`@FocusState`).
  /// `refocusOnSend` 는 보낸 뒤 칸에 커서를 다시 둘지 — `.never` 면 칸에 있던 커서를 빼 키보드를 내려 상대의 답이 보이게, `.auto` 면 Mac 이나 하드웨어 키보드를 쓸 때만 둔다.
  /// 키보드로 주 버튼 · 칩을 눌러 보냈으면 어느 값이든 칸으로 돌아가고, 앱이 onSend 에서 포커스를 옮겼으면 그대로 둔다. 꺼졌던 칸이 다시 켜질 때의 autoFocus 도 이 값을 따른다.
  /// `onVoiceMode` 를 주면 칸이 비어 있을 때 주 버튼이 「음성 모드 시작」이 된다. `responding` 은 상대가 답하는 중 — 보내지 않고(Return · 주 버튼 · 바로 보내는 칩),
  /// `onStop` 이 있으면 주 버튼이 「답변 정지」가 된다. 칸은 켜 둔다. `leading` · `trailing` 은 box 의 칸 앞 · 뒤 도구 자리(default 에서는 그리지 않는다)
  public init<Leading: View, Trailing: View>(
    text: Binding<String>,
    variant: Variant = .default,
    label: String? = nil,
    placeholder: String? = nil,
    sendLabel: String? = nil,
    voiceModeLabel: String? = nil,
    stopLabel: String? = nil,
    suggestions: [String] = [],
    suggestionsLabel: String? = nil,
    wrapSuggestions: Bool = false,
    pickMode: PickMode = .fill,
    lang: TenseigoLanguage = .ja,
    maxRows: Int = 5,
    autoFocus: Bool = false,
    focused: FocusState<Bool>.Binding? = nil,
    refocusOnSend: Refocus = .always,
    disabled: Bool = false,
    sendDisabled: Bool = false,
    responding: Bool = false,
    onPick: ((String) -> Void)? = nil,
    onVoiceMode: (() -> Void)? = nil,
    onStop: (() -> Void)? = nil,
    onSend: @escaping (String) -> Void,
    @ViewBuilder mic: () -> Mic = { EmptyView() },
    @ViewBuilder leading: () -> Leading = { EmptyView() },
    @ViewBuilder trailing: () -> Trailing = { EmptyView() }
  ) {
    _text = text
    self.variant = variant
    self.label = label
    self.placeholder = placeholder
    self.sendLabel = sendLabel
    self.voiceModeLabel = voiceModeLabel
    self.stopLabel = stopLabel
    self.suggestions = suggestions
    self.suggestionsLabel = suggestionsLabel
    self.wrapSuggestions = wrapSuggestions
    self.pickMode = pickMode
    self.lang = lang
    self.maxRows = Swift.max(1, maxRows)
    self.autoFocus = autoFocus
    external = focused
    self.refocusOnSend = refocusOnSend
    self.disabled = disabled
    self.sendDisabled = sendDisabled
    self.responding = responding
    self.onPick = onPick
    self.onVoiceMode = onVoiceMode
    self.onStop = onStop
    self.onSend = onSend
    self.mic = mic()
    // 빈 자리는 상자 안에 간격을 만들지 않게 아예 두지 않는다
    self.leading = Leading.self == EmptyView.self ? nil : AnyView(leading())
    self.trailing = Trailing.self == EmptyView.self ? nil : AnyView(trailing())
  }

  public var body: some View {
    let t = ts.messages.ui
    let st = mainAction
    let focused = focus.wrappedValue
    VStack(alignment: .leading, spacing: TenseigoSpace.s3) {
      if !suggestions.isEmpty {
        suggestionRow
        // 바깥 화면(TAppScreen)의 끌어내려 키보드 내리기가 칩을 옆으로 굴릴 때 걸리지 않게
        .scrollDismissesKeyboard(.never)
        .accessibilityElement(children: .contain)
        .accessibilityLabel(suggestionsLabel ?? t.composerSuggestions)
        .disabled(disabled)
      }
      if variant == .box {
        box(st, focused: focused)
      } else {
        HStack(alignment: .bottom, spacing: TenseigoSpace.s2) {
          mic
          field
            .padding(.horizontal, TenseigoComponent.TextField.paddingX(ts.density))
            .padding(.vertical, TenseigoSpace.s3)
            .modifier(FieldBox(focused: focused, autoHeight: true))
            .disabled(disabled)
          mainButton(st, size: .lg)
        }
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
    // 다시 켜질 때 칸에 커서를 두는 것도 보낸 뒤처럼 — 칸에서 빼는 화면이면 키보드를 다시 올리지 않는다(웹 resolveRefocus)
    .onChange(of: disabled) { _, _ in if Self.keepsField(refocusOnSend, keyboardFirst: Self.keyboardFirst) { claimFocus() } }
    // 답하는 중이 시작 · 끝나 주 버튼이 저절로 바뀌면 새 이름을 읽어 준다
    .onChange(of: st.action) { old, now in
      if Self.announces(from: old, to: now) { AccessibilityNotification.Announcement(actionLabel(now)).post() }
    }
    // 주 버튼이 꺼질 때(정지 → 빈 칸의 보내기) 그 버튼에 있던 키보드 포커스는 칸으로 — 바뀌는 주 버튼에서만(보내서 꺼지는 것은 send 의 refocus 가 맡는다)
    .onChange(of: st.enabled) { _, now in
      if morph, !now, !disabled, actionFocused { focus.wrappedValue = true }
    }
  }

  /// 답변 예시 줄 — 기본은 옆으로 밀고 넘치면 더 있는 쪽 끝을 글자까지 닿게 넓게 흐린다(TScrollFog 가 곧 가로 ScrollView). 감을 때는 ScrollView 없이 줄을 바꾸고 줄보다 긴 칩은 말줄임
  @ViewBuilder private var suggestionRow: some View {
    if wrapSuggestions {
      TFlowLayout(spacing: TenseigoSpace.s2) { suggestionChips }
        .environment(\.tenseigoChipTruncates, true)
    } else {
      // hako-debt: 키보드로 칩을 옮겨 가면 시스템이 보이게만 밀어 끝 칩이 흐림 밑에 걸칠 수 있다(웹 scroll-padding 없음) — 키보드 사용 보고가 오면 포커스된 칩을 ScrollViewReader 로 가운데까지 민다
      TScrollFog(hideScrollbar: true, fade: .lg) {
        HStack(spacing: TenseigoSpace.s2) { suggestionChips }
      }
    }
  }

  private var suggestionChips: some View {
    ForEach(suggestions, id: \.self) { s in
      chip(s)
        .environment(\.locale, Locale(identifier: lang == .ja ? "ja_JP" : "ko_KR"))
    }
  }

  /// 여러 줄 칸 — 두 모양이 같은 칸을 쓴다
  private var field: some View {
    let t = ts.messages.ui
    return TextField(label ?? t.composerLabel, text: $text, prompt: Text(placeholder ?? "").foregroundStyle(ts.colors.textSubtle), axis: .vertical)
      .accessibilityLabel(label ?? t.composerLabel)
      // box 의 빈 칸은 한 줄 — 안내 글이 줄을 바꿔 한 줄 모양 안에서 칸만 높아지지 않게(웹 placeholder:truncate)
      .lineLimit(variant == .box && text.isEmpty ? 1...1 : 1...maxRows)
      .modifier(ComposerText(lang: lang))
      .focused(focus)
      .autocorrectionDisabled(lang == .ja)
      .watchesComposition(probe, focused: { focus.wrappedValue })
      .onChange(of: text) { old, now in
        returnTyped(old: old, now: now)
        restack()
      }
  }

  /// box — 테두리 상자 하나가 [앞 도구] [칸] [마이크 · 뒤 도구 · 주 버튼] 을 품는다. 두 줄에서도 같은 자식 셋을 옮겨 놓기만 해 칸의 입력기 조합 · 포커스가 끊기지 않는다
  private func box(_ st: (action: ComposerAction, enabled: Bool), focused: Bool) -> some View {
    ComposerBoxLayout(stacked: stacked, spacing: TenseigoSpace.s1) {
      if let leading {
        HStack(spacing: TenseigoSpace.s1) { leading }
          .onGeometryChange(for: CGFloat.self) { $0.size.width } action: { leadWidth = $0; restack() }
          .layoutValue(key: ComposerSlot.self, value: .leading)
      }
      field
        .onGeometryChange(for: CGFloat.self) { $0.size.height } action: { fieldHeight = $0; restack() }
        .foregroundStyle(disabled ? ts.colors.textSubtle : ts.colors.text)
        .padding(.horizontal, TenseigoSpace.s3)
        .padding(.vertical, TenseigoSpace.s2)
        .disabled(disabled)
        .layoutValue(key: ComposerSlot.self, value: .field)
      // 두 줄에서 남은 폭을 넘으면 그 안에서 줄을 바꿔 오른쪽 끝에 맞춘다
      TFlowLayout(spacing: TenseigoSpace.s1, alignment: .end) {
        mic
        if let trailing { trailing }
        mainButton(st, size: .md)
      }
      // hako-debt: 두 줄에서는 뒤 묶음이 줄을 바꿔 좁아질 수 있어 한 줄일 때만 잰다 — 두 줄인 동안 도구가 늘고 준 것은 한 줄로 돌아온 뒤에 반영된다
      .onGeometryChange(for: CGFloat.self) { $0.size.width } action: { if !stacked { tailWidth = $0; restack() } }
      // 자리 표시는 맨 바깥에 — 다른 수식어 안쪽에 두면 Layout 이 이 자식을 찾지 못해 상자가 0 폭으로 접힌다
      .layoutValue(key: ComposerSlot.self, value: .tail)
    }
    .onGeometryChange(for: CGFloat.self) { $0.size.width } action: { inner = $0; restack() }
    .padding(TenseigoSpace.s1)
    .onGeometryChange(for: CGFloat.self) { $0.size.height } action: { boxHeight = $0 }
    .contentShape(Rectangle())
    // 상자 여백을 눌러도 글자 칸으로(웹 focusFromGap · TTextField 와 같다)
    .onTapGesture { if !disabled { focus.wrappedValue = true } }
    // 상자 칠만 꺼진 모양으로 — 앞 · 뒤 도구 자리는 앱이 끈다(웹과 같다)
    .background {
      Color.clear
        .modifier(FieldBox(focused: focused, autoHeight: true, cornerRadius: Self.boxRadius(stacked: stacked, height: boxHeight)))
        .disabled(disabled)
    }
    .animation(ts.reduceMotion ? nil : ts.springs.gentle, value: stacked)
    // 처음 잰 값으로 모양이 정해질 때는 움직이지 않는다(웹도 첫 판정은 바로)
    .task { settled = true }
  }

  /// 주 버튼 — 상태가 바뀌어도, 앱이 onStop · onVoiceMode 를 넣었다 뺐다 해도 같은 버튼이라 포커스가 그 자리에 남는다.
  /// 바뀌지 않는 주 버튼(둘 다 없음)은 화살표 하나 — 아이콘 init 의 TIconButton 과 같은 그림
  private func mainButton(_ st: (action: ComposerAction, enabled: Bool), size: TIconButton.Size) -> some View {
    TIconButton(actionLabel(st.action), variant: .filled, size: size, action: { press(st.action) }) {
      if morph {
        actionGlyphs(st.action, size: size)
      } else {
        TIcon(.arrowUp, size: TIconButton.metrics(size).icon)
      }
    }
    .focused($actionFocused)
    .disabled(!st.enabled)
  }

  /// 세 아이콘을 한 칸에 겹쳐 두고 지금 것만 보인다 — 나가는 것은 작아지며 사라지고 들어오는 것은 커지며 나타난다. 동작 줄이기면 투명도만
  private func actionGlyphs(_ current: ComposerAction, size: TIconButton.Size) -> some View {
    let glyph: TIcon.Size = size == .lg ? .lg : .md
    let square: TIcon.Size = size == .lg ? .md : .sm
    return ZStack {
      ForEach(ComposerAction.allCases, id: \.self) { k in
        Group {
          switch k {
          case .send: TIcon(.arrowUp, size: glyph)
          case .voice: TIcon(.audioLines, size: glyph)
          case .stop:
            // 채운 네모 — 웹 Square fill=currentColor 와 같은 경로로 속을 채운다
            ZStack {
              IconFillShape(name: .square).fill(.foreground)
                .frame(width: square.points, height: square.points)
              TIcon(.square, size: square)
            }
          }
        }
        .opacity(k == current ? 1 : 0)
        .scaleEffect(k == current || ts.reduceMotion ? 1 : ComposerBox.hiddenIconScale)
      }
    }
    .animation(TenseigoEase.standard(TenseigoDuration.fast), value: current)
  }

  /// 주 버튼을 바꾸는가 — 음성 모드나 정지를 쓸 때만. 아니면 보내기 하나(전과 같은 그림)
  private var morph: Bool { onVoiceMode != nil || onStop != nil }

  /// 지금 주 버튼 — sendDisabled 는 보내기만 끈다
  private var mainAction: (action: ComposerAction, enabled: Bool) {
    let r = Self.action(text: text, disabled: disabled, responding: responding, canStop: onStop != nil, canVoice: onVoiceMode != nil)
    return (r.action, r.enabled && !(r.action == .send && sendDisabled))
  }

  private func actionLabel(_ action: ComposerAction) -> String {
    let t = ts.messages.ui
    return switch action {
    case .send: sendLabel ?? t.composerSend
    case .voice: voiceModeLabel ?? t.composerVoiceMode
    case .stop: stopLabel ?? t.composerStop
    }
  }

  private func press(_ action: ComposerAction) {
    switch action {
    case .send: send(text, typed: true, fromAction: true)
    case .voice: onVoiceMode?()
    case .stop: onStop?()
    }
  }

  /// box 를 두 줄로 둘지 잰 값으로 다시 정한다. 처음 정할 때는 움직이지 않는다
  private func restack() {
    guard variant == .box else { return }
    let line = TenseigoTextMetrics(ts.type.body, family: lang == .ja ? .jp : .sans, dynamicTypeSize: dynamicTypeSize).lineHeight
    let tools = Self.toolsWidth(leading: leading == nil ? 0 : leadWidth, tail: tailWidth, gap: TenseigoSpace.s1)
    let next = Self.nextStacked(stacked, empty: text.isEmpty, wraps: Self.wraps(fieldHeight: fieldHeight, lineHeight: line), crowded: Self.isCrowded(inner: inner, tools: tools))
    guard next != stacked else { return }
    withTransaction(\.disablesAnimations, !settled) { stacked = next }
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
      // 답하는 중에는 바로 보내는 칩도 보내지 않는다(채우는 칩은 그대로 — 다음 말을 미리 쓸 수 있게)
      TChip(s, toggle: false) { pick(s) }
        .focused($chipFocused, equals: s)
        .disabled(responding)
    }
  }

  /// `typed` 는 칸 글을 보낼 때 — 입력기 조합 중이면 먼저 확정한다(확정 전 가나가 나가거나, 비운 칸에 조합 글이 되살아나지 않게).
  /// 키보드가 내려가 있던 사람에게 칩 하나로 키보드를 올리지 않는다 — 보낸 뒤 포커스는 보내기 직전에 있던 곳으로 정한다(refocus).
  /// `fromAction` · `chip` 은 누른 주 버튼 · 칩 — 그 요소에 키보드 포커스가 있었을 때만 키보드로 누른 것으로 본다(웹 pressed.el.contains)
  private func send(_ raw: String, typed: Bool = false, fromAction: Bool = false, chip: String? = nil) {
    var s = raw
    #if os(iOS)
    if typed, probe.isComposing, let f = probe.field {
      f.unmarkText()
      probe.wasComposing = false
      s = (f as? UITextView)?.text ?? s
    }
    #endif
    guard Self.canSend(s), !disabled, !sendDisabled, !responding else { return }
    let origin = Self.origin(field: focus.wrappedValue, action: fromAction && actionFocused, chip: chip != nil && chipFocused == chip)
    onSend(s.trimmingCharacters(in: .whitespacesAndNewlines))
    refocus(from: origin)
    guard typed || s == text else { return }
    text = ""
    // 확정한 글이 다음 차례에 칸으로 돌아와도 다시 비운다
    DispatchQueue.main.async { if text == s { text = "" } }
  }

  /// 보낸 뒤 포커스 — onSend 가 옮긴 포커스가 걸린 다음 차례에 정한다. 칸으로 돌릴 때는 다른 입력칸이 포커스를 갖지 않았을 때만, 뺄 때는 칸에 아직 남아 있을 때만
  private func refocus(from origin: ComposerSendOrigin) {
    switch Self.focusMove(from: origin, keepsField: Self.keepsField(refocusOnSend, keyboardFirst: Self.keyboardFirst)) {
    case .stay: break
    case .field: Task { @MainActor in if !FirstResponder.isOtherInput(than: probe.field) { focus.wrappedValue = true } }
    case .release: Task { @MainActor in if focus.wrappedValue { focus.wrappedValue = false } }
    }
  }

  /// 보내기 직전 포커스가 있던 곳 — 칸이 먼저(손가락으로 누른 버튼 · 칩은 칸의 포커스를 가져가지 않는다)
  nonisolated static func origin(field: Bool, action: Bool, chip: Bool) -> ComposerSendOrigin {
    field ? .field : action ? .action : chip ? .chip : .elsewhere
  }

  /// 칸에 있던 커서는 값대로 두거나 빼고, 키보드로 누른 주 버튼 · 칩에서 보냈으면 늘 칸으로(꺼지는 버튼에 포커스가 남지 않게). 그 밖은 그대로(웹 sendOrigin)
  nonisolated static func focusMove(from origin: ComposerSendOrigin, keepsField: Bool) -> ComposerFocusMove {
    switch origin {
    case .field: keepsField ? .stay : .release
    case .action, .chip: .field
    case .elsewhere: .stay
    }
  }

  /// 칸에 커서를 둘지 — auto 는 보내는 순간 키보드로 쓰는 화면(Mac · 하드웨어 키보드)인지로 정한다(웹 pointer: fine)
  nonisolated static func keepsField(_ mode: Refocus, keyboardFirst: Bool) -> Bool {
    switch mode {
    case .always: true
    case .never: false
    case .auto: keyboardFirst
    }
  }

  /// Mac(Mac 에서 도는 iPad 앱 · Catalyst 포함)이거나 하드웨어 키보드가 붙어 있나 — GCKeyboard 는 첫 키 입력 전에 비어 있을 수 있어 Mac 은 따로 본다
  private static var keyboardFirst: Bool {
    #if os(macOS)
    return true
    #else
    if ProcessInfo.processInfo.isiOSAppOnMac || ProcessInfo.processInfo.isMacCatalystApp { return true }
    #if canImport(GameController)
    return GCKeyboard.coalesced != nil
    #else
    return false
    #endif
    #endif
  }

  private func pick(_ s: String) {
    onPick?(s)
    if pickMode == .send { return send(s, chip: s) }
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

  /// 주 버튼이 지금 할 일 — 답하는 중이면 정지(멈출 수 있을 때만, 아니면 꺼진 보내기), 비어 있고 음성 모드가 있으면 음성 모드, 그 밖은 보내기. disabled 면 어느 버튼이든 꺼진다(웹 composerAction)
  nonisolated static func action(text: String, disabled: Bool, responding: Bool, canStop: Bool, canVoice: Bool) -> (action: ComposerAction, enabled: Bool) {
    if responding { return canStop ? (.stop, !disabled) : (.send, false) }
    if !canSend(text) && canVoice { return (.voice, !disabled) }
    return (.send, canSend(text) && !disabled)
  }

  /// 저절로 바뀐 것인가 — 답하는 중이 시작 · 끝날 때만 읽는다. 글을 쳐서 바뀌는 음성 모드 ↔ 보내기는 치는 동안 끼어들지 않게 읽지 않는다
  nonisolated static func announces(from old: ComposerAction, to now: ComposerAction) -> Bool {
    old != now && (old == .stop || now == .stop)
  }

  /// box 를 두 줄로 둘 것인가 — 도구가 넘치면 늘, 비어 있으면 한 줄, 그 밖은 한 줄 모양에서 글이 줄을 바꿀 때 두 줄.
  /// 한 번 두 줄이 되면 글을 다 지울 때까지 지킨다 — 칸이 넓어져 다시 한 줄에 들어가며 오가지 않게(웹 nextStacked)
  nonisolated static func nextStacked(_ stacked: Bool, empty: Bool, wraps: Bool, crowded: Bool) -> Bool {
    if crowded { return true }
    if empty { return false }
    return stacked || wraps
  }

  /// 도구가 안쪽 폭의 2/3 를 넘어 칸이 1/3 보다 좁아지는가. 아직 못 쟀으면(0) 아니다(웹 isCrowded)
  nonisolated static func isCrowded(inner: CGFloat, tools: CGFloat) -> Bool { inner > 0 && tools > inner * 2 / 3 }

  /// 칸 말고 한 줄을 차지하는 폭 — 앞 도구(있으면) + 간격, 뒤 묶음 + 간격.
  /// 뒤 묶음은 두 줄에서도 제 폭이 남은 폭보다 넓을 때만 줄을 바꾸므로, 한 줄 ↔ 두 줄이 오가지 않는다
  nonisolated static func toolsWidth(leading: CGFloat, tail: CGFloat, gap: CGFloat) -> CGFloat {
    (leading > 0 ? leading + gap : 0) + tail + gap
  }

  // hako-debt: 한 줄 칸 높이가 글꼴 줄 높이와 같다고 보고 반 줄 여유를 둔다. 실기에서 한 줄인데 두 줄로 가면 빈 칸일 때 잰 높이를 기준으로
  /// 칸이 줄을 바꿨나 — 한 줄보다 반 줄 넘게 높으면
  nonisolated static func wraps(fieldHeight: CGFloat, lineHeight: CGFloat) -> Bool { fieldHeight > lineHeight + lineHeight / 2 }

  /// 상자 모서리 — 한 줄은 높이의 반(양 끝 둥긂), 두 줄은 radius.xl. 한 줄 높이(48)의 반이 xl 이라 바뀌어도 모서리 곡선은 그대로다. 아직 못 쟀으면 xl
  nonisolated static func boxRadius(stacked: Bool, height: CGFloat) -> CGFloat {
    stacked || height <= 0 ? TenseigoRadius.xl : height / 2
  }
}

/// box 상자 안의 자리 — 같은 자식 셋을 두 모양으로 놓으려고 자리 이름을 붙인다
private enum ComposerSlot: LayoutValueKey {
  enum Slot { case leading, field, tail }
  /// 자리 이름이 없는 자식 — layoutValue 를 다른 수식어 안쪽에 걸면 이렇게 보여 배치가 비므로 frames 가 알린다
  static let defaultValue: Slot? = nil
}

private enum ComposerBox {
  /// 주 버튼의 숨은 아이콘 크기 — 웹 scale-50
  static let hiddenIconScale: CGFloat = 0.5 // tokens-only: 웹 주 버튼 아이콘 교차의 scale-50(토큰 없음)
}

/// box 상자 안 배치 — 한 줄은 [앞 도구] [칸] [뒤 묶음], 두 줄은 위 칸(폭 전체) / 아래 [앞 도구 … 뒤 묶음].
/// HStack ↔ VStack 으로 칸을 옮기면 TextField 가 새로 만들어져 입력기 조합 · 포커스가 끊기므로, 한 Layout 이 같은 자식을 자리만 바꿔 놓는다
private struct ComposerBoxLayout: Layout {
  let stacked: Bool
  let spacing: CGFloat

  func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize {
    frames(width: proposal.width, subviews).size
  }

  func placeSubviews(in bounds: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
    for (view, rect) in zip(subviews, frames(width: bounds.width, subviews).rects) {
      view.place(at: CGPoint(x: bounds.minX + rect.minX, y: bounds.minY + rect.minY), proposal: ProposedViewSize(rect.size))
    }
  }

  private func frames(width: CGFloat?, _ subviews: Subviews) -> (size: CGSize, rects: [CGRect]) {
    var rects = Array(repeating: CGRect.zero, count: subviews.count)
    guard let f = subviews.firstIndex(where: { $0[ComposerSlot.self] == .field }),
          let t = subviews.firstIndex(where: { $0[ComposerSlot.self] == .tail }) else {
      assertionFailure("ComposerBoxLayout: field/tail slot missing — layoutValue must be the outermost modifier")
      return (.zero, rects)
    }
    let l = subviews.firstIndex { $0[ComposerSlot.self] == .leading }
    let lead = l.map { subviews[$0].sizeThatFits(.unspecified) } ?? .zero
    let leadRoom = lead.width > 0 ? lead.width + spacing : 0
    let tail = subviews[t].sizeThatFits(.unspecified)
    let w = width ?? leadRoom + subviews[f].sizeThatFits(.unspecified).width + spacing + tail.width
    if stacked {
      let field = subviews[f].sizeThatFits(ProposedViewSize(width: w, height: nil))
      // 남은 폭보다 넓을 때만 줄을 바꾼다
      let room = Swift.max(0, w - leadRoom)
      let wrapped = subviews[t].sizeThatFits(ProposedViewSize(width: Swift.min(tail.width, room), height: nil))
      let rowTop = field.height + spacing
      let rowHeight = Swift.max(lead.height, wrapped.height)
      rects[f] = CGRect(x: 0, y: 0, width: w, height: field.height)
      // 뒤 묶음이 줄을 바꾸면 앞 도구는 주 버튼과 같은 맨 아래 줄에
      if let l { rects[l] = CGRect(x: 0, y: rowTop + rowHeight - lead.height, width: lead.width, height: lead.height) }
      rects[t] = CGRect(x: w - wrapped.width, y: rowTop + (rowHeight - wrapped.height) / 2, width: wrapped.width, height: wrapped.height)
      return (CGSize(width: w, height: rowTop + rowHeight), rects)
    }
    let fieldWidth = Swift.max(0, w - leadRoom - spacing - tail.width)
    let field = subviews[f].sizeThatFits(ProposedViewSize(width: fieldWidth, height: nil))
    let height = Swift.max(lead.height, field.height, tail.height)
    if let l { rects[l] = CGRect(x: 0, y: (height - lead.height) / 2, width: lead.width, height: lead.height) }
    rects[f] = CGRect(x: leadRoom, y: (height - field.height) / 2, width: fieldWidth, height: field.height)
    rects[t] = CGRect(x: w - tail.width, y: (height - tail.height) / 2, width: tail.width, height: tail.height)
    return (CGSize(width: w, height: height), rects)
  }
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
