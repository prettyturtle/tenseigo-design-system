import SwiftUI

/// 채점된 조각 — 정답(○ 색) · 오답(✓ 색). 듣고 틀린 곳 찾기처럼 조각 하나를 눌러 고르는 문제에 쓴다
public enum TWordTileState: Sendable, CaseIterable {
  case idle, correct, wrong
}

/// 조각 크기 — md 는 일본어 대사 크기(type.jaLine)에 후리가나 자리, sm 은 본문 크기(type.body 500) · 높이 44 로 영어처럼 조각이 많은 문제용
public enum TWordTileSize: Sendable, CaseIterable {
  case md, sm
}

/// 한 문제의 조각이 함께 따르는 크기 — TAnswerLine 이 건넨다. `ruby` 는 무리에 후리가나 조각이 하나라도 있는지(웹 WordTileGroup)
struct WordTileGroup: Equatable, Sendable {
  var size: TWordTileSize
  var ruby: Bool
}

extension EnvironmentValues {
  @Entry var wordTileGroup: WordTileGroup? = nil
}

/// 답 줄로 옮겨 붙이는 낱말 조각. 누르면 아래 두께만큼 눌려 들어간다. 채점된 조각은 두께 없이 바닥에 붙고 더 누를 수 없다.
/// `empty` 는 조각이 답 줄로 떠난 자리 — 같은 글자를 보이지 않게 그려 크기가 조각과 똑같다(보관함 모양이 변하지 않는다).
/// 답 줄과 보관함 사이를 날아가게 하려면 부르는 쪽이 `.matchedGeometryEffect` 를 건다(TAnswerLine 이 그렇게 쓴다)
public struct TWordTile: View {
  private let text: String
  private let label: String?
  private let pron: String?
  private let empty: Bool
  private let state: TWordTileState
  private let size: TWordTileSize?
  private let onPress: (() -> Void)?
  /// 언어 표시가 붙은 읽어 주는 이름 — TAnswerLine 처럼 일본어와 다른 말이 섞인 이름을 넘길 때
  private var spoken: AttributedString?
  @Environment(\.tenseigo) private var ts
  @Environment(\.isEnabled) private var isEnabled
  @Environment(\.wordTileGroup) private var group

  /// `text` 는 `{私|わたし}は` 표기, `label` 은 읽어 주는 이름(기본: 후리가나를 뺀 글자), `pron` 은 조각 아래 한국어 발음 줄.
  /// `size` 를 주지 않으면 TAnswerLine 안에서는 그 size, 밖에서는 md
  public init(text: String, label: String? = nil, pron: String? = nil, empty: Bool = false, state: TWordTileState = .idle, size: TWordTileSize? = nil, onPress: (() -> Void)? = nil) {
    self.text = text
    self.label = label
    self.pron = pron
    self.empty = empty
    self.state = state
    self.size = size
    self.onPress = onPress
  }

  init(text: String, spoken: AttributedString, pron: String? = nil, onPress: (() -> Void)? = nil) {
    self.init(text: text, pron: pron, onPress: onPress)
    self.spoken = spoken
  }

  public var body: some View {
    let shape = RoundedRectangle(cornerRadius: TenseigoRadius.md)
    let size = Self.resolvedSize(self.size, group: group?.size)
    if empty {
      face(size).hidden()
        .modifier(WordTileFrame(size: size))
        .background(ts.colors.surface2, in: shape)
        .overlay { shape.strokeBorder(ts.colors.border, lineWidth: 1) }
        .accessibilityHidden(true)
    } else {
      Button { if state == .idle { onPress?() } } label: { face(size).modifier(WordTileFrame(size: size)) }
        .buttonStyle(WordTilePress(state: state, reduceMotion: ts.reduceMotion))
        // 채점된 조각은 누를 수 없음을 화면 읽기에도 알린다(웹 aria-disabled) — 모양은 WordTilePress 가 정한다
        .disabled(state != .idle)
        .tenseigoFocusRing(cornerRadius: TenseigoRadius.md)
        .opacity(isEnabled ? 1 : TenseigoState.disabled)
        .accessibilityLabel(Text(spoken ?? Self.spokenName(label, text: text, state: state, ts.messages.learn)))
    }
  }

  private func face(_ size: TWordTileSize) -> some View {
    VStack(spacing: 0) {
      switch size {
      case .md: TRubyText(text)
      case .sm: TRubyText(text, style: ts.type.body, weight: .medium, readingRoom: Self.readingRoom(size: size, groupRuby: group?.ruby ?? false, text: text))
      }
      if let pron { Text(pron).tenseigoText(ts.type.pron).foregroundStyle(ts.colors.pron) }
    }
    .foregroundStyle(ts.colors.text)
    .fixedSize()
  }

  /// 크기 — 조각에 준 size > TAnswerLine 이 건넨 무리 크기 > md
  nonisolated static func resolvedSize(_ own: TWordTileSize?, group: TWordTileSize?) -> TWordTileSize {
    own ?? group ?? .md
  }

  /// sm 무리에 후리가나 조각이 있으면 후리가나 없는 조각도 보이지 않는 읽기 줄을 둔다 — 글자를 키워도 조각 높이가 같다
  nonisolated static func readingRoom(size: TWordTileSize, groupRuby: Bool, text: String) -> Bool {
    size == .sm && groupRuby && !Ruby.hasReading(text)
  }

  /// name 과 같은 글 — 기본 이름(후리가나를 뺀 일본어)은 일본어 음성으로. 부르는 쪽이 준 label 은 언어를 정하지 않는다
  nonisolated static func spokenName(_ label: String?, text: String, state: TWordTileState, _ l: TenseigoMessages.Learn) -> AttributedString {
    let result: String? = switch state {
    case .idle: nil
    case .correct: l.correct
    case .wrong: l.wrong
    }
    return Ruby.spoken([(label ?? Ruby.plain(text), label == nil)] + (result.map { [($0, false)] } ?? []))
  }

  nonisolated static func name(_ plain: String, state: TWordTileState, _ l: TenseigoMessages.Learn) -> String {
    switch state {
    case .idle: plain
    case .correct: "\(plain), \(l.correct)"
    case .wrong: "\(plain), \(l.wrong)"
    }
  }
}

private struct WordTileFrame: ViewModifier {
  let size: TWordTileSize

  func body(content: Content) -> some View {
    switch size {
    case .md:
      content
        .padding(.horizontal, TenseigoSpace.s4)
        .padding(.bottom, TenseigoSpace.s1)
        .frame(minHeight: TenseigoComponent.WordTile.minHeight, alignment: .bottom)
    case .sm:
      // 글자는 가운데 — 웹 sm 의 justify-center · py-(--word-tile-sm-padding-y)
      content
        .padding(.horizontal, TenseigoSpace.s3)
        .padding(.vertical, TenseigoComponent.WordTile.smPaddingY)
        .frame(minHeight: TenseigoComponent.WordTile.smMinHeight)
    }
  }
}

/// 두께 있는 조각 — 누르면 두께만큼 내려앉는다(이웃은 움직이지 않는다). 채점되면 칠이 바뀌고 바닥에 붙는다
private struct WordTilePress: ButtonStyle {
  let state: TWordTileState
  let reduceMotion: Bool
  @Environment(\.tenseigo) private var ts

  func makeBody(configuration: Configuration) -> some View {
    let shape = RoundedRectangle(cornerRadius: TenseigoRadius.md)
    let depth = TenseigoComponent.WordTile.depth
    let down = state != .idle || configuration.isPressed
    let look: TChoiceCardState = state == .correct ? .correct : state == .wrong ? .wrong : .idle
    let border = state == .idle ? (ts.colors.borderStrong, CGFloat(1)) : ChoiceLook.border(look, ts.colors)
    configuration.label
      .background(ChoiceLook.fill(look, ts.colors), in: shape)
      .overlay { shape.strokeBorder(border.0, lineWidth: border.1) }
      .background { if !down { shape.fill(ts.colors.borderStrong).offset(y: depth) } }
      .offset(y: down && !reduceMotion ? depth : 0)
      // 동작 줄이기는 내려앉는 대신 투명도로 누름을 보인다(TPressStyle 과 같은 값)
      .opacity(configuration.isPressed && reduceMotion ? TenseigoMotion.pressOpacityReduced : 1)
      .animation(configuration.isPressed ? nil : TenseigoEase.standard(TenseigoDuration.base), value: down)
      .animation(TenseigoEase.standard(TenseigoDuration.base), value: state)
  }
}
