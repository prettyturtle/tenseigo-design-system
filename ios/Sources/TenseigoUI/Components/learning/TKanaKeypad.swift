import SwiftUI

/// 히라가나 · 가타카나
public enum TKanaScript: Sendable, CaseIterable {
  case hiragana, katakana
}

/// 마지막 글자에 다는 표시 — 탁음(゛) · 반탁음(゜) · 작은 글자
public enum TKanaMark: Sendable, CaseIterable {
  case dakuten, handakuten, small
}

/// 화면 가나 자판 — 50음 표 그대로 행마다 다섯 칸. 위에 히라가나 · 가타카나 전환과 한 글자 지우기, 맨 아래 줄에 ん · ー · ゛ · ゜ · 小.
/// ゛ ゜ 小 는 마지막 글자에 표시를 달고(다시 누르면 뗀다), 달 수 없을 때는 흐리게 둔다.
// hako-debt: 플릭 입력(휴대폰 12키)은 없다 — 한 화면에 55칸이라 높이가 크다. 좁은 화면에서 자판이 길다는 말이 나오면 12키 + 플릭을 더한다
public struct TKanaKeypad: View {
  private enum Key: Hashable {
    case ch(Character)
    case mark(TKanaMark)
  }

  @Binding private var value: String
  private let external: Binding<TKanaScript>?
  private let label: String?
  @State private var own: TKanaScript
  @Environment(\.tenseigo) private var ts

  /// `script` 를 주면 히라가나 · 가타카나 전환을 부모가 가진다. 아니면 `defaultScript` 에서 시작한다
  public init(value: Binding<String>, script: Binding<TKanaScript>? = nil, defaultScript: TKanaScript = .hiragana, label: String? = nil) {
    _value = value
    external = script
    _own = State(initialValue: defaultScript)
    self.label = label
  }

  private var script: Binding<TKanaScript> { external ?? $own }

  public var body: some View {
    let t = ts.messages.ui
    VStack(spacing: TenseigoSpace.s3) {
      HStack(spacing: TenseigoSpace.s3) {
        TSegmentedControl(t.kanaScript, options: [TSegmentOption(value: TKanaScript.hiragana, label: t.kanaHiragana), TSegmentOption(value: .katakana, label: t.kanaKatakana)], value: script)
        Spacer(minLength: 0)
        TIconButton(t.kanaBackspace, icon: .delete, variant: .outline) { value = String(value.dropLast()) }
      }
      VStack(spacing: TenseigoSpace.s1) {
        ForEach(Array(Self.gojuon.enumerated()), id: \.offset) { _, row in
          HStack(spacing: TenseigoSpace.s1) {
            ForEach(Array(row.enumerated()), id: \.offset) { _, k in
              if let k { key(k) } else { Color.clear.frame(maxWidth: .infinity).accessibilityHidden(true) }
            }
          }
        }
      }
      .accessibilityElement(children: .contain)
      .accessibilityLabel(label ?? t.kanaKeypad)
    }
  }

  private func key(_ k: Key) -> some View {
    let t = ts.messages.ui
    let inert: Bool
    let face: String
    let name: Text
    switch k {
    case let .ch(c):
      inert = false
      face = script.wrappedValue == .katakana ? Self.katakana(String(c)) : String(c)
      name = c == "ー" ? Text(t.kanaLong) : Text(TRubyText.japanese(face))
    case let .mark(m):
      inert = Self.apply(value, m) == nil
      face = Self.markFace(m)
      name = Text(m == .dakuten ? t.kanaDakuten : m == .handakuten ? t.kanaHandakuten : t.kanaSmall)
    }
    return Button { press(k) } label: {
      Text(face).tenseigoText(ts.type.headline, family: .jp)
    }
    .buttonStyle(TButtonStyle(.secondary, block: true))
    // 표시를 달 수 없을 때는 끈다 — 화면 읽기는 흐림으로 읽고 그대로 지나간다
    .disabled(inert)
    .accessibilityLabel(name)
  }

  private func press(_ k: Key) {
    switch k {
    case let .ch(c): value += script.wrappedValue == .katakana ? Self.katakana(String(c)) : String(c)
    case let .mark(m): if let next = Self.apply(value, m) { value = next }
    }
  }

  private static let gojuon: [[Key?]] = {
    let rows = ["あいうえお", "かきくけこ", "さしすせそ", "たちつてと", "なにぬねの", "はひふへほ", "まみむめも", "や_ゆ_よ", "らりるれろ", "わ___を"]
    return rows.map { $0.map { $0 == "_" ? nil : Key.ch($0) } } + [[.ch("ん"), .ch("ー"), .mark(.dakuten), .mark(.handakuten), .mark(.small)]]
  }()

  nonisolated static func markFace(_ m: TKanaMark) -> String {
    switch m {
    case .dakuten: "゛"
    case .handakuten: "゜"
    case .small: "小"
    }
  }

  // MARK: 규칙 — 웹 markKana · applyMark 와 같다

  private nonisolated static func pairs(_ s: String) -> [(Character, Character)] {
    s.split(separator: " ").map { ($0.first!, $0.last!) }
  }

  private nonisolated static let dakuten = pairs("かが きぎ くぐ けげ こご さざ しじ すず せぜ そぞ ただ ちぢ つづ てで とど はば ひび ふぶ へべ ほぼ うゔ")
  private nonisolated static let handakuten = pairs("はぱ ひぴ ふぷ へぺ ほぽ")
  private nonisolated static let small = pairs("あぁ いぃ うぅ えぇ おぉ つっ やゃ ゆゅ よょ わゎ")

  /// 가나 한 글자에 표시를 단다(가타카나도). 이미 달려 있으면 뗀다. 달 수 없는 글자는 nil
  nonisolated static func mark(_ ch: String, _ mark: TKanaMark) -> String? {
    let h = hiragana(ch)
    let kata = h != ch
    let back = { (r: Character) in kata ? katakana(String(r)) : String(r) }
    let table = mark == .dakuten ? dakuten : mark == .handakuten ? handakuten : small
    for (base, marked) in table {
      if h == String(base) { return back(marked) }
      if h == String(marked) { return back(base) }
    }
    // 반탁음은 탁음 글자에서도 바로 — ば → ぱ
    if mark == .handakuten, let d = dakuten.first(where: { String($0.1) == h }), let p = handakuten.first(where: { $0.0 == d.0 }) { return back(p.1) }
    return nil
  }

  /// 값의 마지막 글자에 표시를 단 새 값. 달 수 없으면 nil
  nonisolated static func apply(_ value: String, _ m: TKanaMark) -> String? {
    guard let last = value.last, let r = mark(String(last), m) else { return nil }
    return String(value.dropLast()) + r
  }

  /// 가타카나 → 히라가나(ァ–ヶ 만 옮기고 ー 등은 그대로)
  nonisolated static func hiragana(_ s: String) -> String {
    String(String.UnicodeScalarView(s.unicodeScalars.map { (0x30A1...0x30F6).contains($0.value) ? Unicode.Scalar($0.value - 0x60)! : $0 }))
  }

  /// 히라가나 → 가타카나(ぁ–ゖ · ゝゞ 만 옮긴다 — 웹 toKatakana)
  nonisolated static func katakana(_ s: String) -> String {
    String(String.UnicodeScalarView(s.unicodeScalars.map { (0x3041...0x3096).contains($0.value) || (0x309D...0x309E).contains($0.value) ? Unicode.Scalar($0.value + 0x60)! : $0 }))
  }
}
