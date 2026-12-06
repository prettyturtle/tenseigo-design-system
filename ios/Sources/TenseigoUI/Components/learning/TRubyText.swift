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

  /// 후리가나를 뺀 글자 — 읽어 주는 이름 · 비교용
  static func plain(_ source: String) -> String { parse(source).map(\.text).joined() }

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

  /// 타자기 칸 수 — 후리가나가 붙은 조각은 통째로 한 칸(웹 `typewriterUnits`)
  static func units(_ segments: [Segment]) -> Int {
    segments.reduce(0) { $0 + ($1.reading != nil ? 1 : $1.text.count) }
  }
}

/// 후리가나가 붙은 일본어(DESIGN.md 3장 규칙) — 읽기는 낱말 단위로 한자 위 가운데, 글자마다 띄워 나누지 않고 읽기가 길어도 한자를 벌리지 않는다(옆 글자 위로 걸친다).
/// 읽기와 한자 사이 틈은 ts.type.rubyGap, 읽기는 본문의 rubyScale 배 · rubyWeight. 글자 크기는 `style`(기본 일본어 대사 jaLine — 행간이 넓어 읽기 자리가 있다).
/// 노래방 강조는 `progress`(말한 비율) 또는 `timings` + `currentTime`(글자마다 시작 초). 화면 읽기는 읽기 없이 글자와 발음 줄을 읽는다.
public struct TRubyText: View {
  private let segments: [Ruby.Segment]
  private let style: TenseigoTextStyle?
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

  public var body: some View {
    let total = segments.reduce(0) { $0 + $1.text.count }
    let spoken = Ruby.spokenCount(total: total, progress: progress, timings: timings, currentTime: currentTime)
    VStack(alignment: .leading, spacing: 0) {
      RubyLine(segments: segments, style: style ?? ts.type.jaLine, family: .jp, showReading: showReading, spoken: spoken, revealed: nil)
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(Text(Self.japanese(segments.map(\.text).joined())))
      if let pron {
        Text(pron).tenseigoText(ts.type.pron).foregroundStyle(ts.colors.pron)
      }
    }
    .accessibilityElement(children: .contain)
  }

  /// 일본어로 읽히게 언어를 붙인 글
  nonisolated static func japanese(_ s: String) -> AttributedString {
    var a = AttributedString(s)
    a.languageIdentifier = "ja"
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
  @Environment(\.tenseigo) private var ts
  @Environment(\.dynamicTypeSize) private var dynamicTypeSize
  @Environment(\.legibilityWeight) private var legibility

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
    let rubyFont = TenseigoTextMetrics.font(family: .jp, size: m.size * ts.type.rubyScale, weight: TenseigoTextMetrics.legibleWeight(ts.type.rubyWeight.tenseigoValue, bold: legibility == .bold))
    let gap = ts.type.rubyGap * (m.size / style.size)
    let hasReading = showReading && segments.contains { $0.reading != nil }
    // 첫 줄 읽기가 글 상자 위로 넘치는 만큼 비워 둔다
    let overflow = Swift.max(0, rubyFont.lineHeight + gap - m.halfLeading)
    // 둘째 줄부터의 읽기가 윗줄 글자를 덮지 않게 넘치는 만큼 줄 사이를 띄운다
    TFlowLayout(spacing: 0, lineSpacing: hasReading ? overflow : 0) {
      ForEach(units) { u in
        let hidden = revealed.map { u.id >= $0 } ?? false
        base(u)
          .tenseigoText(style, family: family)
          .overlay(alignment: .top) {
            if let r = u.reading {
              Text(r)
                .font(Font(rubyFont as CTFont))
                .foregroundStyle(ts.colors.furigana)
                .fixedSize()
                .offset(y: m.halfLeading - gap - rubyFont.lineHeight)
            }
          }
          // 아직 안 보일 칸은 자리만 잡고 그리지 않는다 — 투명한 글이 화면 글로 남지 않게(접근성 검사가 대비 1:1 로 읽음). 띄어쓰기 칸도 잉크가 없어 같은 오판이 난다
          .modifier(Unrevealed(hidden: hidden || u.text.allSatisfy(\.isWhitespace)))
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

/// 자리는 그대로 두고 그리지 않는다 — 겹쳐 둔 두 모양 중 안 보이는 쪽에도 쓴다(opacity 0 은 접근성 검사가 글로 읽는다)
struct Unrevealed: ViewModifier {
  let hidden: Bool

  func body(content: Content) -> some View {
    if hidden { content.hidden() } else { content }
  }
}
