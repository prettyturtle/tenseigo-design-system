import SwiftUI

/// 답 줄에 놓을 조각 하나
public struct TAnswerTile: Identifiable, Sendable, Equatable {
  public let id: String
  /// `{私|わたし}は` 표기
  public let text: String
  /// 읽어 주는 이름(기본: 후리가나를 뺀 글자)
  public let label: String?
  /// 조각 아래 한국어 발음 줄
  public let pron: String?

  public init(id: String, text: String, label: String? = nil, pron: String? = nil) {
    self.id = id
    self.text = text
    self.label = label
    self.pron = pron
  }

  var plain: String { label ?? Ruby.plain(text) }
}

/// 채점 결과 — 정답 ○ · 부분 정답 △(조각 하나 틀림 · 두 조각 순서만 바뀜) · 오답 ✓
public enum TAnswerResult: Sendable, CaseIterable {
  case correct, partial, wrong
}

/// 답 줄 + 조각 보관함. 조각을 누르면 답 줄 끝으로 날아가 붙고, 떠난 자리는 같은 크기의 빈 칸으로 남는다.
/// 답 줄에서 다시 누르면 맨 뒤가 아니라 원래 자리로 돌아간다 — 보관함은 고르는 동안 모양이 변하지 않는다. 끌기 없이 누르기만으로 끝난다.
/// 동작 줄이기면 날아가지 않고 새 자리에서 투명도로 나타난다
public struct TAnswerLine: View {
  private let tiles: [TAnswerTile]
  @Binding private var value: [String]
  private let result: TAnswerResult?
  private let placeholder: String?
  private let disabled: Bool
  private let size: TWordTileSize
  @Namespace private var fly
  @State private var shakes = 0
  @State private var moves = 0
  /// 그리는 데 쓰는 답 줄 — 바깥 value 를 애니메이션으로 따라간다. value 를 직접 애니메이션으로 쓰면 그 값을 읽는 앱의 다른 뷰까지 같이 움직인다
  @State private var shown: [String]
  @Environment(\.tenseigo) private var ts

  /// `tiles` 의 순서가 각 조각의 원래 자리다. `value` 는 답 줄에 놓인 조각 id(놓은 순서). `disabled` 는 채점 뒤처럼 더 고칠 수 없을 때.
  /// `size` 는 답 줄 · 보관함 · 빈 칸 모든 조각의 크기 — sm 은 영어 문장처럼 조각이 많은 문제용이고, 조각 수로 저절로 바뀌지 않는다
  public init(tiles: [TAnswerTile], value: Binding<[String]>, result: TAnswerResult? = nil, placeholder: String? = nil, disabled: Bool = false, size: TWordTileSize = .md) {
    self.tiles = tiles
    _value = value
    _shown = State(initialValue: value.wrappedValue)
    self.result = result
    self.placeholder = placeholder
    self.disabled = disabled
    self.size = size
  }

  public var body: some View {
    VStack(alignment: .leading, spacing: TenseigoSpace.s4) {
      answerRow
      bank
    }
    .environment(\.wordTileGroup, WordTileGroup(size: size, ruby: Self.hasRuby(tiles)))
    .disabled(disabled)
    .tenseigoHaptic(.selection, trigger: moves)
    .tenseigoHaptic(.success, trigger: result, when: Self.becamePass)
    .tenseigoHaptic(.error, trigger: result, when: Self.becameWrong)
    .onChange(of: result) { _, now in graded(now) }
    // 앱이 바꾼 답 줄(「다시」 등)도 누를 때와 같은 움직임으로
    .onChange(of: value) { _, now in
      guard now != shown else { return }
      withAnimation(flight) { shown = now }
    }
  }

  private var flight: Animation { ts.reduceMotion ? TenseigoEase.standard(TenseigoDuration.fast) : ts.springs.snappy }

  private func graded(_ now: TAnswerResult?) {
    if now == .wrong && !ts.reduceMotion { shakes += 1 }
    announce()
  }

  /// 무리에 후리가나 조각이 하나라도 있나 — sm 이면 후리가나 없는 조각도 읽기 자리를 둔다
  nonisolated static func hasRuby(_ tiles: [TAnswerTile]) -> Bool { tiles.contains { Ruby.hasReading($0.text) } }

  /// 빈 답 줄도 조각 한 줄 높이를 미리 차지한다
  nonisolated static func lineMinHeight(_ size: TWordTileSize) -> CGFloat {
    size == .sm ? TenseigoComponent.AnswerLine.smMinHeight : TenseigoComponent.AnswerLine.minHeight
  }

  nonisolated static func becamePass(_ old: TAnswerResult?, _ new: TAnswerResult?) -> Bool { old != new && (new == .correct || new == .partial) }
  nonisolated static func becameWrong(_ old: TAnswerResult?, _ new: TAnswerResult?) -> Bool { old != new && new == .wrong }

  private var answerRow: some View {
    let l = ts.messages.learn
    let line = Self.line(tiles: tiles, value: shown)
    return TFlowLayout(spacing: TenseigoSpace.s2, lineSpacing: TenseigoSpace.s2) {
      if line.isEmpty {
        Text(placeholder ?? l.tilePlaceholder).tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textSubtle)
          .padding(.vertical, TenseigoSpace.s3)
      }
      ForEach(line) { t in
        tile(t, spoken: Ruby.fill(l.tileRemove, ja: "label", t.plain)) { move(t.id, toLine: false) }
      }
    }
    .padding(.top, TenseigoSpace.s2)
    .padding(.bottom, TenseigoSpace.s3)
    .padding(.trailing, TenseigoSpace.s16)
    .frame(maxWidth: .infinity, minHeight: Self.lineMinHeight(size), alignment: .topLeading)
    // 채점 색 바뀜은 밑줄에만 — 웹 transition-shadow 와 같다(도장은 스스로 찍힌다)
    .overlay(alignment: .bottom) { Rectangle().fill(underline).frame(height: ChoiceLook.graded).animation(TenseigoEase.standard(TenseigoDuration.base), value: result) }
    .overlay(alignment: .topTrailing) { stamp.offset(y: -TenseigoSpace.s2) }
    .modifier(FieldShake(kind: .wrong, trigger: shakes))
    .accessibilityElement(children: .contain)
    .accessibilityLabel(l.answerLine)
  }

  private var bank: some View {
    let placed = Set(shown)
    return TFlowLayout(spacing: TenseigoSpace.s2, lineSpacing: TenseigoSpace.s2) {
      ForEach(tiles) { t in
        if placed.contains(t.id) {
          TWordTile(text: t.text, pron: t.pron, empty: true)
        } else {
          tile(t, spoken: Ruby.spoken([(t.plain, true)])) { move(t.id, toLine: true) }
        }
      }
    }
    .accessibilityElement(children: .contain)
    .accessibilityLabel(ts.messages.learn.tileBank)
  }

  @ViewBuilder
  private func tile(_ t: TAnswerTile, spoken: AttributedString, action: @escaping () -> Void) -> some View {
    let base = TWordTile(text: t.text, spoken: spoken, pron: t.pron, onPress: action)
    if ts.reduceMotion {
      base.transition(.opacity)
    } else {
      base.matchedGeometryEffect(id: t.id, in: fly)
    }
  }

  private var underline: Color {
    switch result {
    case .correct, .partial: ts.colors.correct
    case .wrong: ts.colors.wrong
    case nil: ts.colors.borderStrong
    }
  }

  @ViewBuilder
  private var stamp: some View {
    let size = TenseigoSpace.s16
    ZStack {
      switch result {
      case .correct: TStamp(stamp: .maru, size: size, decorative: true).id("ok")
      case .partial: TStamp(stamp: .sankaku, size: size, decorative: true).id("half")
      case .wrong: TStamp(stamp: .check, size: size, delay: ts.reduceMotion ? 0 : ChoiceLook.wrongMarkDelay, decorative: true).id("ng")
      case nil: EmptyView()
      }
    }
    .frame(width: size, height: size)
    .allowsHitTesting(false)
    .accessibilityHidden(true)
  }

  private func move(_ id: String, toLine: Bool) {
    guard !disabled else { return }
    moves += 1
    let next = Self.moved(value, id: id, toLine: toLine)
    // 날아가는 움직임은 부품 안 shown 에만 — 앱의 value 는 애니메이션 없이 쓴다
    var still = Transaction()
    still.disablesAnimations = true
    withTransaction(still) { value = next }
    // 쓴 뒤의 value 를 따른다 — 앱이 쓰기를 거절해도 그림이 실제 값과 어긋나지 않게
    withAnimation(flight) { shown = value }
    AccessibilityNotification.Announcement(Self.spokenText(result: nil, sentence: Self.sentence(tiles: tiles, value: next), ts.messages.learn)).post()
  }

  private func announce() {
    let s = Self.spokenText(result: result, sentence: Self.sentence(tiles: tiles, value: value), ts.messages.learn)
    if !s.characters.isEmpty { AccessibilityNotification.Announcement(s).post() }
  }

  // MARK: 규칙 — 웹 AnswerLine 과 같다

  /// 답 줄에 놓인 조각(놓은 순서, 없는 id 는 건너뜀)
  nonisolated static func line(tiles: [TAnswerTile], value: [String]) -> [TAnswerTile] {
    let byId = Dictionary(tiles.map { ($0.id, $0) }, uniquingKeysWith: { a, _ in a })
    return value.compactMap { byId[$0] }
  }

  /// 옮긴 뒤의 답 줄 — 보관함에서 오면 맨 뒤에 붙고, 답 줄에서 누르면 빠진다(보관함의 원래 자리는 tiles 순서가 정한다)
  nonisolated static func moved(_ value: [String], id: String, toLine: Bool) -> [String] {
    toLine ? (value.contains(id) ? value : value + [id]) : value.filter { $0 != id }
  }

  nonisolated static func sentence(tiles: [TAnswerTile], value: [String]) -> String {
    line(tiles: tiles, value: value).map(\.plain).joined(separator: " ")
  }

  /// 화면 읽기가 읽을 글 — 채점 뒤엔 「정답. 문장」, 고르는 중엔 「지금 답: 문장」
  nonisolated static func spoken(result: TAnswerResult?, sentence: String, _ l: TenseigoMessages.Learn) -> String {
    if let result {
      let r = switch result {
      case .correct: l.correct
      case .partial: l.partial
      case .wrong: l.wrong
      }
      return "\(r). \(sentence)"
    }
    return sentence.isEmpty ? "" : TenseigoMessages.fill(l.lineNow, ["sentence": sentence])
  }

  /// spoken 과 같은 글 — 문장(일본어)만 일본어 음성으로
  nonisolated static func spokenText(result: TAnswerResult?, sentence: String, _ l: TenseigoMessages.Learn) -> AttributedString {
    if result != nil {
      var ja = AttributedString(sentence)
      ja.languageIdentifier = "ja"
      let head = spoken(result: result, sentence: "", l)
      return AttributedString(head) + ja
    }
    return sentence.isEmpty ? AttributedString() : Ruby.fill(l.lineNow, ja: "sentence", sentence)
  }
}
