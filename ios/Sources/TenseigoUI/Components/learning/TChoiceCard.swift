import SwiftUI

/// 답 고르기 칸의 상태 — 기본 · 선택 · 정답 · 오답 · 흐림(다른 선택지가 채점된 뒤)
public enum TChoiceCardState: Sendable, CaseIterable {
  case idle, selected, correct, wrong, dim

  /// 채점이 끝나 더 누를 수 없는 상태
  var graded: Bool { self == .correct || self == .wrong || self == .dim }
}

/// 답 고르기 칸. 누름 → 선택 → 정답(도장 ○ 이 찍힘) 또는 오답(좌우로 두 번 흔들린 뒤 ✓). 상태는 state 하나로 받는다.
/// 선택 표시는 안쪽 테두리라 폭 · 높이가 변하지 않고, 도장 자리는 오른쪽에 늘 비워 둔다. 상태가 바뀔 때 진동한다(선택 · 정답 · 오답).
public struct TChoiceCard<Avatar: View>: View {
  private let index: Int?
  private let text: String?
  private let pron: String?
  private let meaning: String?
  private let state: TChoiceCardState
  private let emphasis: TSpeakerEmphasis
  private let avatar: Avatar
  private let onSelect: (() -> Void)?
  @Environment(\.tenseigo) private var ts

  /// `index` 는 보이는 번호(1부터), `text` 는 일본어 답(`{漢字|かんじ}` 표기), `meaning` 은 뜻 — text 가 없으면 뜻이 본문이 된다(한국어 뜻 고르기).
  /// `emphasis: .sound` 는 한글 발음이 크게 위, 일본어는 그 아래 작은 글자. `avatar` 는 앞에 붙는 작은 얼굴
  public init(index: Int? = nil, text: String? = nil, pron: String? = nil, meaning: String? = nil, state: TChoiceCardState = .idle, emphasis: TSpeakerEmphasis = .ja, onSelect: (() -> Void)? = nil, @ViewBuilder avatar: () -> Avatar = { EmptyView() }) {
    self.index = index
    self.text = text
    self.pron = pron
    self.meaning = meaning
    self.state = state
    self.emphasis = emphasis
    self.avatar = avatar()
    self.onSelect = onSelect
  }

  public var body: some View {
    let l = ts.messages.learn
    ChoiceShell(state: state, layout: .row, markAt: .end, label: Text(Self.spokenLabel(index: index, text: text, meaning: meaning, state: state, l)), onSelect: onSelect) {
      HStack(spacing: TenseigoSpace.s3) {
        Text(verbatim: index.map(String.init) ?? "")
          .tenseigoText(ts.type.caption, weight: .semibold)
          .frame(width: TenseigoComponent.Choice.keySize, height: TenseigoComponent.Choice.keySize)
          .modifier(ChoiceKey(state: state))
        avatar
        content.frame(maxWidth: .infinity, alignment: .leading)
      }
    }
  }

  @ViewBuilder
  private var content: some View {
    VStack(alignment: .leading, spacing: 0) {
      if let text, emphasis == .sound, let pron {
        Text(pron).tenseigoText(ts.type.headline, weight: .semibold).foregroundStyle(ts.colors.pron)
        TRubyText(text, style: ts.type.caption, showReading: false).foregroundStyle(ts.colors.textMuted)
        if let meaning { Text(meaning).tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted) }
      } else if let text {
        TRubyText(text, pron: pron)
        if let meaning { Text(meaning).tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted) }
      } else {
        Text(meaning ?? "").tenseigoText(ts.type.body, weight: .semibold)
      }
    }
    .foregroundStyle(ts.colors.text)
  }

  /// 읽어 주는 이름 — 「n번」, 답(후리가나 뺀 글자), 뜻(일본어 답일 때), 채점 결과(웹과 같은 순서)
  nonisolated static func label(index: Int?, text: String?, meaning: String?, state: TChoiceCardState, _ l: TenseigoMessages.Learn) -> String {
    String(spokenLabel(index: index, text: text, meaning: meaning, state: state, l).characters)
  }

  /// label 과 같은 글 — 일본어 답 조각만 일본어 음성으로
  nonisolated static func spokenLabel(index: Int?, text: String?, meaning: String?, state: TChoiceCardState, _ l: TenseigoMessages.Learn) -> AttributedString {
    let result: String? = state == .correct ? l.correct : state == .wrong ? l.wrong : nil
    let parts: [(text: String, ja: Bool)?] = [
      index.map { (TenseigoMessages.fill(l.choiceIndex, ["n": $0]), false) },
      (Ruby.plain(text ?? meaning ?? ""), text != nil),
      text == nil ? nil : meaning.map { ($0, false) },
      result.map { ($0, false) },
    ]
    return Ruby.spoken(parts.compactMap { $0 })
  }
}

// MARK: - 껍데기 — ChoiceCard · KanaCard · MatchPairs 가 함께 쓴다

/// 칸 모양 — row 가로 한 줄(ChoiceCard) · card 세로 카드(KanaCard) · tile 격자 칸(MatchPairs)
enum ChoiceLayout {
  case row, card, tile
}

/// 도장 자리 — end 오른쪽 가운데 · corner 오른쪽 아래 · tile 오른쪽 위 작은 칸
enum ChoiceMark {
  case end, corner, tile
}

enum ChoiceLook {
  static let graded: CGFloat = 1.5 // tokens-only: 웹 고른 · 채점된 답 칸의 inset 1.5px 테두리(테두리 굵기 토큰 없음)
  /// 오답 ✓ 은 흔들림이 끝날 즈음 찍는다(ms, 웹과 같다)
  static let wrongMarkDelay = 380.0 // tokens-only: 웹 ChoiceShell 오답 도장 delay(ms)
  static let correctMarkDelay = 120.0 // tokens-only: 웹 ChoiceShell 정답 도장 delay(ms)

  static func fill(_ s: TChoiceCardState, _ c: TenseigoColors) -> Color {
    switch s {
    case .idle, .dim: c.surface
    case .selected: c.accentSoft
    case .correct: c.correctSoft
    case .wrong: c.wrongSoft
    }
  }

  static func border(_ s: TChoiceCardState, _ c: TenseigoColors) -> (color: Color, width: CGFloat) {
    switch s {
    case .idle, .dim: (c.border, 1)
    case .selected: (c.accentStrong, graded)
    case .correct: (c.correct, graded)
    case .wrong: (c.wrong, graded)
    }
  }
}

/// 왼쪽 번호 칸 — 상태마다 칠(웹 choiceLook.key)
struct ChoiceKey: ViewModifier {
  let state: TChoiceCardState
  @Environment(\.tenseigo) private var ts

  func body(content: Content) -> some View {
    let c = ts.colors
    let shape = RoundedRectangle(cornerRadius: TenseigoRadius.sm)
    let filled: Color? = switch state {
    case .selected: c.accentStrong
    case .correct: c.correct
    case .wrong: c.wrong
    default: nil
    }
    let ink: Color = switch state {
    case .selected: c.onAccent
    case .correct: c.onCorrect
    case .wrong: c.onWrong
    default: c.textMuted
    }
    content
      .foregroundStyle(ink)
      .background { if let filled { shape.fill(filled) } }
      .overlay { if filled == nil { shape.strokeBorder(c.borderStrong, lineWidth: 1) } }
      .animation(TenseigoEase.standard(TenseigoDuration.base), value: state)
      .accessibilityHidden(true)
  }
}

/// 답 칸 껍데기 — 상태별 칠, 누름, 상태가 바뀔 때 진동, 오답 흔들림, 늘 비워 둔 도장 자리(○ · ✓). 내용은 content 로 받는다
struct ChoiceShell<Content: View>: View {
  let state: TChoiceCardState
  let layout: ChoiceLayout
  let markAt: ChoiceMark
  var readonly = false
  var haptics = true
  /// 「선택됨」 을 고른 상태에만 붙인다(MatchPairs — 맞힌 짝은 선택이 아니다). 기본은 고름 · 정답 · 오답 모두
  var selectedOnly = false
  /// 격자 칸(tile)에서 줄을 바꾼 글도 그 덩이 폭으로 가운데에(MatchPairs 의 가나 · 한자 낱말 — 웹 #37). 기본은 줄인 왼쪽 여백 그대로
  var recenterWrapped = false
  let label: Text
  var onSelect: (() -> Void)?
  @ViewBuilder let content: () -> Content
  @State private var shakes = 0
  @Environment(\.tenseigo) private var ts
  @Environment(\.isEnabled) private var isEnabled

  private var shape: RoundedRectangle { RoundedRectangle(cornerRadius: TenseigoRadius.lg) }

  var body: some View {
    shell
      .tenseigoHaptic(.selection, trigger: state, when: Self.became(.selected, if: haptics))
      .tenseigoHaptic(.success, trigger: state, when: Self.became(.correct, if: haptics))
      .tenseigoHaptic(.error, trigger: state, when: Self.became(.wrong, if: haptics))
  }

  @ViewBuilder
  private var shell: some View {
    if readonly {
      face
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(label)
        .accessibilityAddTraits(.isImage)
    } else {
      Button(action: select) { face.contentShape(shape) }
        .buttonStyle(TPressStyle(shape: shape))
        // 채점된 칸은 누를 수 없음을 화면 읽기에도 알린다(웹 aria-disabled) — 흐림은 dim 모양만, TPressStyle 은 꺼짐을 따로 칠하지 않는다
        .disabled(state.graded)
        .tenseigoFocusRing(cornerRadius: TenseigoRadius.lg)
        .opacity(isEnabled ? 1 : TenseigoState.disabled)
        .accessibilityLabel(label)
        .accessibilityAddTraits(Self.selectedTrait(state, selectedOnly: selectedOnly) ? .isSelected : [])
    }
  }

  private func select() {
    if !state.graded { onSelect?() }
  }

  private var face: some View {
    let border = ChoiceLook.border(state, ts.colors)
    let e = ts.elevation[0]
    let shadow: Color = state == .idle ? .black.opacity(e.opacity) : .clear
    let fade = TenseigoEase.standard(TenseigoDuration.base)
    // 상태 움직임은 바탕 · 테두리 · 흐림에만(웹 transition-[background-color,box-shadow,opacity]) — 내용 글자 · 배치와 도장은 따라 움직이지 않는다
    return facePadding(content())
      // 그림자는 바탕에만 — 내용 글자에 번지지 않게
      .background { shape.fill(ChoiceLook.fill(state, ts.colors)).shadow(color: shadow, radius: e.blur / 2, y: e.y).animation(fade, value: state) }
      .overlay { shape.strokeBorder(border.color, lineWidth: border.width).animation(fade, value: state) }
      .overlay(alignment: markAlignment) { mark }
      .animation(fade) { $0.opacity(state == .dim ? TenseigoComponent.Choice.dimOpacity : 1) }
      .modifier(FieldShake(kind: .wrong, trigger: shakes))
      .onChange(of: state) { _, now in shake(now) }
  }

  private func shake(_ now: TChoiceCardState) {
    if now == .wrong && !ts.reduceMotion { shakes += 1 }
  }

  nonisolated static func pressed(_ s: TChoiceCardState) -> Bool { s == .selected || s == .correct || s == .wrong }
  nonisolated static func selectedTrait(_ s: TChoiceCardState, selectedOnly: Bool) -> Bool { selectedOnly ? s == .selected : pressed(s) }
  /// 처음 그릴 때는 조용하고, 그 상태로 바뀌는 순간에만 진동한다. `enabled` 가 false 면 늘 조용하다
  /// (삼항식으로 두 함수 중 고르면 Xcode 26 컴파일러가 식을 풀지 못해 빌드가 멈춘다)
  nonisolated static func became(_ target: TChoiceCardState, if enabled: Bool = true) -> @Sendable (TChoiceCardState, TChoiceCardState) -> Bool { { old, new in enabled && old != new && new == target } }

  @ViewBuilder
  private func facePadding(_ c: Content) -> some View {
    switch layout {
    case .row:
      c.padding(.vertical, TenseigoSpace.s3)
        .padding(.leading, TenseigoSpace.s4)
        .padding(.trailing, TenseigoComponent.Choice.markSize + TenseigoSpace.s3)
        .frame(maxWidth: .infinity, minHeight: TenseigoComponent.Choice.minHeight, alignment: .leading)
    case .card:
      c.padding(TenseigoSpace.s3)
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .aspectRatio(ChoiceGeometry.cardAspect, contentMode: .fit)
    case .tile:
      TileInset(recenterWrapped: recenterWrapped) { c.multilineTextAlignment(.center) }
        .padding(.vertical, TenseigoSpace.s3)
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .frame(minHeight: TenseigoComponent.Choice.minHeight)
    }
  }

  private var markAlignment: Alignment {
    switch markAt {
    case .end: .trailing
    case .corner: .bottomTrailing
    case .tile: .topTrailing
    }
  }

  @ViewBuilder
  private var mark: some View {
    let tile = markAt == .tile
    let size = tile ? TenseigoComponent.Choice.keySize : TenseigoComponent.Choice.markSize
    ZStack {
      if state == .correct { TStamp(stamp: .maru, size: size, delay: ChoiceLook.correctMarkDelay, decorative: true) }
      if state == .wrong { TStamp(stamp: .check, size: size, delay: ts.reduceMotion ? 0 : ChoiceLook.wrongMarkDelay, decorative: true) }
    }
    .frame(width: size, height: size)
    .padding(tile ? TenseigoSpace.s1 : TenseigoSpace.s2)
    .allowsHitTesting(false)
    .accessibilityHidden(true)
  }
}

/// 격자 칸(tile)의 좌우 여백 — 오른쪽은 늘 도장 자리(choice.keySize). 왼쪽도 같은 폭이라 글이 칸 가운데 오고,
/// 글이 안 들어갈 때만 왼쪽을 space.1 까지 줄인 뒤 그래도 넘치면 남은 폭 안에서 줄을 바꾼다(웹 ChoiceShell tile 의 줄어드는 ::before)
struct TileInset: Layout {
  var recenterWrapped = false

  /// 칸 폭 `width` 에 알맞은 폭 `content` 인 글을 둘 때의 왼쪽 여백 — keySize(가운데) … space.1
  nonisolated static func leading(width: CGFloat, content: CGFloat) -> CGFloat {
    Swift.min(TenseigoComponent.Choice.keySize, Swift.max(TenseigoSpace.s1, width - TenseigoComponent.Choice.keySize - content))
  }

  /// 왼쪽 여백과 내용 크기 — 폭을 정해 주지 않으면(ideal) 줄이지 않는다. `refit` 은 글 자리 폭으로 다시 물은 크기
  nonisolated static func fit(width: CGFloat?, ideal: CGSize, recenterWrapped: Bool = false, refit: (CGFloat) -> CGSize) -> (leading: CGFloat, size: CGSize) {
    guard let width else { return (TenseigoComponent.Choice.keySize, ideal) }
    let leading = Self.leading(width: width, content: ideal.width)
    let room = Swift.max(0, width - leading - TenseigoComponent.Choice.keySize)
    if ideal.width <= room + TFlowLayout.tolerance { return (leading, ideal) }
    let size = refit(room)
    // 줄을 바꾸지 않고 들어갔으면(한 단계 작게 그린 낱말) 그 폭으로 여백을 다시 골라 가운데에 — 줄을 바꾼 글은 줄인 여백 그대로
    guard recenterWrapped || size.height <= ideal.height + TFlowLayout.tolerance else { return (leading, size) }
    return (Self.leading(width: width, content: size.width), size)
  }

  private func fit(_ width: CGFloat?, _ v: LayoutSubview) -> (leading: CGFloat, size: CGSize) {
    Self.fit(width: width, ideal: v.sizeThatFits(.unspecified), recenterWrapped: recenterWrapped) { v.sizeThatFits(ProposedViewSize(width: $0, height: nil)) }
  }

  func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize {
    guard let v = subviews.first else { return .zero }
    let f = fit(proposal.width, v)
    return CGSize(width: proposal.width ?? f.leading + f.size.width + TenseigoComponent.Choice.keySize, height: f.size.height)
  }

  func placeSubviews(in bounds: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
    guard let v = subviews.first else { return }
    let f = fit(bounds.width, v)
    let room = bounds.width - f.leading - TenseigoComponent.Choice.keySize
    // 남는 폭은 양쪽에 반씩 — 글이 들어가는 칸은 예전처럼 가운데
    let x = bounds.minX + f.leading + Swift.max(0, room - f.size.width) / 2
    v.place(at: CGPoint(x: x, y: bounds.midY), anchor: .leading, proposal: ProposedViewSize(f.size))
  }
}

extension ChoiceGeometry {
  /// 세로 카드(KanaCard)의 가로 : 세로 = 3 : 4
  static let cardAspect: CGFloat = 3.0 / 4.0 // tokens-only: 웹 aspect-[3/4]
}
