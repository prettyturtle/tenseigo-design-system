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
/// 같은 줄에서 다시 누르면 고른 것을 바꾸고, 고른 칸을 또 누르면 풀린다. 결과는 화면 읽기로 알린다
public struct TMatchPairs: View {
  private enum Side { case word, meaning }

  private let pairs: [TMatchPair]
  private let seed: Int
  private let external: Binding<Set<String>>?
  private let onComplete: ((TMatchStats) -> Void)?
  private let wordsLabel: String?
  private let meaningsLabel: String?
  @State private var own: Set<String>
  @State private var sel: (side: Side, id: String)?
  @State private var wrong: (word: String, meaning: String)?
  @State private var wrongToken = 0
  @State private var attempts = 0
  @State private var mistakes = 0
  @State private var picks = 0
  @State private var hits = 0
  @State private var misses = 0
  @Environment(\.tenseigo) private var ts

  /// `seed` 는 뜻 줄을 섞는 씨앗(같으면 늘 같은 순서 — 웹과 같은 수열). 낱말 줄은 넘긴 순서 그대로. `matched` 를 주면 맞힌 짝을 부모가 가진다
  public init(pairs: [TMatchPair], seed: Int = 1, matched: Binding<Set<String>>? = nil, defaultMatched: Set<String> = [], wordsLabel: String? = nil, meaningsLabel: String? = nil, onComplete: ((TMatchStats) -> Void)? = nil) {
    self.pairs = pairs
    self.seed = seed
    external = matched
    _own = State(initialValue: defaultMatched)
    self.wordsLabel = wordsLabel
    self.meaningsLabel = meaningsLabel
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
    let name = side == .word ? Ruby.plain(p.word) : p.meaning
    return ChoiceShell(state: s, layout: .tile, markAt: .tile, haptics: false, selectedOnly: true, label: (side == .word ? Text(TRubyText.japanese(name)) : Text(name)) + Text(result.map { ", \($0)" } ?? ""), onSelect: { press(side, p.id) }) {
      if side == .word {
        TRubyText(p.word, pron: p.pron)
      } else {
        Text(p.meaning).tenseigoText(ts.type.body, weight: .semibold)
      }
    }
    .foregroundStyle(ts.colors.text)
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
      AccessibilityNotification.Announcement(done ? AttributedString(t.matchDone) : Ruby.fill(t.matchHit, ja: "word", Ruby.plain(p?.word ?? ""), ["meaning": p?.meaning ?? ""])).post()
      if done { onComplete?(TMatchStats(pairs: pairs.count, attempts: attempts, mistakes: mistakes)) }
    } else {
      mistakes += 1
      misses += 1
      wrong = (word, meaning)
      wrongToken += 1
      AccessibilityNotification.Announcement(t.matchMiss).post()
    }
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
