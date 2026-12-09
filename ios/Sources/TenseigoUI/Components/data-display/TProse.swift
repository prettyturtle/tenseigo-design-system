import CoreText
import SwiftUI

/// 긴 글 상자 — 약관 · 개인정보 처리방침 · 도움말 · 문법 메모처럼 마크다운으로 쓴 글에 글자 · 간격 토큰을 입힌다.
/// 웹은 HTML 을 받지만 앱은 마크다운 블록으로 같은 단계 · 간격을 낸다: `#`–`####` 제목 · 문단 · `-`/`1.` 목록 · `>` 인용 · ``` 코드 · `---` 선 · `|` 표,
/// 글 안에서는 **굵게** · *강조*(기울이지 않고 굵기로) · `코드` · [링크](주소).
/// 링크는 http · https · mailto · 상대 주소만 — 그 밖의 주소(javascript: · 앱 전용 주소 등)는 글자만 남긴다.
public struct TProse: View {
  /// md — 약관 · 도움말 문서 · sm — 시트 · 팝오버 안의 짧은 설명 · 문법 메모
  public enum Size: Sendable {
    case sm, md
  }

  private let blocks: [Block]
  private let size: Size
  private let measure: Bool
  @Environment(\.tenseigo) private var ts
  @Environment(\.dynamicTypeSize) private var dynamicTypeSize
  @Environment(\.legibilityWeight) private var legibility

  /// `measure` 는 한 줄 길이를 읽기 좋은 폭(약 65글자 폭)으로 묶는다 — 표 · 코드가 넓게 필요하면 false
  public init(markdown: String, size: Size = .md, measure: Bool = true) {
    blocks = Self.blocks(markdown)
    self.size = size
    self.measure = measure
  }

  public var body: some View {
    let body = ts.type.body
    VStack(alignment: .leading, spacing: 0) {
      ForEach(Array(blocks.enumerated()), id: \.offset) { i, block in
        view(block)
          .padding(.top, i == 0 ? 0 : Self.gap(after: blocks[i - 1], before: block, size: size))
      }
    }
    .foregroundStyle(ts.colors.text)
    .frame(maxWidth: measure ? Self.measureWidth(body, dynamicTypeSize: dynamicTypeSize) : .infinity, alignment: .leading)
  }

  @ViewBuilder private func view(_ block: Block) -> some View {
    let body = ts.type.body
    switch block {
    case .heading(let level, let text):
      let (style, weight) = heading(level)
      Text(inline(text, style: style, base: weight)).tenseigoText(style, weight: weight)
        .accessibilityAddTraits(.isHeader)
        .accessibilityHeading(Self.headingLevel(level))
    case .paragraph(let text):
      Text(inline(text, style: body)).tenseigoText(body)
    case .list(let items):
      VStack(alignment: .leading, spacing: TenseigoSpace.s1) {
        ForEach(Array(items.enumerated()), id: \.offset) { _, item in
          HStack(alignment: .firstTextBaseline, spacing: TenseigoSpace.s2) {
            Text(item.marker).tenseigoText(body).monospacedDigit().foregroundStyle(ts.colors.textSubtle)
              .frame(minWidth: TenseigoSpace.s4, alignment: .trailing)
            Text(inline(item.text, style: body)).tenseigoText(body)
          }
          .padding(.leading, TenseigoSpace.s6 * CGFloat(item.depth))
        }
      }
    case .quote(let text):
      Text(inline(text, style: body)).tenseigoText(body)
        .foregroundStyle(ts.colors.textMuted)
        .padding(.leading, TenseigoSpace.s4)
        .overlay(alignment: .leading) {
          Rectangle().fill(ts.colors.borderStrong).frame(width: Self.quoteRule)
        }
    case .code(let text):
      ScrollView(.horizontal, showsIndicators: false) {
        Text(text).tenseigoText(ts.type.caption, family: .mono).padding(TenseigoSpace.s4)
      }
      .background(ts.colors.surface2, in: RoundedRectangle(cornerRadius: TenseigoRadius.md))
    case .rule:
      Rectangle().fill(ts.colors.border).frame(height: 1).accessibilityHidden(true)
    case .table(let header, let rows):
      ScrollView(.horizontal, showsIndicators: false) {
        Grid(alignment: .leading, horizontalSpacing: 0, verticalSpacing: 0) {
          GridRow {
            ForEach(Array(header.enumerated()), id: \.offset) { _, cell in
              Text(inline(cell, style: ts.type.caption, base: .semibold)).tenseigoText(ts.type.caption, weight: .semibold)
                .foregroundStyle(ts.colors.textSubtle)
                .modifier(TableCell())
            }
          }
          ForEach(Array(rows.enumerated()), id: \.offset) { _, row in
            GridRow(alignment: .top) {
              ForEach(Array(row.enumerated()), id: \.offset) { _, cell in
                Text(inline(cell, style: body)).tenseigoText(body).modifier(TableCell())
              }
            }
          }
        }
      }
    }
  }

  /// 제목 단계 → 글자 · 굵기. md: h1 title · h2 headline 굵게, h3 body · h4 label 반굵게 / sm 은 한 단계씩 작게
  private func heading(_ level: Int) -> (TenseigoTextStyle, Font.Weight) {
    let t = ts.type
    let styles = size == .md ? [t.title, t.headline, t.body, t.label] : [t.headline, t.body, t.label, t.caption]
    let i = Swift.min(Swift.max(level, 1), 4) - 1
    return (styles[i], i < 2 ? .bold : .semibold)
  }

  /// 글 안 서식 — 굵게는 700, 강조는 기울이지 않고 600(한국어 · 일본어 글꼴에서 기울임이 비뚤게 합성된다), 코드는 고정폭 + surface2, 링크는 accentStrong 밑줄
  private func inline(_ source: String, style: TenseigoTextStyle, base: Font.Weight? = nil) -> AttributedString {
    let options = AttributedString.MarkdownParsingOptions(interpretedSyntax: .inlineOnlyPreservingWhitespace)
    var text = (try? AttributedString(markdown: source, options: options)) ?? AttributedString(source)
    let size = TenseigoTextMetrics(style, family: .sans, dynamicTypeSize: dynamicTypeSize).size
    for run in text.runs {
      let intent = run.inlinePresentationIntent ?? []
      if intent.contains(.code) {
        text[run.range].font = Font(TenseigoTextMetrics.font(family: .mono, size: size, weight: TenseigoTextMetrics.legibleWeight((base ?? style.weight).tenseigoValue, bold: legibility == .bold)) as CTFont)
        text[run.range].backgroundColor = ts.colors.surface2
      } else if let weight = Self.inlineWeight(intent) {
        text[run.range].font = Font(TenseigoTextMetrics.font(family: .sans, size: size, weight: TenseigoTextMetrics.legibleWeight(weight.tenseigoValue, bold: legibility == .bold)) as CTFont)
      }
      if let url = run.link, !Self.allowsLink(url) {
        // 글을 쓴 사람이 고른 주소라 믿지 않는다 — 눌러도 앱 밖 동작이 일어나지 않게 글자만 남긴다
        text[run.range].link = nil
      } else if run.link != nil {
        text[run.range].foregroundColor = ts.colors.accentStrong
        text[run.range].underlineStyle = .single
      }
    }
    return text
  }

  // MARK: - 화면과 테스트가 같이 쓰는 규칙

  /// 인용 앞 선 굵기 — 웹 border-s-2
  nonisolated static let quoteRule: CGFloat = 2 // tokens-only: 웹 border-s-2 와 같은 값(선 굵기 토큰 없음)

  /// 글 속 링크로 남길 주소 — http · https · mailto(TLink.safeURL) 또는 같은 곳 안의 상대 주소.
  /// `//evil.example` 처럼 scheme 만 빠진 주소는 다른 곳으로 가므로(열린 넘겨주기) 상대 주소로 치지 않는다
  nonisolated static func allowsLink(_ url: URL) -> Bool {
    if url.scheme == nil { return url.host == nil && !url.relativeString.hasPrefix("//") }
    return TLink.safeURL(url.absoluteString) != nil
  }

  /// 굵게 700 · 강조 600(기울이지 않는다) · 둘 다면 700. 서식이 없으면 nil
  nonisolated static func inlineWeight(_ intent: InlinePresentationIntent) -> Font.Weight? {
    if intent.contains(.stronglyEmphasized) { return .bold }
    if intent.contains(.emphasized) { return .semibold }
    return nil
  }

  nonisolated static func headingLevel(_ level: Int) -> AccessibilityHeadingLevel {
    switch level {
    case 1: .h1
    case 2: .h2
    case 3: .h3
    default: .h4
    }
  }

  /// 한 줄 길이 — 본문 글꼴의 「0」 폭 × 65(웹 max-w-prose = 65ch). 글자 폭 기준이라 큰 글자에서도 한 줄 글자 수가 같다
  static func measureWidth(_ style: TenseigoTextStyle, dynamicTypeSize: DynamicTypeSize) -> CGFloat {
    let font = TenseigoTextMetrics(style, family: .sans, dynamicTypeSize: dynamicTypeSize).font
    return ("0" as NSString).size(withAttributes: [.font: font]).width * 65
  }

  /// 블록 사이 간격 — 앞 블록 아래 · 뒤 블록 위 여백 중 큰 쪽(웹 margin 겹침과 같다)
  nonisolated static func gap(after prev: Block, before next: Block, size: Size) -> CGFloat {
    Swift.max(margins(prev, size).bottom, margins(next, size).top)
  }

  /// 블록 위 · 아래 여백 — md: h1 10·4 · h2 8·3 · h3 6·2 · h4 6·2 · 나머지 4·4 · 선 8·8 / sm: h1 6·3 · h2 6·2 · h3 4·1 · h4 4·1 · 나머지 3·3 · 선 6·6 (space 칸)
  nonisolated static func margins(_ block: Block, _ size: Size) -> (top: CGFloat, bottom: CGFloat) {
    let s = TenseigoSpace.self
    switch (block, size) {
    case (.heading(1, _), .md): return (s.s10, s.s4)
    case (.heading(2, _), .md): return (s.s8, s.s3)
    case (.heading, .md): return (s.s6, s.s2)
    case (.heading(1, _), .sm): return (s.s6, s.s3)
    case (.heading(2, _), .sm): return (s.s6, s.s2)
    case (.heading, .sm): return (s.s4, s.s1)
    case (.rule, .md): return (s.s8, s.s8)
    case (.rule, .sm): return (s.s6, s.s6)
    case (_, .md): return (s.s4, s.s4)
    case (_, .sm): return (s.s3, s.s3)
    }
  }

  // MARK: - 마크다운 블록 읽기

  struct ListItem: Equatable {
    let depth: Int
    let marker: String
    let text: String
  }

  enum Block: Equatable {
    case heading(Int, String)
    case paragraph(String)
    case list([ListItem])
    case quote(String)
    case code(String)
    case rule
    case table(header: [String], rows: [[String]])
  }

  /// 마크다운을 블록으로 — 빈 줄이 문단을 나누고, 문단 안의 줄바꿈은 띄어쓰기 하나로 잇는다(마크다운 규칙)
  nonisolated static func blocks(_ markdown: String) -> [Block] {
    let lines = markdown.replacingOccurrences(of: "\r\n", with: "\n").components(separatedBy: "\n")
    var out: [Block] = []
    var i = 0
    func trimmed(_ s: String) -> String { s.trimmingCharacters(in: .whitespaces) }
    while i < lines.count {
      let line = lines[i]
      let t = trimmed(line)
      if t.isEmpty {
        i += 1
      } else if t.hasPrefix("```") {
        var code: [String] = []
        i += 1
        while i < lines.count, !trimmed(lines[i]).hasPrefix("```") {
          code.append(lines[i])
          i += 1
        }
        i += 1
        out.append(.code(code.joined(separator: "\n")))
      } else if let h = heading(t) {
        out.append(.heading(h.level, h.text))
        i += 1
      } else if t.count >= 3, Set(t.filter { $0 != " " }).count == 1, let c = t.first, "-*_".contains(c) {
        out.append(.rule)
        i += 1
      } else if t.hasPrefix(">") {
        var quote: [String] = []
        while i < lines.count, trimmed(lines[i]).hasPrefix(">") {
          quote.append(trimmed(String(trimmed(lines[i]).dropFirst())))
          i += 1
        }
        out.append(.quote(quote.joined(separator: " ")))
      } else if listItem(line) != nil {
        var items: [ListItem] = []
        while i < lines.count, let item = listItem(lines[i]) {
          items.append(item)
          i += 1
        }
        out.append(.list(items))
      } else if t.hasPrefix("|"), i + 1 < lines.count, isTableRule(trimmed(lines[i + 1])) {
        let header = cells(t)
        var rows: [[String]] = []
        i += 2
        while i < lines.count, trimmed(lines[i]).hasPrefix("|") {
          rows.append(cells(trimmed(lines[i])))
          i += 1
        }
        out.append(.table(header: header, rows: rows))
      } else {
        var para: [String] = []
        while i < lines.count {
          let p = trimmed(lines[i])
          if p.isEmpty || p.hasPrefix("```") || p.hasPrefix(">") || heading(p) != nil || listItem(lines[i]) != nil { break }
          para.append(p)
          i += 1
        }
        out.append(.paragraph(para.joined(separator: " ")))
      }
    }
    return out
  }

  /// `#` 1~4 개 + 띄어쓰기로 시작하면 제목
  nonisolated static func heading(_ t: String) -> (level: Int, text: String)? {
    let hashes = t.prefix { $0 == "#" }.count
    guard (1...4).contains(hashes), t.dropFirst(hashes).first == " " else { return nil }
    return (hashes, t.dropFirst(hashes).trimmingCharacters(in: .whitespaces))
  }

  /// `- ` · `* ` · `+ ` 점 목록, `1. ` 번호 목록. 앞 띄어쓰기 두 칸마다 한 단계 들여쓴다
  nonisolated static func listItem(_ line: String) -> ListItem? {
    let indent = line.prefix { $0 == " " }.count
    let t = line.dropFirst(indent)
    if let c = t.first, "-*+".contains(c), t.dropFirst().first == " " {
      return ListItem(depth: indent / 2, marker: "•", text: t.dropFirst(2).trimmingCharacters(in: .whitespaces))
    }
    let digits = t.prefix { $0.isASCII && $0.isNumber }
    guard !digits.isEmpty, t.dropFirst(digits.count).hasPrefix(". ") else { return nil }
    return ListItem(depth: indent / 2, marker: "\(digits).", text: t.dropFirst(digits.count + 2).trimmingCharacters(in: .whitespaces))
  }

  nonisolated static func isTableRule(_ t: String) -> Bool {
    t.hasPrefix("|") && t.contains("-") && t.allSatisfy { "|-: ".contains($0) }
  }

  nonisolated static func cells(_ row: String) -> [String] {
    var t = Substring(row)
    if t.hasPrefix("|") { t = t.dropFirst() }
    if t.hasSuffix("|") { t = t.dropLast() }
    return t.split(separator: "|", omittingEmptySubsequences: false).map { $0.trimmingCharacters(in: .whitespaces) }
  }
}

/// 표 칸 — 좌우 space.3 · 위아래 space.2, 아래 구분선(웹 Table 과 같은 선)
private struct TableCell: ViewModifier {
  @Environment(\.tenseigo) private var ts

  func body(content: Content) -> some View {
    content
      .padding(.horizontal, TenseigoSpace.s3)
      .padding(.vertical, TenseigoSpace.s2)
      .frame(maxWidth: .infinity, alignment: .leading)
      .overlay(alignment: .bottom) { Rectangle().fill(ts.colors.border).frame(height: 1) }
  }
}
