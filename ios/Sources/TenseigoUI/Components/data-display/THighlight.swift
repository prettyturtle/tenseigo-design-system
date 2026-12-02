import SwiftUI

/// 문장 안의 낱말을 옅은 바탕으로 칠한다. 낱말 · 낱말 여럿 · 직접 정한 자리(코드 포인트 [start, end))로 찾고, 겹치거나 맞닿은 자리는 하나로 합친다.
/// 글자 모양은 감싼 글을 따른다 — `THighlight(…).tenseigoText(ts.type.body)` 처럼 바깥에서 입힌다. 일본어는 낱말 경계를 가정하지 않는다.
public struct THighlight: View {
  /// 칠 색 — 찾은 낱말 · 맞힌 낱말 · 틀린 낱말 · 확인할 곳
  public enum Tone: Sendable, CaseIterable {
    case accent, correct, wrong, warning
  }

  /// 칠 조각 — 그릴 때마다 다시 찾지 않게 init 에서 한 번 계산한다
  private let pieces: [Segment]
  private let tone: Tone
  @Environment(\.tenseigo) private var ts

  /// `query` 는 낱말 여럿, `ranges` 는 직접 정한 자리(그림 글자 하나가 한 칸). 둘 다 주면 둘 다 칠한다.
  /// `ignoreCase` 는 라틴 글자의 대소문자를 가리지 않는다(가나 · 한자에는 영향 없음)
  public init(_ text: String, query: [String] = [], ranges: [Range<Int>] = [], ignoreCase: Bool = true, tone: Tone = .accent) {
    pieces = Self.segments(text, query: query, ranges: ranges, ignoreCase: ignoreCase)
    self.tone = tone
  }

  /// 낱말 하나로 찾는다
  public init(_ text: String, query: String, ranges: [Range<Int>] = [], ignoreCase: Bool = true, tone: Tone = .accent) {
    self.init(text, query: [query], ranges: ranges, ignoreCase: ignoreCase, tone: tone)
  }

  public var body: some View {
    let joined = pieces.reduce(Text(verbatim: "")) { line, s in
      line + (s.match ? Text(verbatim: s.text).customAttribute(HighlightMark()) : Text(verbatim: s.text))
    }
    // 글자 색은 그대로 두고 바탕만 — 대비가 바뀌지 않고, 칠했다는 글자를 따로 읽지 않는다
    return joined.textRenderer(HighlightRenderer(fill: Self.fill(tone, ts.colors)))
  }

  /// 칠 바탕색
  nonisolated static func fill(_ tone: Tone, _ c: TenseigoColors) -> Color {
    switch tone {
    case .accent: c.accentSoft
    case .correct: c.correctSoft
    case .wrong: c.wrongSoft
    case .warning: c.warningSoft
    }
  }

  struct Segment: Equatable {
    var text: String
    let match: Bool
  }

  /// 글자 하나씩 소문자로 — 바꾸면 길이가 달라지는 글자(İ)는 그대로 두어 자리가 어긋나지 않게(웹 fold 와 같다. 언어 설정과 상관없는 유니코드 기본 규칙)
  nonisolated static func fold(_ c: Unicode.Scalar) -> Unicode.Scalar {
    let low = String(c).lowercased().unicodeScalars
    return low.count == 1 ? low.first! : c
  }

  /// 검색어 수 · 한 검색어 길이 · 조각 수 상한 — 사용자가 넣은 아주 긴 검색어나 조각이 수천 개인 글에서 찾기 · 그리기가 화면을 멈추지 않게. 넘으면 칠하지 않고 글만
  nonisolated static let maxTerms = 32 // tokens-only: 검색어 수 상한
  nonisolated static let maxTermLength = 100 // tokens-only: 한 검색어 길이 상한(코드 포인트)
  nonisolated static let maxSegments = 200 // tokens-only: 칠 조각 수 상한
  nonisolated static let maxTextLength = 10_000 // tokens-only: 칠할 본문 길이 상한(코드 포인트)

  /// 글을 칠한 조각 · 안 칠한 조각으로 나눈다 — 코드 포인트 단위, 겹치거나 맞닿은 자리는 하나로(웹 highlightSegments 와 같다). 상한을 넘으면 칠하지 않은 조각 하나
  nonisolated static func segments(_ text: String, query: [String], ranges: [Range<Int>], ignoreCase: Bool) -> [Segment] {
    let chars = Array(text.unicodeScalars)
    guard !chars.isEmpty else { return [] }
    let plain = [Segment(text: text, match: false)]
    guard chars.count <= maxTextLength, query.count + ranges.count <= maxTerms, query.allSatisfy({ $0.unicodeScalars.count <= maxTermLength }) else { return plain }
    var on = [Bool](repeating: false, count: chars.count)
    let hay = ignoreCase ? chars.map(fold) : chars
    for term in query {
      let needle = ignoreCase ? term.unicodeScalars.map(fold) : Array(term.unicodeScalars)
      guard !needle.isEmpty, needle.count <= hay.count else { continue }
      // 한 칸씩 밀며 본다 — 「あああ」 안의 「ああ」 처럼 겹친 자리도 빠지지 않는다
      for i in 0...(hay.count - needle.count) where hay[i..<(i + needle.count)].elementsEqual(needle) {
        for k in i..<(i + needle.count) { on[k] = true }
      }
    }
    for r in ranges {
      let start = max(0, r.lowerBound)
      let end = min(chars.count, r.upperBound)
      if start < end { for k in start..<end { on[k] = true } }
    }
    var out: [Segment] = []
    for (i, c) in chars.enumerated() {
      if let last = out.indices.last, out[last].match == on[i] {
        out[last].text.unicodeScalars.append(c)
      } else {
        // 상한을 넘으면 더 나누지 않고 바로 그만둔다
        if out.count == maxSegments { return plain }
        out.append(Segment(text: String(c), match: on[i]))
      }
    }
    return out
  }
}

/// 칠할 조각 표시 — 그리는 쪽(HighlightRenderer)이 읽는다
struct HighlightMark: TextAttribute {}

/// 칠한 조각 뒤에 radius.sm 모서리 바탕을 깐다 — 줄이 바뀌면 줄마다 따로(웹 box-decoration-clone)
struct HighlightRenderer: TextRenderer {
  let fill: Color

  func draw(layout: Text.Layout, in ctx: inout GraphicsContext) {
    for line in layout {
      // 이어진 칠 조각은 한 바탕으로 — 글꼴 이음(한자 · 가나)으로 조각이 글자마다 나뉘어도 바탕이 끊기지 않게
      var span: CGRect?
      for run in line {
        if run[HighlightMark.self] != nil {
          span = span?.union(run.typographicBounds.rect) ?? run.typographicBounds.rect
        } else if let s = span {
          fillSpan(s, in: &ctx)
          span = nil
        }
      }
      if let span { fillSpan(span, in: &ctx) }
      ctx.draw(line)
    }
  }

  private func fillSpan(_ rect: CGRect, in ctx: inout GraphicsContext) {
    ctx.fill(RoundedRectangle(cornerRadius: TenseigoRadius.sm).path(in: rect), with: .color(fill))
  }
}
