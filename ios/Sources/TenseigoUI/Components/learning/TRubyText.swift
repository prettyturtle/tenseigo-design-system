import CoreText
import SwiftUI

/// 후리가나 표기 `{글자|읽기}` 다루기 — 웹 lib/ruby.ts 와 같은 규칙
enum Ruby {
  struct Segment: Equatable, Sendable {
    var text: String
    /// 후리가나. 없으면 그냥 글자
    var reading: String?
  }

  /// `{今日|きょう}もお{疲|つか}れ。` → 조각들
  static func parse(_ source: String) -> [Segment] {
    var out: [Segment] = []
    var rest = Substring(source)
    while let m = rest.firstMatch(of: #/\{([^|{}]+)\|([^{}]+)\}/#) {
      if m.range.lowerBound > rest.startIndex { out.append(Segment(text: String(rest[..<m.range.lowerBound]))) }
      out.append(Segment(text: String(m.1), reading: String(m.2)))
      rest = rest[m.range.upperBound...]
    }
    if !rest.isEmpty { out.append(Segment(text: String(rest))) }
    return out
  }

  /// 자리만 잡는 읽기(전각 빈칸) — 후리가나 없는 조각이 후리가나 조각과 높이를 맞출 때
  static let blankReading = "\u{3000}"

  /// 후리가나를 뺀 글자 — 읽어 주는 이름 · 비교용
  static func plain(_ source: String) -> String { parse(source).map(\.text).joined() }

  /// 글 그대로인 글(plainRuby) 의 읽어 줄 글 — 후리가나 조각의 글자만 일본어 음성으로, 바깥 글은 언어를 정하지 않는다. 한 덩어리라 조각 앞뒤에서 끊어 읽지 않는다
  static func plainSpoken(_ source: String) -> AttributedString {
    parse(source).reduce(into: AttributedString()) { out, s in
      var piece = AttributedString(s.text)
      if s.reading != nil { piece.languageIdentifier = "ja" }
      out += piece
    }
  }

  /// 글에 후리가나 조각이 있나 — 없으면 plainRuby 도 글 그대로(Text 한 장)로 그린다
  static func hasReading(_ source: String) -> Bool { parse(source).contains { $0.reading != nil } }

  /// 읽어 주는 이름 · 알림 — 조각을 쉼표로 잇고 일본어 조각만 일본어 음성으로(한국어 음성은 私 를 「사」 로 읽는다). 빈 조각은 뺀다
  static func spoken(_ parts: [(text: String, ja: Bool)]) -> AttributedString {
    var out = AttributedString()
    for (i, p) in parts.filter({ !$0.text.isEmpty }).enumerated() {
      if i > 0 { out += AttributedString(", ") }
      var piece = AttributedString(p.text)
      if p.ja { piece.languageIdentifier = "ja" }
      out += piece
    }
    return out
  }

  /// 문구 틀을 채우되 `{key}` 자리의 일본어만 일본어 음성으로 — 나머지 자리는 `values` 로 채운 그냥 글
  static func fill(_ template: String, ja key: String, _ japanese: String, _ values: [String: String] = [:]) -> AttributedString {
    var ja = AttributedString(japanese)
    ja.languageIdentifier = "ja"
    return fill(template, key, ja, values)
  }

  /// `{key}` 자리에 언어 표시가 붙은 글을 그대로 끼운다
  static func fill(_ template: String, _ key: String, _ value: AttributedString, _ values: [String: String] = [:]) -> AttributedString {
    let filled = TenseigoMessages.fill(template, values)
    guard let r = filled.range(of: "{\(key)}") else { return AttributedString(filled) }
    return AttributedString(String(filled[..<r.lowerBound])) + value + AttributedString(String(filled[r.upperBound...]))
  }

  /// 노래방 강조 — 이미 말한 글자 수. 쓰지 않으면(progress · timings 둘 다 없음) nil (웹 `spokenCount`)
  static func spokenCount(total: Int, progress: Double?, timings: [Double]?, currentTime: Double?) -> Int? {
    if let timings {
      guard let currentTime, currentTime.isFinite else { return 0 }
      return Swift.min(total, timings.filter { $0 <= currentTime }.count)
    }
    guard let progress else { return nil }
    return progress.isFinite ? Int((Swift.min(1, Swift.max(0, progress)) * Double(total)).rounded(.down)) : 0
  }

  /// 줄 머리에 못 오는 글자 · 줄 끝에 못 오는 글자 — 웹 line-break: strict(styles.css 의 일본어)와 같은 금칙
  static let noLineStart: Set<Character> = Set("、。，．・：；？！）」』】〕〉》〙〗〟’”｠»ゝゞヽヾーぁぃぅぇぉっゃゅょゎゕゖァィゥェォッャュョヮヵヶㇰㇱㇲㇳㇴㇵㇶㇷㇸㇹㇺㇻㇼㇽㇾㇿ々〻‐゠–〜～…‥)]},.!?:;")
  static let noLineEnd: Set<Character> = Set("（「『【〔〈《〘〖〝‘“｟«([{")

  /// 칸 `text` 가 앞 칸 `previous` 와 같은 줄에 있어야 하나. `words` 면 띄어 쓴 낱말 단위로 — 네모가 아닌 글자끼리는 붙이고, 띄어쓰기는 줄 머리에 두지 않는다
  static func glued(_ text: String, after previous: String?, words: Bool = false) -> Bool {
    guard let previous, let first = text.first, let last = previous.last else { return false }
    if noLineStart.contains(first) || noLineEnd.contains(last) { return true }
    guard words else { return false }
    if first.isWhitespace { return true }
    return !last.isWhitespace && !isSquare(first) && !isSquare(last)
  }

  /// 1em 네모 글자인가 — 가나 · 한자 · 전각 부호(괄호 · 호환 한자 · 부수 · 확장 한자 포함, 뒤에 탁점 · 이체자 선택자가 붙어도). 웹 MatchPairs 의 squareChar 와 같은 범위
  static func isSquare(_ c: Character) -> Bool {
    let scalars = c.unicodeScalars
    guard let head = scalars.first?.value else { return false }
    let base: [ClosedRange<UInt32>] = [0x2E80...0x2FDF, 0x3000...0x30FF, 0x31F0...0x31FF, 0x3200...0x33FF, 0x3400...0x9FFF, 0xF900...0xFAFF, 0xFF01...0xFF60, 0xFFE0...0xFFE6, 0x20000...0x3134F]
    let marks: [ClosedRange<UInt32>] = [0x3099...0x309A, 0xFE00...0xFE0F, 0xE0100...0xE01EF]
    return base.contains { $0.contains(head) } && scalars.dropFirst().allSatisfy { s in marks.contains { $0.contains(s.value) } }
  }

  /// 글자가 모두 네모인가 — 띄어쓰기 · 반각 부호 · 라틴 글자 · 숫자가 하나라도 있으면 아니다
  static func allSquare(_ s: String) -> Bool { !s.isEmpty && s.allSatisfy(isSquare) }

  /// 타자기 칸 수 — 후리가나가 붙은 조각은 통째로 한 칸(웹 `typewriterUnits`)
  static func units(_ segments: [Segment]) -> Int {
    segments.reduce(0) { $0 + ($1.reading != nil ? 1 : $1.text.count) }
  }
}

/// 후리가나가 붙은 일본어(DESIGN.md 3장 규칙) — 읽기는 낱말 단위로 한자 위 가운데, 글자마다 띄워 나누지 않고 읽기가 길어도 한자를 벌리지 않는다(옆 글자 위로 걸친다).
/// 읽기와 한자 사이 틈은 ts.type.rubyGap, 읽기는 본문의 rubyScale 배(가장 작게 rubyMinSize — 큰 글자 설정을 따라 키운 값) · rubyWeight. 글자 크기는 `style`(기본 일본어 대사 jaLine — 행간이 넓어 읽기 자리가 있다).
/// 노래방 강조는 `progress`(말한 비율) 또는 `timings` + `currentTime`(글자마다 시작 초). 화면 읽기는 읽기 없이 글자와 발음 줄을 읽는다.
public struct TRubyText: View {
  private var segments: [Ruby.Segment]
  private let style: TenseigoTextStyle?
  private var weight: Font.Weight?
  /// 한자보다 넓은 읽기만큼 양옆에 자리를 둔다(부품 안에서만 — MatchPairs 칸)
  private var containReadings = false
  /// 띄어 쓴 낱말 단위로 줄을 바꾸고(라틴 낱말은 줄보다 길 때만 끊는다) 줄마다 놓을 자리 — MatchPairs 칸
  private var wordBreak = false
  private var alignment: TFlowLayout.RowAlignment = .start
  /// 후리가나 크기를 부품이 정할 때(MatchPairs 칸 — 칸에 들어가는 만큼만 최소 크기까지). 없으면 RubyLine.rubySize
  private var rubySize: CGFloat?
  /// 글의 언어 — 일본어가 아니면 후리가나 표기를 읽지 않고 적힌 글자 그대로, 읽기 · 조판을 그 언어로(MatchPairs wordLang)
  private var lang = "ja"
  private let pron: String?
  private let showReading: Bool
  private let progress: Double?
  private let timings: [Double]?
  private let currentTime: Double?
  @Environment(\.tenseigo) private var ts

  /// `source` 는 `{漢字|かんじ}` 표기, `pron` 은 일본어 아래 한국어 발음 줄, `showReading: false` 면 후리가나를 숨긴다(자리도 비운다)
  public init(_ source: String, style: TenseigoTextStyle? = nil, pron: String? = nil, showReading: Bool = true, progress: Double? = nil, timings: [Double]? = nil, currentTime: Double? = nil) {
    segments = Ruby.parse(source)
    self.style = style
    self.pron = pron
    self.showReading = showReading
    self.progress = progress
    self.timings = timings
    self.currentTime = currentTime
  }

  /// 부품 안에서만 — `weight` 는 단계와 다른 굵기, `readingRoom` 이면 후리가나 없는 글도 보이지 않는 읽기 줄을 둔다(한 무리의 높이를 맞출 때. 웹 전각 빈칸 읽기와 같다)
  init(_ source: String, style: TenseigoTextStyle, weight: Font.Weight?, readingRoom: Bool, containReadings: Bool = false, wordBreak: Bool = false, alignment: TFlowLayout.RowAlignment = .start, lang: String = "ja", rubySize: CGFloat? = nil) {
    self.init(source, style: style)
    self.rubySize = rubySize
    self.lang = WordEntryRules.language(lang)
    if self.lang != "ja" { segments = [Ruby.Segment(text: source, reading: nil)] }
    self.weight = weight
    self.containReadings = containReadings
    self.wordBreak = wordBreak
    self.alignment = alignment
    if readingRoom && !Ruby.hasReading(source) { segments = [Ruby.Segment(text: Ruby.plain(source), reading: Ruby.blankReading)] }
  }

  public var body: some View {
    let total = segments.reduce(0) { $0 + $1.text.count }
    let spoken = Ruby.spokenCount(total: total, progress: progress, timings: timings, currentTime: currentTime)
    VStack(alignment: .leading, spacing: 0) {
      RubyLine(segments: segments, style: style ?? ts.type.jaLine, family: .jp, showReading: showReading, spoken: spoken, revealed: nil, weight: weight, containReadings: containReadings, wordBreak: wordBreak, alignment: alignment, rubySize: rubySize)
        // 접근성 모양을 글 한 장으로 바꾼다 — .ignore 요소는 바깥(ChatThread 대사 줄)이 accessibilityElement 를 다시 걸면 글자 칸이 낱낱이 새어 나온다
        .accessibilityRepresentation { RubySpoken(label: Text(Self.spoken(segments.map(\.text).joined(), lang: lang))) }
        .modifier(Typesetting(lang: lang))
      if let pron {
        Text(pron).tenseigoText(ts.type.pron).foregroundStyle(ts.colors.pron)
      }
    }
    .accessibilityElement(children: .contain)
  }

  /// 일본어로 읽히게 언어를 붙인 글
  nonisolated static func japanese(_ s: String) -> AttributedString { spoken(s, lang: "ja") }

  /// 그 언어로 읽히게 언어를 붙인 글
  nonisolated static func spoken(_ s: String, lang: String) -> AttributedString {
    var a = AttributedString(s)
    a.languageIdentifier = lang
    return a
  }
}

/// 후리가나 줄 — 글자 하나(후리가나 낱말은 통째로)가 한 칸이고 칸은 줄 높이(style.lineHeight)라 줄바꿈해도 행간이 같다.
/// 읽기는 그 칸 위로 걸쳐 그린다(웹처럼 행간 안). `spoken` 은 노래방 강조 글자 수, `revealed` 는 타자기로 보일 칸 수(숨긴 칸도 자리는 잡는다)
struct RubyLine: View {
  let segments: [Ruby.Segment]
  let style: TenseigoTextStyle
  let family: TenseigoFontFamily
  let showReading: Bool
  let spoken: Int?
  let revealed: Int?
  /// 단계와 다른 굵기(없으면 style 그대로)
  var weight: Font.Weight? = nil
  /// 한자보다 넓은 읽기가 한쪽으로 나가는 가장 큰 폭만큼 양옆을 비운다 — 줄 머리 · 끝 읽기가 상자 밖으로 나가지 않게(웹 match-word 의 --match-ruby)
  var containReadings = false
  var wordBreak = false
  var alignment: TFlowLayout.RowAlignment = .start
  /// 후리가나 크기(없으면 rubySize(textSize:scale:floor:))
  var rubySize: CGFloat? = nil
  @Environment(\.tenseigo) private var ts
  @Environment(\.dynamicTypeSize) private var dynamicTypeSize
  @Environment(\.legibilityWeight) private var legibility

  /// 후리가나 크기 `rubySize` · 글자 크기 `em` 에서 읽기가 한자 밖으로 한쪽에 나가는 가장 큰 폭(pt) — 웹과 같이 한 글자를 1em 으로 센다
  nonisolated static func readingOverhang(_ segments: [Ruby.Segment], rubySize: CGFloat, em: CGFloat) -> CGFloat {
    segments.reduce(0) { most, s in
      guard let r = s.reading, r != Ruby.blankReading else { return most }
      return Swift.max(most, (CGFloat(r.count) * rubySize - CGFloat(s.text.count) * em) / 2)
    }
  }

  /// 후리가나 크기 — 글자 크기 × rubyScale 이되 `floor`(큰 글자 설정만큼 키운 rubyMinSize)보다 작아지지 않는다. 본문 20 이상이면 0.5배 그대로(웹 furi-r)
  nonisolated static func rubySize(textSize: CGFloat, scale: CGFloat, floor: CGFloat) -> CGFloat {
    Swift.max(floor, textSize * scale)
  }

  private struct Unit: Identifiable {
    let id: Int
    let text: String
    let reading: String?
    /// 이 칸 첫 글자의 글자 번호(노래방 강조)
    let firstChar: Int
  }

  private var units: [Unit] {
    var out: [Unit] = []
    var chars = 0
    for s in segments {
      if let r = s.reading, showReading {
        out.append(Unit(id: out.count, text: s.text, reading: r, firstChar: chars))
        chars += s.text.count
      } else if s.reading != nil {
        // 읽기를 숨겨도 낱말은 통째로 한 칸 — 타자기가 한자를 반만 보이지 않게
        out.append(Unit(id: out.count, text: s.text, reading: nil, firstChar: chars))
        chars += s.text.count
      } else {
        for c in s.text {
          out.append(Unit(id: out.count, text: String(c), reading: nil, firstChar: chars))
          chars += 1
        }
      }
    }
    return out
  }

  var body: some View {
    let m = TenseigoTextMetrics(style, family: family, dynamicTypeSize: dynamicTypeSize, legibility: legibility)
    let rubySize = rubySize ?? Self.rubySize(textSize: m.size, scale: ts.type.rubyScale, floor: TenseigoTextMetrics.scaled(ts.type.rubyMinSize, dynamicTypeSize: dynamicTypeSize))
    let rubyFont = TenseigoTextMetrics.font(family: .jp, size: rubySize, weight: TenseigoTextMetrics.legibleWeight(ts.type.rubyWeight.tenseigoValue, bold: legibility == .bold))
    let gap = ts.type.rubyGap * (m.size / style.size)
    let hasReading = showReading && segments.contains { $0.reading != nil }
    // 첫 줄 읽기가 글 상자 위로 넘치는 만큼 비워 둔다
    let overflow = Swift.max(0, rubyFont.lineHeight + gap - m.halfLeading)
    // 둘째 줄부터의 읽기가 윗줄 글자를 덮지 않게 넘치는 만큼 줄 사이를 띄운다
    let lineUnits = units
    // 넓은 읽기 자리는 양옆 안쪽 여백으로 — 가장 넓은 칸이 들어갈 만큼만 써서 큰 글자에서 글자가 잘리지 않게
    TFlowLayout(spacing: 0, lineSpacing: hasReading ? overflow : 0, inset: containReadings && hasReading ? Self.readingOverhang(segments, rubySize: rubySize, em: m.size) : 0, alignment: alignment) {
      ForEach(lineUnits) { u in
        let hidden = revealed.map { u.id >= $0 } ?? false
        base(u)
          .tenseigoText(style, family: family, weight: weight)
          .overlay(alignment: .top) {
            if let r = u.reading {
              Text(r)
                .font(Font(rubyFont as CTFont))
                .foregroundStyle(ts.colors.furigana)
                .fixedSize()
                .offset(y: m.halfLeading - gap - rubyFont.lineHeight)
                // 자리만 잡는 빈 읽기는 그리지 않는다 — 잉크 없는 글을 접근성 검사가 대비 1:1 로 읽는다
                .modifier(Unrevealed(hidden: r == Ruby.blankReading))
            }
          }
          // 아직 안 보일 칸은 자리만 잡고 그리지 않는다 — 투명한 글이 화면 글로 남지 않게(접근성 검사가 대비 1:1 로 읽음). 띄어쓰기 칸도 잉크가 없어 같은 오판이 난다
          .modifier(Unrevealed(hidden: hidden || u.text.allSatisfy(\.isWhitespace)))
          // 금칙 — 작은 가나 · 닫는 괄호는 줄 머리에, 여는 괄호는 줄 끝에 두지 않는다(맨 바깥 수식어여야 Layout 이 읽는다)
          .layoutValue(key: TFlowGlue.self, value: Ruby.glued(u.text, after: u.id > 0 ? lineUnits[u.id - 1].text : nil, words: wordBreak))
          .layoutValue(key: TFlowHang.self, value: u.text.allSatisfy(\.isWhitespace))
      }
    }
    .padding(.top, hasReading ? overflow : 0)
  }

  /// 글자 — 노래방 강조면 말한 글자만 accentStrong
  private func base(_ u: Unit) -> Text {
    guard let spoken else { return Text(u.text) }
    var a = AttributedString()
    for (k, c) in u.text.enumerated() {
      var piece = AttributedString(String(c))
      if u.firstChar + k < spoken { piece.foregroundColor = ts.colors.accentStrong }
      a += piece
    }
    return Text(a)
  }
}

/// 글 그대로인 글 안의 `{漢字|かんじ}` 만 후리가나로(SpeakerBubble · ChatThread plainRuby) — 일본어 글꼴 · 언어는 그 조각에만, 후리가나가 든 줄만 위가 늘어난다.
/// 화면 읽기는 글 전체를 한 요소로 — 조각 앞뒤에서 끊지 않고, 조각의 한자만 일본어 음성으로 읽는다(읽기 가나는 읽지 않는다)
// hako-debt: 줄 맨 앞 · 끝 조각의 읽기가 한자보다 넓으면 글 상자 밖으로 걸친다(RubyLine 과 같음) — 안쪽 여백 없는 글 문단에서 잘려 보이면 웹 RubyText clamp 처럼 안으로 민다
struct PlainRubyText: View {
  let source: String
  let style: TenseigoTextStyle
  @Environment(\.tenseigo) private var ts
  @Environment(\.dynamicTypeSize) private var dynamicTypeSize
  @Environment(\.legibilityWeight) private var legibility

  private struct Unit: Identifiable {
    let id: Int
    let kind: PlainRubyLayout.Kind
    let text: String
    let reading: String?
  }

  private var units: [Unit] {
    var out: [Unit] = []
    for s in Ruby.parse(source) {
      if let r = s.reading {
        out.append(Unit(id: out.count, kind: .ruby, text: s.text, reading: r))
        continue
      }
      for c in s.text {
        // 줄바꿈하지 않는 띄어쓰기(NBSP · 좁은 NBSP)는 글자처럼 묶는다 — 「10 kg」 을 가르지 않게
        let kind: PlainRubyLayout.Kind = c.isNewline ? .newline : c.isWhitespace && c != "\u{00A0}" && c != "\u{202F}" ? .space : .glyph
        out.append(Unit(id: out.count, kind: kind, text: kind == .newline ? " " : String(c), reading: nil))
      }
    }
    return out
  }

  var body: some View {
    let m = TenseigoTextMetrics(style, family: .jp, dynamicTypeSize: dynamicTypeSize, legibility: legibility)
    let rubySize = RubyLine.rubySize(textSize: m.size, scale: ts.type.rubyScale, floor: TenseigoTextMetrics.scaled(ts.type.rubyMinSize, dynamicTypeSize: dynamicTypeSize))
    let rubyFont = TenseigoTextMetrics.font(family: .jp, size: rubySize, weight: TenseigoTextMetrics.legibleWeight(ts.type.rubyWeight.tenseigoValue, bold: legibility == .bold))
    let gap = ts.type.rubyGap * (m.size / style.size)
    PlainRubyLayout(rubyExtra: Swift.max(0, rubyFont.lineHeight + gap - m.halfLeading)) {
      ForEach(units) { u in
        Group {
          if let r = u.reading {
            Text(u.text)
              .tenseigoText(style, family: .jp)
              .environment(\.locale, Locale(identifier: "ja"))
              .overlay(alignment: .top) {
                Text(r)
                  .font(Font(rubyFont as CTFont))
                  .foregroundStyle(ts.colors.furigana)
                  .fixedSize()
                  .offset(y: m.halfLeading - gap - rubyFont.lineHeight)
              }
          } else {
            // 띄어쓰기 · 줄바꿈 칸은 자리만 — 잉크 없는 글을 접근성 검사가 대비 1:1 로 읽는다
            Text(u.text).tenseigoText(style).modifier(Unrevealed(hidden: u.kind != .glyph))
          }
        }
        .layoutValue(key: PlainRubyLayout.KindKey.self, value: u.kind)
      }
    }
    // 글자 칸이 따로 읽히지 않게 접근성 모양을 글 한 장으로 바꾼다 — 바깥에서 accessibilityElement(.contain) 을 다시 걸어도 칸이 새어 나오지 않는다
    .accessibilityRepresentation { RubySpoken(label: Text(Ruby.plainSpoken(source))) }
  }
}

/// PlainRubyText 의 줄 나누기 — 줄바꿈 칸에서 줄을 끊고, 띄어쓰기 뒤에서만 바꾸되 한 줄보다 긴 낱말은 글자 사이에서 바꾼다. 후리가나 칸이 든 줄은 위에 rubyExtra 를 더한다
// hako-debt: 글자마다 칸이고 cache 가 없어 놓을 때마다 칸을 다시 잰다 — 긴 튜터 문단에서 스크롤이 버벅이면 makeCache 에 크기 · 기준선을 담거나 띄어쓰기 단위 칸으로
struct PlainRubyLayout: Layout {
  enum Kind: Sendable {
    /// 글자 하나 — 같은 낱말 안에서는 줄을 바꾸지 않는다
    case glyph
    /// 띄어쓰기 — 뒤에서 줄을 바꿀 수 있고, 줄 끝에서는 폭에 넣지 않는다(걸쳐 둔다)
    case space
    /// 줄바꿈 — 이 칸 뒤에서 늘 바꾼다(빈 줄도 한 줄 높이)
    case newline
    /// 후리가나 조각 — 낱말 안 글자처럼 붙는다
    case ruby
  }

  struct KindKey: LayoutValueKey {
    static let defaultValue: Kind = .glyph
  }

  let rubyExtra: CGFloat

  func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize {
    let d = subviews.map { $0.dimensions(in: .unspecified) }
    return Self.arrange(sizes: d.map { CGSize(width: $0.width, height: $0.height) }, baselines: d.map { $0[VerticalAlignment.firstTextBaseline] }, kinds: subviews.map { $0[KindKey.self] }, maxWidth: proposal.width, rubyExtra: rubyExtra).size
  }

  func placeSubviews(in bounds: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
    let d = subviews.map { $0.dimensions(in: .unspecified) }
    let frames = Self.arrange(sizes: d.map { CGSize(width: $0.width, height: $0.height) }, baselines: d.map { $0[VerticalAlignment.firstTextBaseline] }, kinds: subviews.map { $0[KindKey.self] }, maxWidth: bounds.width, rubyExtra: rubyExtra).frames
    for (view, frame) in zip(subviews, frames) {
      view.place(at: CGPoint(x: bounds.minX + frame.minX, y: bounds.minY + frame.minY), proposal: ProposedViewSize(frame.size))
    }
  }

  /// 줄마다 든 칸 번호 — maxWidth 가 없으면 줄바꿈 칸에서만 바꾼다
  nonisolated static func rows(widths: [CGFloat], kinds: [Kind], maxWidth: CGFloat?) -> [[Int]] {
    let limit = (maxWidth ?? .infinity) + TFlowLayout.tolerance
    var rows: [[Int]] = [[]]
    var x: CGFloat = 0
    func wrap() {
      rows.append([])
      x = 0
    }
    var i = 0
    while i < kinds.count {
      switch kinds[i] {
      case .newline:
        rows[rows.count - 1].append(i)
        wrap()
        i += 1
      case .space:
        rows[rows.count - 1].append(i)
        x += widths[i]
        i += 1
      case .glyph, .ruby:
        var end = i
        while end < kinds.count, kinds[end] == .glyph || kinds[end] == .ruby { end += 1 }
        let word = widths[i..<end].reduce(0, +)
        // 들여쓰기 뒤도 줄바꿈 기회다(웹 pre-wrap) — 줄에 무엇이든 있으면 낱말을 통째로 다음 줄로
        if x + word > limit, word <= limit, !rows[rows.count - 1].isEmpty { wrap() }
        if x + word <= limit {
          rows[rows.count - 1].append(contentsOf: i..<end)
          x += word
        } else {
          // 한 줄보다 긴 낱말 — 글자 사이에서 바꾼다
          for k in i..<end {
            if x + widths[k] > limit, x > 0 { wrap() }
            rows[rows.count - 1].append(k)
            x += widths[k]
          }
        }
        i = end
      }
    }
    // 글 끝의 줄바꿈 뒤 빈 줄은 그리지 않는다
    if rows.count > 1, rows[rows.count - 1].isEmpty { rows.removeLast() }
    return rows
  }

  /// 칸 자리와 전체 크기 — 줄 안에서는 기준선(`baselines`, 칸 위에서 잰 거리)을 맞추고, 줄 폭은 끝의 띄어쓰기를 뺀다.
  /// 한국어 칸(sans)과 후리가나 칸(jp)은 키가 같아도 기준선이 달라 가운데 맞춤이면 한자가 내려앉는다
  nonisolated static func arrange(sizes: [CGSize], baselines: [CGFloat], kinds: [Kind], maxWidth: CGFloat?, rubyExtra: CGFloat) -> (frames: [CGRect], size: CGSize) {
    var frames = Array(repeating: CGRect.zero, count: sizes.count)
    var y: CGFloat = 0
    var widest: CGFloat = 0
    for row in rows(widths: sizes.map(\.width), kinds: kinds, maxWidth: maxWidth) {
      if row.contains(where: { kinds[$0] == .ruby }) { y += rubyExtra }
      let ascent = row.map { baselines[$0] }.max() ?? 0
      let descent = row.map { sizes[$0].height - baselines[$0] }.max() ?? 0
      var left: CGFloat = 0
      var inked: CGFloat = 0
      for i in row {
        let s = kinds[i] == .newline ? CGSize(width: 0, height: sizes[i].height) : sizes[i]
        frames[i] = CGRect(x: left, y: y + ascent - baselines[i], width: s.width, height: s.height)
        left += s.width
        if kinds[i] != .space, kinds[i] != .newline { inked = left }
      }
      widest = Swift.max(widest, inked)
      y += ascent + descent
    }
    return (frames, CGSize(width: Swift.min(widest, maxWidth ?? widest), height: y))
  }
}

/// 후리가나 글의 접근성 모양 — 이름만 있는 요소 하나. Text 로 두면 접근성 검사가 그려지지 않는 대역 글의 글꼴 · 잘림을 재므로 글이 아닌 요소에 이름을 단다
private struct RubySpoken: View {
  let label: Text

  var body: some View {
    Color.clear.accessibilityElement().accessibilityLabel(label)
  }
}

/// 자리는 그대로 두고 그리지 않는다 — 겹쳐 둔 두 모양 중 안 보이는 쪽에도 쓴다(opacity 0 은 접근성 검사가 글로 읽는다)
struct Unrevealed: ViewModifier {
  let hidden: Bool

  func body(content: Content) -> some View {
    if hidden { content.hidden() } else { content }
  }
}

/// 일본어가 아닌 글은 조판 언어도 그 언어로 — 일본어(기본)는 건드리지 않아 지금 모양 그대로
private struct Typesetting: ViewModifier {
  let lang: String
  func body(content: Content) -> some View {
    if lang == "ja" { content } else { content.typesettingLanguage(Locale.Language(identifier: lang)) }
  }
}
