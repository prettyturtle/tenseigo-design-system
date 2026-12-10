import SwiftUI

/// 짝 하나 — 낱말과 뜻이 같은 id 면 짝
public struct TMatchPair: Identifiable, Sendable, Equatable {
  public let id: String
  /// 일본어 낱말(`{猫|ねこ}` 표기)
  public let word: String
  /// 낱말 아래 한국어 발음 줄
  public let pron: String?
  /// 뜻(화면 언어)
  public let meaning: String

  public init(id: String, word: String, pron: String? = nil, meaning: String) {
    self.id = id
    self.word = word
    self.pron = pron
    self.meaning = meaning
  }
}

/// 다 맞혔을 때 넘기는 기록
public struct TMatchStats: Sendable, Equatable {
  /// 짝 수
  public let pairs: Int
  /// 낱말 하나 + 뜻 하나를 고른 횟수
  public let attempts: Int
  /// 그중 짝이 아니었던 횟수
  public let mistakes: Int
}

/// 짝 맞추기 — 왼쪽 낱말 줄과 오른쪽 뜻 줄에서 하나씩 누른다. 짝이면 둘 다 정답 칠(○)로 남아 더 누를 수 없고,
/// 아니면 둘 다 오답 모양(좌우 흔들림 뒤 ✓)을 잠깐 보이고 돌아온다. 칸은 모두 같은 높이다(후리가나 · 발음 줄로 낱말 칸이 높아도 줄이 어긋나지 않는다).
/// 같은 줄에서 다시 누르면 고른 것을 바꾸고, 고른 칸을 또 누르면 풀린다. 결과는 화면 읽기로 알린다.
/// 칸은 열 폭을 넘지 않고 긴 글은 칸 안에서 줄을 바꾼다. 부품 폭이 container.matchPairs 보다 좁으면 낱말을 body 크기 · jaLine 굵기로 그리고, 그보다 넓어도 칸에 안 들어가는 낱말은 그 낱말만 body 로 그린다
public struct TMatchPairs: View {
  private enum Side { case word, meaning }

  private let pairs: [TMatchPair]
  private let seed: Int
  private let external: Binding<Set<String>>?
  private let onComplete: ((TMatchStats) -> Void)?
  private let wordsLabel: String?
  private let meaningsLabel: String?
  /// 낱말의 언어 — 일본어가 아니면 후리가나 표기를 읽지 않고 적힌 글자 그대로, 읽기 · 조판 · 하이픈을 그 언어로(웹 wordLang, 이슈 #40)
  private let wordLang: String
  @State private var own: Set<String>
  @State private var sel: (side: Side, id: String)?
  @State private var wrong: (word: String, meaning: String)?
  @State private var wrongToken = 0
  @State private var attempts = 0
  @State private var mistakes = 0
  @State private var picks = 0
  @State private var hits = 0
  @State private var misses = 0
  private var japanese: Bool { wordLang == "ja" }

  /// 부품이 받은 폭 — 화면 폭이 아니라 담는 칸 폭(웹 @container)
  @State private var width: CGFloat?
  @Environment(\.tenseigo) private var ts
  @Environment(\.dynamicTypeSize) private var dynamicTypeSize
  @Environment(\.legibilityWeight) private var legibility

  /// `seed` 는 뜻 줄을 섞는 씨앗(같으면 늘 같은 순서 — 웹과 같은 수열). 낱말 줄은 넘긴 순서 그대로. `matched` 를 주면 맞힌 짝을 부모가 가진다
  public init(pairs: [TMatchPair], seed: Int = 1, matched: Binding<Set<String>>? = nil, defaultMatched: Set<String> = [], wordsLabel: String? = nil, meaningsLabel: String? = nil, wordLang: String = "ja", onComplete: ((TMatchStats) -> Void)? = nil) {
    self.pairs = pairs
    self.seed = seed
    external = matched
    _own = State(initialValue: defaultMatched)
    self.wordsLabel = wordsLabel
    self.meaningsLabel = meaningsLabel
    self.wordLang = WordEntryRules.language(wordLang)
    self.onComplete = onComplete
  }

  private var matched: Set<String> { external?.wrappedValue ?? own }

  public var body: some View {
    let t = ts.messages.ui
    let meanings = Self.shuffle(pairs, seed: seed)
    EqualTiles(columns: 2, spacing: TenseigoSpace.s3, rowSpacing: TenseigoSpace.s2) {
      ForEach(pairs) { p in cell(.word, p) }
      ForEach(meanings) { p in cell(.meaning, p) }
    }
    // hako-debt: 첫 그림은 폭을 몰라 큰 글자로 그리고 폭을 받은 뒤 바꾼다 — 좁은 칸에서 첫 화면에 글자 크기가 튄다는 보고가 오면 Layout 안에서 글자 단계를 고른다
    .onGeometryChange(for: CGFloat.self) { $0.size.width } action: { width = $0 }
    .accessibilityElement(children: .contain)
    .accessibilityLabel("\(t.matchPairs) — \(wordsLabel ?? t.matchWords) · \(meaningsLabel ?? t.matchMeanings)")
    .tenseigoHaptic(.selection, trigger: picks)
    .tenseigoHaptic(.success, trigger: hits)
    .tenseigoHaptic(.error, trigger: misses)
    .task(id: wrongToken) {
      guard wrong != nil else { return }
      // ✓ 가 찍힌 것을 보여 준 뒤 돌아온다 — 흔들림(slow) + 보여 주는 시간(deliberate)
      try? await Task.sleep(for: .seconds(TenseigoDuration.slow + TenseigoDuration.deliberate))
      if !Task.isCancelled { wrong = nil }
    }
  }

  private func cell(_ side: Side, _ p: TMatchPair) -> some View {
    let l = ts.messages.learn
    let s = state(side, p.id)
    let result = s == .correct ? l.correct : s == .wrong ? l.wrong : nil
    let name = side == .word ? Self.plainWord(p.word, lang: wordLang) : p.meaning
    return ChoiceShell(state: s, layout: .tile, markAt: .tile, haptics: false, selectedOnly: true, recenterWrapped: side == .word, label: (side == .word ? Text(TRubyText.spoken(name, lang: wordLang)) : Text(name)) + Text(result.map { ", \($0)" } ?? ""), onSelect: { press(side, p.id) }) {
      if side == .word {
        // 낱말 덩이와 발음 줄은 칸 안에서 각각 가운데(웹 text-center) — 여러 줄 낱말의 줄 시작 맞춤은 덩이 안에서만
        VStack(alignment: .center, spacing: 0) {
          word(p.word)
          if let pron = p.pron { Text(pron).tenseigoText(ts.type.pron).foregroundStyle(ts.colors.pron) }
        }
      } else {
        Text(p.meaning).tenseigoText(ts.type.body, weight: .semibold)
      }
    }
    .foregroundStyle(ts.colors.text)
  }

  /// 낱말 — jaLine 한 줄로 칸에 안 들어가면 그 낱말만 body 한 줄, 그래도 안 들어가면 body 로 줄을 바꾼다(웹 #34 · #37 · #38).
  /// 담는 폭이 container.matchPairs 보다 좁으면 처음부터 body(wordStyle). 굵기는 늘 jaLine 것, 한자보다 넓은 읽기만큼 양옆을 비워 판정에도 넣는다.
  /// 줄을 바꿀 때 — 글자가 모두 네모(가나 · 한자 · 전각 부호)면 줄 시작을 맞춘 덩이를 도장 자리를 양쪽에 비운 폭(반 글자 여유)으로 감싸 칸 가운데에,
  /// 그 밖(라틴 글자 · 숫자 · 띄어쓰기가 섞임)은 띄어 쓴 낱말 단위로 줄마다 가운데. 라틴 낱말은 body 로도 줄보다 길 때만 끊는다
  private func word(_ source: String) -> some View {
    let plain = Self.plainWord(source, lang: wordLang)
    let square = japanese && Ruby.allSquare(plain)
    let wordBreak = !square
    let align: TFlowLayout.RowAlignment = square ? .start : .center
    let firstStyle = Self.wordStyle(width: width, ts.type)
    let bodyRuby = wordRuby(source, style: ts.type.body, wraps: square)
    let first = TRubyText(source, style: firstStyle, weight: ts.type.jaLine.weight, readingRoom: false, containReadings: true, wordBreak: wordBreak, alignment: align, lang: wordLang, rubySize: wordRuby(source, style: firstStyle, wraps: false))
    let body = TRubyText(source, style: ts.type.body, weight: ts.type.jaLine.weight, readingRoom: false, containReadings: true, wordBreak: wordBreak, alignment: align, lang: wordLang, rubySize: bodyRuby)
    return ViewThatFits(in: .horizontal) {
      first
      if Self.hyphenates(source, lang: wordLang) {
        // 띄어쓰기 없는 한 낱말 — body 한 줄로도 안 들어갈 때만 그 언어 사전의 음절 자리에서 하이픈으로(SwiftUI Text 는 하이픈을 넣지 않는다)
        body
        hyphenated(source) ?? AnyView(body)
      } else {
        MatchWordWrap(limit: square ? squareWrap(source, rubySize: bodyRuby) : nil) { body }
      }
    }
  }

  /// 하이픈으로 끊은 줄 — 폭을 알기 전이면 nil(body 로 줄바꿈). 글꼴 · 크기 · 행간은 RubyLine 과 같은 토큰 값, 줄마다 가운데
  private func hyphenated(_ source: String) -> AnyView? {
    guard let width else { return nil }
    let m = TenseigoTextMetrics(ts.type.body, family: .jp, dynamicTypeSize: dynamicTypeSize, weight: ts.type.jaLine.weight, legibility: legibility)
    // 칸 글 자리 — 글이 넘칠 때 TileInset 이 주는 폭(왼쪽 space.1, 오른쪽 도장 자리)
    let room = Self.tileWidth(width) - TenseigoSpace.s1 - TenseigoComponent.Choice.keySize
    let lines = Self.hyphenLines(source, lang: wordLang, room: room) { NSAttributedString(string: $0, attributes: [.font: m.font, .kern: m.tracking]).size().width }
    return AnyView(
      Text(lines.joined(separator: "\n"))
        .tenseigoText(ts.type.body, family: .jp, weight: ts.type.jaLine.weight)
        .multilineTextAlignment(.center)
        .typesettingLanguage(Locale.Language(identifier: wordLang))
        // 글 자리를 다 쓰고 줄마다 가운데 — 띄어 쓴 구(TFlowLayout .center)와 같은 자리(웹 #38)
        .frame(maxWidth: .infinity)
    )
  }

  /// 칸 글 자리 `room` 에 맞춰 낱말을 줄로 나눈다 — 줄 끝은 그 언어 사전의 음절 자리(CFStringGetHyphenationLocationBeforeIndex)에서 「-」 를 붙여 끊고,
  /// 들어가는 음절 자리가 없으면 글자에서 끊는다(웹 overflow-wrap). 시스템 하이픈(UILabel · TextKit)은 U+2010 을 넣는데 일본어 글꼴에서는 그 글자가 1em 이라 앞에 빈칸이 생긴다
  nonisolated static func hyphenLines(_ word: String, lang: String, room: CGFloat, measure: (String) -> CGFloat) -> [String] {
    let locale = Locale(identifier: lang) as CFLocale
    var lines: [String] = []
    var rest = word
    while measure(rest) > room + TFlowLayout.tolerance, rest.count > 1 {
      let ns = rest as NSString
      var before = ns.length
      var cut: String?
      while true {
        let at = CFStringGetHyphenationLocationBeforeIndex(ns, before, CFRange(location: 0, length: ns.length), 0, locale, nil)
        guard at != kCFNotFound, at > 0, at < before else { break }
        let head = ns.substring(to: at) + "-"
        if measure(head) <= room + TFlowLayout.tolerance {
          cut = head
          rest = ns.substring(from: at)
          break
        }
        before = at
      }
      if let cut {
        lines.append(cut)
        continue
      }
      // 음절 자리로는 안 들어간다 — 앞에서부터 들어가는 데까지 글자로(한 글자는 늘 남긴다)
      var fit = String(rest.prefix(1))
      for c in rest.dropFirst() {
        guard measure(fit + String(c)) <= room + TFlowLayout.tolerance else { break }
        fit.append(c)
      }
      lines.append(fit)
      rest = String(rest.dropFirst(fit.count))
    }
    lines.append(rest)
    return lines
  }

  /// 칸에 그릴 낱말 글자 — 일본어면 후리가나 표기를 뺀 글자, 아니면 적힌 그대로
  nonisolated static func plainWord(_ source: String, lang: String) -> String {
    WordEntryRules.isJapanese(lang) ? Ruby.plain(source) : source
  }

  /// 하이픈으로 끊을 낱말인가 — 일본어가 아니고 띄어쓰기가 없는 한 낱말(띄어 쓴 구는 낱말 사이에서만 줄을 바꾼다, 웹 #40)
  nonisolated static func hyphenates(_ source: String, lang: String) -> Bool {
    !WordEntryRules.isJapanese(lang) && !source.isEmpty && !source.contains(where: \.isWhitespace)
  }

  /// 네모 글자 낱말을 줄 바꿀 폭 — 칸에서 도장 자리를 양쪽에 뺀 폭 + 반 글자(웹 match-word max-width), 후리가나 묶음은 나뉘지 않으니 가장 긴 묶음 폭 아래로는 줄이지 않는다
  private func squareWrap(_ source: String, rubySize: CGFloat) -> CGFloat? {
    guard let width else { return nil }
    let em = TenseigoTextMetrics(ts.type.body, family: .jp, dynamicTypeSize: dynamicTypeSize, legibility: legibility).size
    let segments = Ruby.parse(source)
    let inset = RubyLine.readingOverhang(segments, rubySize: rubySize, em: em)
    let group = segments.filter { $0.reading != nil }.map(\.text.count).max() ?? 0
    return Self.squareWrap(tile: Self.tileWidth(width), em: em, inset: inset, group: group)
  }

  /// 낱말 글자 크기 `style` 에서의 후리가나 크기(웹 --match-ruby-size) — 폭을 알기 전이면 예전 크기(글자 크기 × rubyScale)
  private func wordRuby(_ source: String, style: TenseigoTextStyle, wraps: Bool) -> CGFloat {
    let m = TenseigoTextMetrics(style, family: .jp, dynamicTypeSize: dynamicTypeSize, weight: ts.type.jaLine.weight, legibility: legibility)
    let old = m.size * ts.type.rubyScale
    guard japanese, let width else { return old }
    let segments = Ruby.parse(source)
    let readings = segments.compactMap { s in s.reading.flatMap { $0 == Ruby.blankReading ? nil : (reading: $0.count, base: s.text.count) } }
    let group = segments.filter { $0.reading != nil }.map(\.text.count).max() ?? 0
    // RubyLine 과 같은 칸 단위로 잰다 — 읽기 조각은 통째로, 나머지는 글자마다(칸 사이에는 커닝이 없다)
    func measure(_ t: String) -> CGFloat { NSAttributedString(string: t, attributes: [.font: m.font]).size().width }
    let line = segments.reduce(CGFloat(0)) { w, seg in seg.reading != nil ? w + measure(seg.text) : seg.text.reduce(w) { $0 + measure(String($1)) } }
    let tile = Self.tileWidth(width)
    return Self.wordRubySize(
      readings: readings, line: line, em: m.size, old: old,
      floor: TenseigoTextMetrics.scaled(ts.type.rubyMinSize, dynamicTypeSize: dynamicTypeSize),
      room: tile - TenseigoSpace.s1 - TenseigoComponent.Choice.keySize,
      wrap: wraps ? (even: tile - 2 * TenseigoComponent.Choice.keySize, group: group) : nil
    )
  }

  /// 낱말 칸의 후리가나 크기 — 글자 크기 단계와 줄 수는 예전 크기 `old`(글자 크기 × rubyScale)로 정해 두고, 남는 글 자리만큼만 최소 크기 `floor` 까지 키운다(`old` 아래로는 안 줄인다).
  /// `readings` 는 읽기마다 (읽기 글자 수, 한자 글자 수), `line` 은 후리가나 없는 한 줄 글 폭, `room` 은 칸 글 자리.
  /// 한 줄에 들어가던 낱말은 한 줄 그대로, 줄 바꾼 네모 글자 낱말(`wrap` — 칸 − 2 × keySize, 가장 긴 묶음 글자 수)은 한 줄 글자 수와 묶음 폭이 글 자리 안인 만큼만. 그 밖의 줄 바꾼 낱말은 `old`(웹 --match-r-wrap 0px)
  nonisolated static func wordRubySize(readings: [(reading: Int, base: Int)], line: CGFloat, em: CGFloat, old: CGFloat, floor: CGFloat, room: CGFloat, wrap: (even: CGFloat, group: Int)?) -> CGFloat {
    guard !readings.isEmpty, floor > old else { return old }
    let tolerance = TFlowLayout.tolerance
    // 크기 `size` 에서 읽기가 한자 밖으로 한쪽에 나가는 가장 큰 폭
    func over(_ size: CGFloat) -> CGFloat { readings.reduce(0) { Swift.max($0, (CGFloat($1.reading) * size - CGFloat($1.base) * em) / 2) } }
    // 한쪽에 나가는 폭이 `most` 이하인 가장 큰 크기
    func largest(within most: CGFloat) -> CGFloat { readings.map { (2 * most + CGFloat($0.base) * em) / CGFloat($0.reading) }.min() ?? old }
    let overOld = over(old)
    // 한 줄 자리 — 네모 글자 낱말은 MatchWordWrap 이 묶음 하나뿐이 아니면 칸 − 2 × keySize + 반 글자에서 줄을 바꾼다
    let lineRoom = wrap.map { CGFloat($0.group) * em < line ? Swift.min(room, $0.even + em / 2) : room } ?? room
    if line + 2 * overOld <= lineRoom {
      return Swift.max(old, Swift.min(floor, largest(within: (lineRoom - tolerance - line) / 2)))
    }
    guard let wrap else { return old }
    // 예전 크기로 정해진 한 줄 글자 수(MatchWordWrap · TFlowLayout 과 같은 셈)
    let limit = Swift.min(room, Swift.max(wrap.even + em / 2, CGFloat(wrap.group) * em + 2 * overOld))
    let perLine = ((limit - 2 * overOld + tolerance) / em).rounded(.down)
    var most = (room - tolerance - perLine * em) / 2
    if CGFloat(wrap.group) < perLine { most = Swift.min(most, (wrap.even + em / 2 - tolerance - perLine * em) / 2) }
    // 나뉘지 않는 가장 긴 묶음 + 넘침도 글 자리 안(웹 --match-r-wrap 둘째 항)
    most = Swift.min(most, (room - tolerance - CGFloat(wrap.group) * em) / 2)
    return Swift.max(old, Swift.min(floor, largest(within: most)))
  }

  /// 격자 칸 하나의 폭 — 두 열, 사이 space.3(EqualTiles)
  nonisolated static func tileWidth(_ width: CGFloat) -> CGFloat { (width - TenseigoSpace.s3) / 2 }

  /// 네모 글자 낱말을 줄 바꿀 폭 — max(칸 − 2 × choice.keySize + 반 글자, 가장 긴 후리가나 묶음 + 양옆 읽기 자리). `inset` 은 넓은 읽기 자리 한쪽 폭
  nonisolated static func squareWrap(tile: CGFloat, em: CGFloat, inset: CGFloat, group: Int) -> CGFloat {
    Swift.max(tile - 2 * TenseigoComponent.Choice.keySize + em / 2, CGFloat(group) * em + 2 * inset)
  }

  private func state(_ side: Side, _ id: String) -> TChoiceCardState {
    if matched.contains(id) { return .correct }
    if let wrong, (side == .word ? wrong.word : wrong.meaning) == id { return .wrong }
    if let sel, sel.side == side, sel.id == id { return .selected }
    return .idle
  }

  private func press(_ side: Side, _ id: String) {
    let t = ts.messages.ui
    wrong = nil
    guard let current = sel, current.side != side else {
      let off = sel?.side == side && sel?.id == id
      if !off { picks += 1 }
      sel = off ? nil : (side, id)
      return
    }
    let word = side == .word ? id : current.id
    let meaning = side == .meaning ? id : current.id
    sel = nil
    attempts += 1
    if word == meaning {
      var next = matched
      next.insert(word)
      hits += 1
      if let external { external.wrappedValue = next } else { own = next }
      let done = pairs.allSatisfy { next.contains($0.id) }
      let p = pairs.first { $0.id == word }
      // 일본어가 아닌 낱말은 알림 안에서도 화면 언어 그대로(웹과 같음)
      let word = Self.plainWord(p?.word ?? "", lang: wordLang)
      AccessibilityNotification.Announcement(done ? AttributedString(t.matchDone) : japanese ? Ruby.fill(t.matchHit, ja: "word", word, ["meaning": p?.meaning ?? ""]) : Ruby.fill(t.matchHit, "word", AttributedString(word), ["meaning": p?.meaning ?? ""])).post()
      if done { onComplete?(TMatchStats(pairs: pairs.count, attempts: attempts, mistakes: mistakes)) }
    } else {
      mistakes += 1
      misses += 1
      wrong = (word, meaning)
      wrongToken += 1
      AccessibilityNotification.Announcement(t.matchMiss).post()
    }
  }

  // MARK: 좁은 칸 — 웹 @max-match-pairs

  /// 부품 폭이 다섯 글자 낱말이 jaLine 으로 들어가는 가장 좁은 폭보다 좁은가
  nonisolated static func narrow(_ width: CGFloat) -> Bool { width < TenseigoContainer.matchPairs }

  /// 낱말 글자 크기 — 좁으면 body, 아니면(폭을 아직 모를 때도) jaLine. 굵기는 늘 jaLine 것을 쓴다
  nonisolated static func wordStyle(width: CGFloat?, _ type: TenseigoTypeScale) -> TenseigoTextStyle {
    width.map(narrow) == true ? type.body : type.jaLine
  }

  // MARK: 씨앗 섞기 — 웹 lib/random 의 mulberry32 + Fisher–Yates 와 같은 순서

  nonisolated static func shuffle<T>(_ items: [T], seed: Int) -> [T] {
    var a = UInt32(truncatingIfNeeded: seed)
    func next() -> Double {
      a = a &+ 0x6D2B79F5
      var t = (a ^ (a >> 15)) &* (1 | a)
      t = (t &+ ((t ^ (t >> 7)) &* (61 | t))) ^ t
      return Double(t ^ (t >> 14)) / 4_294_967_296
    }
    var out = items
    var i = out.count - 1
    while i > 0 {
      let j = Int(next() * Double(i + 1))
      out.swapAt(i, j)
      i -= 1
    }
    return out
  }
}

/// 칸을 열 우선으로(첫 열을 위에서 아래로, 그다음 열) 놓고 모든 칸을 가장 높은 칸 높이에 맞춘다(웹 grid auto-rows-fr)
private struct EqualTiles: Layout {
  let columns: Int
  let spacing: CGFloat
  let rowSpacing: CGFloat

  /// 폭을 정해 주지 않을 때(ideal 크기를 물을 때)의 열 폭
  static let fallbackColumn: CGFloat = 192 // tokens-only: 크기 제안이 없을 때의 열 하나 폭(칸 두 줄 글자가 들어가는 정도)

  private func geometry(_ proposal: ProposedViewSize, _ subviews: Subviews) -> (width: CGFloat, cell: CGSize, rows: Int) {
    let width = proposal.width ?? Self.fallbackColumn * CGFloat(columns)
    let colWidth = (width - spacing * CGFloat(columns - 1)) / CGFloat(columns)
    let rows = (subviews.count + columns - 1) / columns
    let height = subviews.map { $0.sizeThatFits(ProposedViewSize(width: colWidth, height: nil)).height }.max() ?? 0
    return (width, CGSize(width: colWidth, height: height), rows)
  }

  func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize {
    let g = geometry(proposal, subviews)
    return CGSize(width: g.width, height: CGFloat(g.rows) * g.cell.height + CGFloat(Swift.max(0, g.rows - 1)) * rowSpacing)
  }

  func placeSubviews(in bounds: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
    let g = geometry(ProposedViewSize(width: bounds.width, height: nil), subviews)
    for (i, v) in subviews.enumerated() {
      let col = i / g.rows
      let row = i % g.rows
      let at = CGPoint(x: bounds.minX + CGFloat(col) * (g.cell.width + spacing), y: bounds.minY + CGFloat(row) * (g.cell.height + rowSpacing))
      v.place(at: at, proposal: ProposedViewSize(g.cell))
    }
  }
}

/// 줄 바꿀 폭을 `limit` 아래로 묶는다(넘겨받은 폭이 더 좁으면 그 폭) — 덩이는 실제 줄 폭만큼이라 바깥(TileInset)이 칸 가운데에 둔다
private struct MatchWordWrap: Layout {
  let limit: CGFloat?

  private func inner(_ proposal: ProposedViewSize) -> ProposedViewSize {
    guard let limit, let width = proposal.width else { return proposal }
    return ProposedViewSize(width: Swift.min(width, limit), height: proposal.height)
  }

  func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize {
    subviews.first?.sizeThatFits(inner(proposal)) ?? .zero
  }

  func placeSubviews(in bounds: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
    subviews.first?.place(at: bounds.origin, proposal: inner(ProposedViewSize(width: bounds.width, height: bounds.height)))
  }
}
