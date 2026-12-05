import SwiftUI

/// 말하기 결과 — 알아들은 문장을 낱말마다 판정 칠(정답 · 오답, 비슷함은 정답 색 점선, 누락은 바탕 없는 짧은 점선)로 보이고, 점수와 내 녹음 · 대사 다시 듣기를 둔다.
/// 말하는 동안은 확정된 낱말 뒤에 받아 적는 중인 글(interim)을 옅게 잇는다. 판정은 색만이 아니라 선 모양과 읽어 주는 글로도 알린다.
/// `variant: .compact` 는 표 칸용 — 점수 · 소리 · 낱말 상자 없이 판정 바탕 · 밑줄만 칠한 글이 칸 폭에서 줄을 바꾸고, 비면 「인식된 말 없음」.
/// `wordLang` 이 일본어가 아니면(영어 문장 등) 후리가나 표기를 읽지 않고 글자 그대로 기본 글꼴로 그린다 — 낱말 · 받아 적는 중인 글만 그 언어로 읽고, 판정 글자 · 빈 상태는 화면 언어로 읽는다.
public struct TSpeechResult: View {
  /// 낱말 하나의 판정 — 맞음 · 비슷함 · 다름 · 누락(본보기에 있는데 말하지 않은 낱말)
  public enum Judge: Sendable, CaseIterable {
    case correct, close, wrong, missing
  }

  /// `.default` 는 낱말 칠 상자 · 점수 · 다시 듣기, `.compact` 는 표 칸 · 목록 한 줄에 넣는 글자만 모양
  public enum Variant: Sendable, CaseIterable {
    case `default`, compact
  }

  /// 알아들은 낱말 — `{漢字|かんじ}` 표기, judge 가 없으면 판정 전(칠하지 않는다)
  public struct Word: Sendable, Equatable {
    public let text: String
    public let judge: Judge?

    public init(_ text: String, judge: Judge? = nil) {
      self.text = text
      self.judge = judge
    }
  }

  private let words: [Word]
  private let variant: Variant
  private let interim: String?
  private let score: Double?
  private let scoreLabel: String?
  private let recordingSrc: URL?
  private let modelSrc: URL?
  private let modelSlowSrc: URL?
  private let label: String?
  private let wordLang: String
  @Environment(\.tenseigo) private var ts

  /// `score` 는 0~100(없으면 그리지 않는다), `recordingSrc` 를 주면 「내 녹음 듣기」, `modelSrc` 를 주면 「대사 듣기」 + ゆっくり — 점수 · 소리는 `.compact` 에서 그리지 않는다.
  /// `.compact` 의 글 크기 · 색은 놓인 곳(표 칸 등)의 글자 스타일을 따른다. 관리 화면 표에서는 `label` 을 「인식 결과」처럼 넘긴다.
  /// `wordLang` 은 낱말 · 받아 적는 중인 글의 언어(BCP 47, 예: "en") — ja · ja-… · ja_… 이거나 비면 일본어 모양(후리가나 · 일본어 글꼴)
  public init(words: [Word] = [], variant: Variant = .default, interim: String? = nil, score: Double? = nil, scoreLabel: String? = nil, recordingSrc: URL? = nil, modelSrc: URL? = nil, modelSlowSrc: URL? = nil, label: String? = nil, wordLang: String = "ja") {
    self.words = words
    self.variant = variant
    self.interim = interim
    self.score = score
    self.scoreLabel = scoreLabel
    self.recordingSrc = recordingSrc
    self.modelSrc = modelSrc
    self.modelSlowSrc = modelSlowSrc
    self.label = label
    self.wordLang = wordLang
  }

  private var ja: Bool { WordEntryRules.isJapanese(wordLang) }

  public var body: some View {
    if variant == .compact { compact } else { full }
  }

  private var full: some View {
    let t = ts.messages.ui
    let l = ts.messages.learn
    return VStack(alignment: .leading, spacing: TenseigoSpace.s4) {
      if let score {
        let n = Self.clamp(score)
        let name = scoreLabel ?? t.speechScore
        HStack(alignment: .firstTextBaseline, spacing: TenseigoSpace.s2) {
          Text(name).tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted)
          Text(TenseigoMessages.fill(t.ratingStar, ["n": n])).monospacedDigit().tenseigoText(ts.type.title, weight: .bold).foregroundStyle(ts.colors.text)
        }
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(TenseigoMessages.fill(t.ratingOf, ["label": name, "max": 100, "n": n]))
      }
      TFlowLayout(spacing: TenseigoSpace.s1, lineSpacing: TenseigoSpace.s2) {
        ForEach(Array(words.enumerated()), id: \.offset) { _, w in word(w) }
        if let interim {
          Text(Self.spoken(interim, lang: wordLang)).tenseigoText(ts.type.jaLine, family: ja ? .jp : .sans).foregroundStyle(ts.colors.textSubtle)
            .padding(.horizontal, TenseigoSpace.s1)
        }
      }
      if modelSrc != nil || recordingSrc != nil {
        TFlowLayout(spacing: TenseigoSpace.s6, lineSpacing: TenseigoSpace.s3) {
          if let modelSrc {
            HStack(spacing: TenseigoSpace.s2) {
              TAudioButton(src: modelSrc, slowSrc: modelSlowSrc, size: .md)
              Text(l.listenLine).tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted).accessibilityHidden(true)
            }
          }
          if let recordingSrc {
            HStack(spacing: TenseigoSpace.s2) {
              TAudioButton(src: recordingSrc, size: .md, slow: false, label: t.speechMine)
              Text(t.speechMine).tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted).accessibilityHidden(true)
            }
          }
        }
      }
    }
    .accessibilityElement(children: .contain)
    .accessibilityLabel(label ?? t.speechResult)
  }

  /// 글자만 모양 — 낱말을 한 `Text` 로 이어 붙여 칸 폭에서 글처럼 줄을 바꾼다. 글꼴 · 색은 놓인 곳의 것을 물려받는다(웹은 칸의 글 크기를 상속)
  private var compact: some View {
    let t = ts.messages.ui
    let l = ts.messages.learn
    let c = ts.colors
    let empty = words.isEmpty && (interim ?? "").isEmpty
    return Group {
      if empty {
        Text(t.speechEmpty).foregroundStyle(c.textSubtle)
      } else {
        Text(Self.compactText(words: words, interim: interim, lang: wordLang, colors: c))
          .accessibilityLabel(Text(Self.compactSpoken(words: words, interim: interim, lang: wordLang, l)))
      }
    }
    // 움직임을 걸지 않는다 — 칠이 글자 런 속성이라 따로 움직일 층이 없어, 걸면 글 전체가 겹쳐 바뀌고 칸 높이만 미끄러진다
    .accessibilityElement(children: .contain)
    .accessibilityLabel(label ?? t.speechResult)
  }

  private func word(_ w: Word) -> some View {
    let l = ts.messages.learn
    let shape = RoundedRectangle(cornerRadius: TenseigoRadius.sm)
    let fade = TenseigoEase.standard(TenseigoDuration.base)
    // 판정 움직임은 바탕 · 테두리에만(웹 transition-[background-color,box-shadow]) — 낱말 글자 · 폭은 따라 움직이지 않는다
    return Group {
      if ja {
        TRubyText(w.text)
      } else {
        // 일본어가 아니면 표기를 풀지 않고 기본 글꼴 — 글 크기 · 줄 높이는 일본어 모양과 같은 jaLine
        Text(Self.spoken(w.text, lang: wordLang)).tenseigoText(ts.type.jaLine)
      }
    }
    .foregroundStyle(w.judge == .missing ? ts.colors.textMuted : ts.colors.text)
    .padding(.horizontal, TenseigoSpace.s1)
    .background {
      ZStack {
        // 누락은 말하지 않은 빈자리라 바탕을 칠하지 않는다
        if let j = w.judge, j != .missing { shape.fill(j == .wrong ? ts.colors.wrongSoft : ts.colors.correctSoft) }
      }
      .animation(fade, value: w.judge)
    }
    .overlay {
      ZStack {
        if let j = w.judge {
          // 정답 · 오답은 채점 칸과 같은 1.5, 비슷함은 2 긴 점선, 누락은 2 짧은 점선(웹 choiceLook · outline-2 dashed · dotted)
          let line = Self.outline(j)
          shape.strokeBorder(Self.tone(line.tone, ts.colors), style: StrokeStyle(lineWidth: line.width, dash: line.dash))
        }
      }
      .animation(fade, value: w.judge)
    }
    .accessibilityElement(children: .ignore)
    .accessibilityLabel(Text(Self.wordLabel(w, lang: wordLang, l)))
  }

  /// 보이고 읽히는 낱말 글자 — 일본어는 후리가나 표기를 뺀 글자, 아니면 표기를 풀지 않고 그대로(웹 rubyPlain, WordEntryRules.listenWord 와 같은 규칙)
  nonisolated static func wordText(_ text: String, lang: String) -> String {
    WordEntryRules.isJapanese(lang) ? Ruby.plain(text) : text
  }

  /// 낱말의 언어를 단 글 — 화면 읽기가 그 언어 발음으로 읽는다(일본어 모양이면 "ja")
  nonisolated static func spoken(_ text: String, lang: String) -> AttributedString {
    var out = AttributedString(text)
    out.languageIdentifier = WordEntryRules.isJapanese(lang) ? "ja" : lang
    return out
  }

  /// 낱말 하나를 읽는 이름 — 낱말만 그 언어, 「, 판정」은 화면 언어(그냥 문자열로 덮으면 낱말 언어가 사라진다)
  nonisolated static func wordLabel(_ w: Word, lang: String, _ l: TenseigoMessages.Learn) -> AttributedString {
    var out = spoken(wordText(w.text, lang: lang), lang: lang)
    if let j = w.judge { out += AttributedString(", " + judgeText(j, l)) }
    return out
  }

  /// 점수는 0~100 정수(웹 `clampScore`)
  nonisolated static func clamp(_ n: Double) -> Int {
    n.isFinite ? Int(Swift.min(100, Swift.max(0, n)).rounded()) : 0
  }

  nonisolated static func judgeText(_ j: Judge, _ l: TenseigoMessages.Learn) -> String {
    switch j {
    case .correct: l.correct
    case .close: l.partial
    case .wrong: l.wrong
    case .missing: l.missing
    }
  }

  /// 판정 색 — 색 값은 화면에서 고르고, 표는 어느 색인지만 정한다(테스트가 표를 고정)
  enum Tone: Equatable { case correct, wrong, borderInput, textMuted }

  nonisolated static func tone(_ t: Tone, _ c: TenseigoColors) -> Color {
    switch t {
    case .correct: c.correct
    case .wrong: c.wrong
    case .borderInput: c.borderInput
    case .textMuted: c.textMuted
    }
  }

  struct Outline: Equatable {
    var tone: Tone
    var width: CGFloat
    var dash: [CGFloat]
  }

  /// 기본 모양 낱말 상자의 테두리 — 비슷함은 긴 점선, 누락은 선 굵기만큼의 짧은 점선(웹 outline-dotted)
  nonisolated static func outline(_ j: Judge) -> Outline {
    switch j {
    case .correct: Outline(tone: .correct, width: ChoiceLook.graded, dash: [])
    case .wrong: Outline(tone: .wrong, width: ChoiceLook.graded, dash: [])
    case .close: Outline(tone: .correct, width: ChoiceGeometry.ring, dash: [TenseigoSpace.s1])
    case .missing:
      // 점 길이 = 선 굵기(웹 outline-dotted)
      Outline(tone: .borderInput, width: ChoiceGeometry.ring, dash: [ChoiceGeometry.ring])
    }
  }

  /// 글자만 모양의 한 낱말 — 바탕(soft) · 밑줄 모양 · 밑줄 색 · 옅은 글자(웹 TEXT_LOOK)
  struct Mark: Equatable {
    enum Line: Equatable { case solid, dash, dot }
    var fill: Tone?
    var line: Line?
    var lineTone: Tone?
    var muted = false
  }

  /// 글자 색은 본문 색 그대로 둔다 — 정답 색 글자는 밝은 바탕에서 대비 4.5 가 안 되어 판정 색은 바탕 · 밑줄에만 쓴다
  nonisolated static func mark(_ j: Judge) -> Mark {
    switch j {
    case .correct: Mark(fill: .correct)
    case .close: Mark(fill: .correct, line: .dash, lineTone: .correct)
    case .wrong: Mark(fill: .wrong, line: .solid, lineTone: .wrong)
    // 밑줄 색은 글자 색(웹 decoration 색을 주지 않아 currentColor)
    case .missing: Mark(line: .dot, lineTone: .textMuted, muted: true)
    }
  }

  /// 글자만 모양의 보이는 글 — 낱말 사이는 띄어 쓰고(웹 me-1), 칠은 낱말에만 닿는다
  nonisolated static func compactText(words: [Word], interim: String?, lang: String = "ja", colors c: TenseigoColors) -> AttributedString {
    var out = AttributedString()
    for (i, w) in words.enumerated() {
      if i > 0 { out += AttributedString(" ") }
      var run = spoken(wordText(w.text, lang: lang), lang: lang)
      if let j = w.judge {
        let m = mark(j)
        if let f = m.fill { run.backgroundColor = f == .wrong ? c.wrongSoft : c.correctSoft }
        if m.muted { run.foregroundColor = c.textMuted }
        if let line = m.line {
          let pattern: Text.LineStyle.Pattern = switch line {
          case .solid: .solid
          case .dash: .dash
          case .dot: .dot
          }
          run.underlineStyle = Text.LineStyle(pattern: pattern, color: m.lineTone.map { tone($0, c) })
        }
      }
      out += run
    }
    if let interim, !interim.isEmpty {
      if !words.isEmpty { out += AttributedString(" ") }
      var run = spoken(interim, lang: lang)
      run.foregroundColor = c.textSubtle
      out += run
    }
    return out
  }

  /// 글자만 모양을 읽는 글 — 낱말마다 뒤에 「, 판정」(웹 sr-only)
  nonisolated static func compactSpoken(words: [Word], interim: String?, lang: String = "ja", _ l: TenseigoMessages.Learn) -> AttributedString {
    var out = AttributedString()
    for (i, w) in words.enumerated() {
      if i > 0 { out += AttributedString(" ") }
      out += wordLabel(w, lang: lang, l)
    }
    if let interim, !interim.isEmpty {
      if !words.isEmpty { out += AttributedString(" ") }
      out += spoken(interim, lang: lang)
    }
    return out
  }
}
