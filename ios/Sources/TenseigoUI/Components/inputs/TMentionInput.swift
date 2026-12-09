import SwiftUI

/// @멘션 값 다루기 — 값은 「@[이름](id)」 토큰이 든 글(markup), 칸에는 「@이름」 만 보인다. 웹 inputs/mention.ts 와 같은 규칙이라 서버도 같은 토큰을 읽는다.
/// 사람이 친 글의 「\」 · 「@[」 는 막아 두어 토큰을 흉내 낸 글이 멘션이 되지 않는다 — 서버는 `ids(in:)` 를 받는 사람 권한과 대조해야 한다.
/// 토큰의 label 은 보여 주기용이라 믿지 않는다 — 서버는 id 로 사람을 다시 찾아 이름을 정규화해 저장 · 표시한다.
public enum TMention {
  /// 부를 수 있는 사람 하나 — `keywords` 는 이름 말고도 찾을 말(일본어 읽기 · 영문 이름)
  public struct Option: Identifiable, Sendable, Hashable {
    public let id: String
    public let label: String
    public let description: String?
    public let keywords: [String]
    public let disabled: Bool

    public init(id: String, label: String, description: String? = nil, keywords: [String] = [], disabled: Bool = false) {
      self.id = id
      self.label = label
      self.description = description
      self.keywords = keywords
      self.disabled = disabled
    }
  }

  /// 보이는 글 안 멘션 하나의 자리 [start, end) — 「@이름」 전체(UTF-16 자리, 웹과 같다)
  struct Range: Equatable, Sendable {
    var start: Int
    var end: Int
    var id: String
    var label: String
  }

  /// 멘션된 id(중복 없이, 나온 차례) — 알림 보낼 사람
  public static func ids(in markup: String) -> [String] {
    var seen: [String] = []
    for m in parse(markup).mentions where !seen.contains(m.id) { seen.append(m.id) }
    return seen
  }

  /// 보이는 글(토큰을 「@이름」 으로 푼 글)
  public static func text(of markup: String) -> String { parse(markup).text }

  /// 읽을 markup 길이 상한(UTF-16) — 넘으면 멘션을 찾지 않고 글 그대로 둔다
  static let maxMarkupLength = 50_000 // tokens-only: 멘션 글 길이 상한(댓글 · 메모로 넉넉한 길이)

  /// markup → 보이는 글 + 멘션 자리. 닫는 「]」 · 「)」 자리를 뒤에서 앞으로 한 번 훑어 표로 두고 읽는다 —
  /// 토큰마다 앞으로 찾으면 닫히지 않은 「@[」 가 이어질 때 글 길이의 제곱만큼 느려진다(웹 parseMentions 와 같은 규칙)
  static func parse(_ markup: String) -> (text: String, mentions: [Range]) {
    let u = Array(markup.utf16)
    guard u.count <= maxMarkupLength else { return (markup, []) }
    var text: [UInt16] = []
    var mentions: [Range] = []
    let backslash = UInt16(UInt8(ascii: "\\")), at = UInt16(UInt8(ascii: "@")), open = UInt16(UInt8(ascii: "[")), close = UInt16(UInt8(ascii: "]"))
    let paren = UInt16(UInt8(ascii: "(")), parenClose = UInt16(UInt8(ascii: ")"))
    // nextClose[k] · nextParen[k] — k 부터 처음 나오는 「]」 · 「)」 자리(없으면 nil)
    var nextClose = [Int?](repeating: nil, count: u.count + 2)
    var nextParen = [Int?](repeating: nil, count: u.count + 2)
    for k in stride(from: u.count - 1, through: 0, by: -1) {
      nextClose[k] = u[k] == close ? k : nextClose[k + 1]
      nextParen[k] = u[k] == parenClose ? k : nextParen[k + 1]
    }
    var i = 0
    while i < u.count {
      if u[i] == backslash, i + 1 < u.count {
        text.append(u[i + 1])
        i += 2
        continue
      }
      if u[i] == at, i + 1 < u.count, u[i + 1] == open, let labelEnd = nextClose[i + 2], labelEnd + 1 < u.count, u[labelEnd + 1] == paren, let idEnd = nextParen[labelEnd + 2] {
        let label = String(decoding: u[(i + 2)..<labelEnd], as: UTF16.self)
        let id = String(decoding: u[(labelEnd + 2)..<idEnd], as: UTF16.self)
        let start = text.count
        text.append(at)
        text.append(contentsOf: Array(label.utf16))
        mentions.append(Range(start: start, end: text.count, id: id, label: label))
        i = idEnd + 1
        continue
      }
      text.append(u[i])
      i += 1
    }
    return (String(decoding: text, as: UTF16.self), mentions)
  }

  /// 보이는 글 + 멘션 자리 → markup. 자리가 글과 맞지 않는 멘션(「@이름」 이 아님)은 글로 남긴다
  static func serialize(_ text: String, _ mentions: [Range]) -> String {
    let u = Array(text.utf16)
    var out = ""
    var last = 0
    for m in mentions.sorted(by: { $0.start < $1.start }) {
      guard m.start >= last, m.end <= u.count, String(decoding: u[m.start..<m.end], as: UTF16.self) == "@" + m.label else { continue }
      out += escape(String(decoding: u[last..<m.start], as: UTF16.self)) + "@[\(m.label.replacingOccurrences(of: "]", with: ""))](\(m.id.replacingOccurrences(of: ")", with: "")))"
      last = m.end
    }
    return out + escape(String(decoding: u[last...], as: UTF16.self))
  }

  static func escape(_ s: String) -> String {
    s.replacingOccurrences(of: "\\", with: "\\\\").replacingOccurrences(of: "@[", with: "@\\[")
  }

  /// 글이 prev → next 로 바뀌었을 때의 멘션 — 바뀐 곳 앞은 그대로, 뒤는 길이 차만큼 옮기고, 바뀐 곳에 걸친 멘션은 글로 풀린다
  static func shift(_ prev: String, _ next: String, _ mentions: [Range], caret: Int? = nil) -> [Range] {
    let a = Array(prev.utf16), b = Array(next.utf16)
    let delta = b.count - a.count
    let maxP = Swift.min(a.count, b.count, caret.map { Swift.max(0, $0 - Swift.max(0, delta)) } ?? Int.max)
    var p = 0
    while p < maxP && a[p] == b[p] { p += 1 }
    let maxS = Swift.min(a.count - p, b.count - p, caret.map { Swift.max(0, b.count - $0) } ?? Int.max)
    var s = 0
    while s < maxS && a[a.count - 1 - s] == b[b.count - 1 - s] { s += 1 }
    let prevEnd = a.count - s
    return mentions.compactMap { m in
      if m.end <= p { return m }
      if m.start >= prevEnd { return Range(start: m.start + delta, end: m.end + delta, id: m.id, label: m.label) }
      return nil
    }
  }

  /// 커서 바로 앞이 「@찾는말」 이면 그 자리 — @ 는 글 처음이거나 빈칸 · 여는 괄호 뒤. 멘션 안이거나 빈칸이 끼면 nil
  static func queryAt(_ text: String, caret: Int, mentions: [Range], max: Int = 30) -> (start: Int, query: String)? {
    if mentions.contains(where: { caret > $0.start && caret <= $0.end }) { return nil }
    let u = Array(text.utf16)
    guard caret <= u.count else { return nil }
    var i = caret - 1
    while i >= 0 && caret - i <= max + 1 {
      let c = String(decoding: [u[i]], as: UTF16.self)
      if c.first?.isWhitespace ?? false { return nil }
      if c == "@" {
        if i > 0 {
          let before = String(decoding: [u[i - 1]], as: UTF16.self)
          if !((before.first?.isWhitespace ?? false) || "(（「".contains(before)) { return nil }
        }
        return (i, String(decoding: u[(i + 1)..<caret], as: UTF16.self))
      }
      i -= 1
    }
    return nil
  }

  /// [start, end) 를 「@이름 」 으로 바꾸고 멘션을 더한다. 새 커서는 빈칸 뒤
  static func insert(_ text: String, _ mentions: [Range], start: Int, end: Int, who: Option) -> (text: String, mentions: [Range], caret: Int) {
    let u = Array(text.utf16)
    let piece = Array("@\(who.label) ".utf16)
    let next = String(decoding: Array(u[..<start]) + piece + Array(u[end...]), as: UTF16.self)
    let moved = shift(text, next, mentions, caret: start + piece.count)
    let added = Range(start: start, end: start + 1 + who.label.utf16.count, id: who.id, label: who.label)
    return (next, (moved + [added]).sorted { $0.start < $1.start }, start + piece.count)
  }

  /// 커서 자리(UTF-16). 글이 바뀌어 예전 선택 자리가 글 밖이면 끝으로 — 옛 인덱스로 재면 앱이 죽는다
  static func caret(_ text: String, _ selection: TextSelection?) -> Int {
    guard case .selection(let r)? = selection?.indices, r.upperBound >= text.startIndex, r.upperBound <= text.endIndex,
      r.upperBound.samePosition(in: text.utf16) != nil
    else { return text.utf16.count }
    return text.utf16.distance(from: text.startIndex, to: r.upperBound)
  }

  /// 한 글자를 지워 멘션 끝을 건드렸으면 그 멘션을 통째로 지운 글 — Backspace 로 멘션 하나가 사라지게(웹과 같다).
  /// 지운 자리는 지운 뒤의 커서로 정한다 — 앞에서부터 같은 글자를 세면 「@하루루」 처럼 같은 글자가 이어질 때 엉뚱한 자리를 고른다
  static func removeWhole(prev: String, next: String, mentions: [Range], caret: Int? = nil) -> (text: String, mentions: [Range], caret: Int)? {
    let a = Array(prev.utf16), b = Array(next.utf16)
    guard b.count == a.count - 1 else { return nil }
    let fits = { (p: Int) in p >= 0 && p < a.count && Array(a[..<p]) == Array(b[..<p]) && Array(a[(p + 1)...]) == Array(b[p...]) }
    var p: Int
    if let caret, fits(caret) {
      p = caret
    } else {
      p = 0
      while p < b.count && a[p] == b[p] { p += 1 }
    }
    guard let m = mentions.first(where: { $0.end - 1 == p }), fits(p) else { return nil }
    let cut = String(decoding: Array(a[..<m.start]) + Array(a[m.end...]), as: UTF16.self)
    return (cut, shift(prev, cut, mentions.filter { $0 != m }, caret: m.start), m.start)
  }
}

/// @멘션 글 칸 — 「@」 를 치면 칸 아래에 사람 목록이 뜨고, 누르면 「@이름 」 으로 넣는다. 넣은 멘션은 값에 토큰으로 남고,
/// 멘션 끝에서 지우면 통째로 지운다. 값은 「@[이름](id)」 이 든 글 — 알림 보낼 사람은 `TMention.ids(in:)`.
public struct TMentionInput: View {
  @Binding private var markup: String
  private let label: String
  private let options: [TMention.Option]
  private let placeholder: String?
  private let help: String?
  private let reserveHelp: Bool
  private let status: TFieldStatus
  private let rows: Int
  private let maxRows: Int
  private let hideLabel: Bool
  private let emptyText: String?
  private let onQueryChange: ((String?) -> Void)?
  @State private var text = ""
  @State private var mentions: [TMention.Range] = []
  @State private var selection: TextSelection?
  @State private var inserts = 0
  /// 코드로 바꾼 글 — 그 바뀜이 다시 들어와도 멘션을 또 옮기지 않게
  @State private var programmatic: String?
  /// 입력기 조합 중에 보일 찾는 말 — 조합 전 마지막 것(조합 중 글자로 찾으면 목록 · 수 알림 · 서버 찾기가 글자마다 흔들린다)
  @State private var held: Query?
  /// 화살표로 고른 사람(하드웨어 키보드)
  @State private var active: Int?
  @State private var probe = EditProbe()
  @FocusState private var focused: Bool
  @Environment(\.tenseigo) private var ts
  @Environment(\.isEnabled) private var isEnabled

  /// `onQueryChange` 는 「@」 뒤 찾는 말이 바뀔 때(서버에서 사람을 찾아 options 를 바꿀 때) — 목록이 닫히면 nil
  public init(_ label: String, options: [TMention.Option], value: Binding<String>, placeholder: String? = nil, help: String? = nil, reserveHelp: Bool = true, status: TFieldStatus = .default, rows: Int = 3, maxRows: Int = 6, hideLabel: Bool = false, emptyText: String? = nil, onQueryChange: ((String?) -> Void)? = nil) {
    _markup = value
    self.label = label
    self.options = options
    self.placeholder = placeholder
    self.help = help
    self.reserveHelp = reserveHelp
    self.status = status
    self.rows = rows
    self.maxRows = Swift.max(rows, maxRows)
    self.hideLabel = hideLabel
    self.emptyText = emptyText
    self.onQueryChange = onQueryChange
  }

  /// 「@」 자리와 그 뒤 찾는 말
  struct Query: Equatable {
    var start: Int
    var query: String
  }

  private var caret: Int {
    TMention.caret(text, selection)
  }

  /// 지금 글의 찾는 말 — 칸에 초점이 있을 때만
  private var liveQuery: Query? {
    guard focused, let q = TMention.queryAt(text, caret: caret, mentions: mentions) else { return nil }
    return Query(start: q.start, query: q.query)
  }

  /// 찾는 말에 맞는 사람 — 목록에 보이는 앞 6명
  private func matches(_ q: String) -> [TMention.Option] {
    Array(options.filter { TextMatch.matches(q, [$0.label] + $0.keywords) }.prefix(6))
  }

  public var body: some View {
    let query = probe.isComposing ? held : liveQuery
    let found = query.map { matches($0.query) } ?? []
    TFieldFrame(label, hideLabel: hideLabel, status: status, result: nil, help: help, aside: nil, reserveHelp: reserveHelp, disabled: !isEnabled, describesItself: true, content:
      VStack(alignment: .leading, spacing: TenseigoSpace.s1) {
        TextField(label, text: $text, selection: $selection, prompt: Text(placeholder ?? "").foregroundStyle(ts.colors.textSubtle), axis: .vertical)
          .accessibilityLabel(label)
          .lineLimit(rows...maxRows)
          .tenseigoText(ts.type.body)
          .focused($focused)
          // 여러 줄이라 반환 키가 줄바꿈 — 키보드를 닫을 길을 키보드 위에 둔다
          .modifier(KeyboardBar(shown: focused) { focused = false })
          .watchesComposition(probe, focused: { focused }, ended: { held = liveQuery })
          // hako-debt: 칸이 ↑↓ 로 커서도 옮기는지 기기 미확인 — 옮기면 keyCommands 로
          .onKeyPress(keys: [.upArrow, .downArrow]) { press in
            guard query != nil, let next = ListKeys.step(active: active, down: press.key == .downArrow, enabled: found.map { !$0.disabled }) else { return .ignored }
            active = next
            return .handled
          }
          .padding(.horizontal, TenseigoComponent.TextField.paddingX(ts.density))
          .padding(.vertical, TenseigoSpace.s3)
          .modifier(FieldBox(status: status, focused: focused, autoHeight: true))
          .tenseigoKeepsKeyboard()
          .accessibilityHint(help ?? "")
        if let query {
          // 사람을 골라 넣은 뒤에도 계속 친다
          list(found, query: query).tenseigoKeepsKeyboard().revealsAboveKeyboard()
        }
      }, announces: focused && !probe.isComposing
    )
    .onAppear { load(markup) }
    .onChange(of: markup) { _, now in if now != TMention.serialize(text, mentions) { load(now) } }
    .onChange(of: text) { old, now in edited(old, now) }
    .onChange(of: liveQuery) { _, now in if !probe.isComposing { held = now } }
    .onChange(of: query?.query) { _, now in
      active = nil
      onQueryChange?(now)
    }
    .tenseigoHaptic(.selection, trigger: inserts)
  }

  private func list(_ found: [TMention.Option], query: Query) -> some View {
    let t = ts.messages.ui
    return VStack(alignment: .leading, spacing: 0) {
      if found.isEmpty {
        Text(emptyText ?? t.noMatch).tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted)
          .padding(TenseigoSpace.s3)
      }
      ForEach(Array(found.enumerated()), id: \.element.id) { i, o in
        Button { insert(o, at: query) } label: {
          VStack(alignment: .leading, spacing: 0) {
            Text(o.label).tenseigoText(ts.type.body).foregroundStyle(ts.colors.text)
            if let d = o.description { Text(d).tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted) }
          }
          .frame(maxWidth: .infinity, minHeight: TenseigoSize.touch, alignment: .leading)
          .padding(.horizontal, TenseigoSpace.s3)
          // 화살표로 고른 줄(웹 활성 줄 bg-surface-2)
          .background(active == i ? ts.colors.surface2 : .clear)
          .contentShape(Rectangle())
        }
        // 목록 줄은 줄어들지 않고 바탕이 옅게 깔린다(TActionSheet · TSelect 줄과 같다)
        .buttonStyle(MenuRowStyle())
        .disabled(o.disabled)
        .opacity(o.disabled ? TenseigoState.disabled : 1)
      }
    }
    .background(ts.colors.surfaceRaised, in: RoundedRectangle(cornerRadius: TenseigoRadius.md))
    .overlay { RoundedRectangle(cornerRadius: TenseigoRadius.md).strokeBorder(ts.colors.border, lineWidth: 1) }
    .onAppear { AccessibilityNotification.Announcement(TenseigoMessages.fill(t.mentionCount, ["n": found.count])).post() }
  }

  private func load(_ m: String) {
    let p = TMention.parse(m)
    mentions = p.mentions
    setText(p.text)
  }

  private func setText(_ v: String) {
    if v != text {
      programmatic = v
      // 예전 글의 선택 자리는 새 글에서 뜻이 없다 — 새 끝으로 옮긴다
      selection = TextSelection(insertionPoint: v.endIndex)
    }
    text = v
  }

  private func edited(_ old: String, _ now: String) {
    if now == programmatic {
      programmatic = nil
      return
    }
    // 화살표로 고른 사람이 있을 때 하드웨어 Return — 줄바꿈 대신 그 사람을 넣는다(웹 Enter)
    if let i = active, TextEdits.insertedNewline(old: old, now: now), let q = TMention.queryAt(old, caret: caret - 1, mentions: mentions) {
      let found = matches(q.query)
      if found.indices.contains(i), !found[i].disabled {
        setText(old)
        insert(found[i], at: Query(start: q.start, query: q.query))
        return
      }
    }
    if let whole = TMention.removeWhole(prev: old, next: now, mentions: mentions, caret: caret) {
      mentions = whole.mentions
      setText(whole.text)
      place(whole.caret)
    } else {
      mentions = TMention.shift(old, now, mentions, caret: caret)
    }
    let next = TMention.serialize(text, mentions)
    if next != markup { markup = next }
  }

  private func insert(_ who: TMention.Option, at q: Query) {
    let r = TMention.insert(text, mentions, start: q.start, end: q.start + 1 + q.query.utf16.count, who: who)
    mentions = r.mentions
    setText(r.text)
    markup = TMention.serialize(r.text, r.mentions)
    inserts += 1
    place(r.caret)
  }

  private func place(_ offset: Int) {
    let i = text.utf16.index(text.startIndex, offsetBy: Swift.min(offset, text.utf16.count))
    selection = TextSelection(insertionPoint: i)
  }
}
