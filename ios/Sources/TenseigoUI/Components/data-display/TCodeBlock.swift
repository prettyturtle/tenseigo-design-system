import SwiftUI

/// 코드 조각 — 고정폭 글자 · 언어 표시 · 복사 버튼, 원하면 줄 번호 · 줄 바꿈 버튼 · 기록 따라가기. 가로로 넘치면 코드 칸 안에서만 굴러간다.
/// 색칠 엔진은 부품에 들어 있지 않다 — 미리 칠한 줄(`tokens`)이나 엔진(`highlight`)을 넘긴다. 앱에서는 거의 쓰지 않는다(사이트 · 문서용).
public struct TCodeBlock: View {
  /// 칠한 조각 하나 — 밝게 · 어둡게 두 벌의 색(없으면 글자색)
  public struct Token: Sendable, Equatable {
    public let text: String
    public let light: Color?
    public let dark: Color?

    public init(_ text: String, light: Color? = nil, dark: Color? = nil) {
      self.text = text
      self.light = light
      self.dark = dark
    }
  }

  /// 기록 줄의 수준 — error · warning 은 줄 바탕을 옅게 칠하고, debug 는 글자를 흐리게 한다(줄 글에도 수준을 적어 색만으로 알리지 않는다)
  public enum LineLevel: Sendable, CaseIterable {
    case debug, info, warning, error
  }

  /// (코드, 언어) → 줄마다 조각. 모르는 언어면 nil — 색 없이 그린다
  public typealias Highlighter = @Sendable (String, String) async -> [[Token]]?

  private let code: String
  private let lang: String?
  private let langLabel: String?
  private let tokens: [[Token]]?
  private let highlight: Highlighter?
  private let lineNumbers: Bool
  private let wrapToggle: Bool
  private let copyable: Bool
  private let minLines: Int?
  private let follow: Bool
  private let lineLevel: ((String, Int) -> LineLevel?)?
  private let sensitiveCopy: Bool
  @State private var wrap: Bool
  @State private var painted: [[Token]]?
  /// 맨 아래에 붙어 있는지 — 위로 굴려 읽는 중이면 새 줄을 따라가지 않는다
  @State private var stuck = true
  @Environment(\.tenseigo) private var ts
  @Environment(\.dynamicTypeSize) private var dynamicTypeSize

  /// `follow` 는 기록 보기 — 높이를 준 칸(`.frame(maxHeight:)`)에서 새 줄이 붙으면 맨 아래로 따라간다(끝의 `followTail` 줄만 그린다).
  /// `sensitiveCopy` 는 열쇠 · 토큰이 든 코드 — 복사한 글을 이 기기에만 두고 2분 뒤 지운다(TCopyButton sensitive)
  public init(
    code: String,
    lang: String? = nil,
    langLabel: String? = nil,
    tokens: [[Token]]? = nil,
    highlight: Highlighter? = nil,
    lineNumbers: Bool = false,
    wrapToggle: Bool = false,
    defaultWrap: Bool = false,
    copyable: Bool = true,
    minLines: Int? = nil,
    follow: Bool = false,
    lineLevel: ((String, Int) -> LineLevel?)? = nil,
    sensitiveCopy: Bool = false
  ) {
    self.code = code
    self.lang = lang
    self.langLabel = langLabel
    self.tokens = tokens
    self.highlight = highlight
    self.lineNumbers = lineNumbers
    self.wrapToggle = wrapToggle
    self.copyable = copyable
    self.minLines = minLines
    self.follow = follow
    self.lineLevel = lineLevel
    self.sensitiveCopy = sensitiveCopy
    _wrap = State(initialValue: defaultWrap)
  }

  /// 색이 없을 때의 줄 — 줄 번호를 붙일 때도 같은 줄 나눔을 쓴다(웹 plainLines)
  nonisolated static func plainLines(_ code: String) -> [[Token]] {
    plainLines(rawLines(code))
  }

  nonisolated static func rawLines(_ code: String) -> [String] {
    code.split(separator: "\n", omittingEmptySubsequences: false).map(String.init)
  }

  nonisolated static func plainLines(_ raw: [String]) -> [[Token]] {
    raw.map { $0.isEmpty ? [] : [Token($0)] }
  }

  /// 기록 따라가기에서 그릴 끝 줄 수 — 끝없이 늘어나는 기록이 화면을 무겁게 하지 않게
  nonisolated static let followTail = 2000 // tokens-only: 기록 보기에서 그리는 끝 줄 수

  /// 그릴 줄의 첫 번호 — 따라가기면 끝의 followTail 줄만
  nonisolated static func firstShown(count: Int, follow: Bool) -> Int {
    follow ? Swift.max(0, count - followTail) : 0
  }

  /// 줄 번호 — 가장 큰 번호의 자릿수에 맞춰 앞을 띄운다(고정폭이라 오른쪽 끝이 맞는다)
  nonisolated static func lineNumber(_ index: Int, of count: Int) -> String {
    let n = String(index + 1)
    return String(repeating: " ", count: max(0, String(count).count - n.count)) + n
  }

  public var body: some View {
    // 줄 나눔은 한 번 — 색 없는 줄도 같은 나눔에서 만든다
    let raw = Self.rawLines(code)
    let lines = tokens ?? painted ?? Self.plainLines(raw)
    HStack(alignment: .top, spacing: 0) {
      codeArea(lines, raw: raw)
      tools
    }
    .background(ts.colors.surface2, in: RoundedRectangle(cornerRadius: TenseigoRadius.lg))
    .task(id: HighlightKey(code: code, lang: lang)) {
      guard tokens == nil, let highlight, let lang else {
        painted = nil
        return
      }
      // 새 색칠이 올 때까지 앞 색을 둔다 — 기록이 한 줄 붙을 때마다 색이 깜빡 빠지지 않게
      let result = await highlight(code, lang)
      if !Task.isCancelled { painted = result }
    }
  }

  @ViewBuilder private func codeArea(_ lines: [[Token]], raw: [String]) -> some View {
    let first = Self.firstShown(count: lines.count, follow: follow)
    let rows = ForEach(first..<lines.count, id: \.self) { i in
      lineView(lines[i], index: i, count: lines.count, level: lineLevel?(raw.indices.contains(i) ? raw[i] : "", i) ?? .info)
        .id(i)
    }
    // 기록 보기는 보이는 줄만 그린다
    let text = Group {
      if follow {
        LazyVStack(alignment: .leading, spacing: 0) { rows }
      } else {
        VStack(alignment: .leading, spacing: 0) { rows }
      }
    }
    .padding(.vertical, TenseigoSpace.s4)
    .padding(.leading, TenseigoSpace.s4)
    .frame(minHeight: minHeight, alignment: .top)
    .textSelection(.enabled)
    if follow {
      ScrollViewReader { proxy in
        ScrollView(wrap ? .vertical : [.vertical, .horizontal]) { text.frame(maxWidth: .infinity, alignment: .leading) }
          .onScrollGeometryChange(for: Bool.self) { g in
            // 한 줄보다 덜 남았으면 맨 아래로 본다
            g.contentSize.height - g.contentOffset.y - g.containerSize.height < TenseigoSpace.s4
          } action: { _, atBottom in stuck = atBottom }
          .onChange(of: code, initial: true) {
            guard stuck else { return }
            // 새 줄이 그려진 다음에 옮긴다 — 같은 순간에 옮기면 아직 없는 줄이라 멈춘다
            Task { @MainActor in
              await Task.yield()
              proxy.scrollTo(lines.count - 1, anchor: .bottom)
            }
          }
      }
    } else if wrap {
      text.frame(maxWidth: .infinity, alignment: .leading)
    } else {
      ScrollView(.horizontal) { text }
        .scrollIndicators(.hidden)
        .frame(maxWidth: .infinity, alignment: .leading)
    }
  }

  private var minHeight: CGFloat? {
    guard let minLines else { return nil }
    let line = TenseigoTextMetrics(ts.type.caption, family: .mono, dynamicTypeSize: dynamicTypeSize).lineHeight
    return CGFloat(minLines) * line + TenseigoSpace.s4 * 2
  }

  private func lineView(_ line: [Token], index: Int, count: Int, level: LineLevel) -> some View {
    HStack(alignment: .firstTextBaseline, spacing: TenseigoSpace.s4) {
      if lineNumbers {
        // 번호는 읽지도, 고르지도 않는다 — 복사한 코드에 섞이지 않게
        Text(Self.lineNumber(index, of: count))
          .tenseigoText(ts.type.caption, family: .mono)
          .foregroundStyle(ts.colors.textSubtle)
          .textSelection(.disabled)
          .accessibilityHidden(true)
      }
      Text(attributed(line))
        .tenseigoText(ts.type.caption, family: .mono)
        .foregroundStyle(level == .debug ? ts.colors.textSubtle : ts.colors.text)
        .fixedSize(horizontal: !wrap, vertical: true)
        .frame(maxWidth: wrap ? .infinity : nil, alignment: .leading)
    }
    .padding(.trailing, TenseigoSpace.s4)
    .frame(maxWidth: .infinity, alignment: .leading)
    .background(levelBackground(level))
  }

  private func levelBackground(_ level: LineLevel) -> Color? {
    switch level {
    case .error: ts.colors.dangerSoft
    case .warning: ts.colors.warningSoft
    case .debug, .info: nil
    }
  }

  /// 조각을 한 줄 글로 — 테마에 맞는 색 한 벌
  private func attributed(_ line: [Token]) -> AttributedString {
    var out = AttributedString()
    for token in line {
      var piece = AttributedString(token.text)
      if let color = ts.theme == .dark ? token.dark ?? token.light : token.light { piece.foregroundColor = color }
      out += piece
    }
    // 빈 줄도 줄 높이를 지키게
    return out.characters.isEmpty ? AttributedString(" ") : out
  }

  private var tools: some View {
    HStack(spacing: TenseigoSpace.s1) {
      if let lang {
        Text(langLabel ?? lang).tenseigoText(ts.type.caption, family: .mono).foregroundStyle(ts.colors.textSubtle).accessibilityHidden(true)
      }
      if wrapToggle {
        TIconButton(ts.messages.ui.codeWrap, icon: .wrapText, size: .sm, pressed: $wrap)
      }
      if copyable {
        TCopyButton(text: code, label: ts.messages.ui.codeCopy, size: .sm, sensitive: sensitiveCopy)
      }
    }
    .padding(.vertical, TenseigoSpace.s2)
    .padding(.trailing, TenseigoSpace.s2)
    .padding(.leading, TenseigoSpace.s1)
  }
}

private struct HighlightKey: Equatable {
  let code: String
  let lang: String?
}
