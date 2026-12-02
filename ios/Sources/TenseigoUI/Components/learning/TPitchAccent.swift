import SwiftUI

/// 높낮이 줄 — 가나 위에 박마다 높음(위 선) · 낮음(아래 선)을 잇고, 내려가는 자리에 꺾인 내림 표시를 둔다.
/// 가나는 늘 일본어 글꼴(jp)로, 크기는 `style`(기본 ts.type.jaLine — 웹 문장 줄). 화면 읽기는 낱말 + 「높낮이: 낮고 높고 …」 를 읽는다.
public struct TPitchAccent: View {
  /// 박의 높이
  public enum Level: Sendable, CaseIterable {
    case low, high
  }

  private let kana: String
  private let mora: [String]?
  private let accent: Int
  private let levels: [Level]?
  private let label: String?
  private let style: TenseigoTextStyle?
  @Environment(\.tenseigo) private var ts
  @Environment(\.dynamicTypeSize) private var dynamicTypeSize

  /// `accent` 는 도쿄 말 악센트 번호(0 평판 · n 은 n 번째 박 뒤에서 내려감), `levels` 는 박마다 높낮이를 직접(accent 보다 이긴다). `mora` 는 박을 직접 나눠 줄 때.
  /// `style` 은 가나의 글자 단계(기본 ts.type.jaLine)
  public init(kana: String, mora: [String]? = nil, accent: Int = 0, levels: [Level]? = nil, label: String? = nil, style: TenseigoTextStyle? = nil) {
    self.kana = kana
    self.mora = mora
    self.accent = accent
    self.levels = levels
    self.label = label
    self.style = style
  }

  public var body: some View {
    let t = ts.messages.ui
    let parts = mora ?? Self.splitMora(kana)
    let lv = levels.flatMap { $0.count == parts.count ? $0 : nil } ?? Self.levels(count: parts.count, accent: accent)
    let drop = Self.drop(levels: lv, accent: levels == nil ? accent : nil, count: parts.count)
    let pattern = lv.map { $0 == .high ? t.pitchHigh : t.pitchLow }.joined(separator: " ")
    let wraps = Self.wraps(dynamicTypeSize)
    // 큰 글자(AX 크기)에서는 박을 다음 줄로 넘긴다 — 긴 낱말이 화면 밖으로 넘치지 않게. 배치만 바꿔 같은 박 그림을 쓴다
    let layout = wraps ? AnyLayout(TFlowLayout(spacing: 0, lineSpacing: TenseigoSpace.s1)) : AnyLayout(HStackLayout(spacing: 0))
    layout {
      ForEach(Array(parts.enumerated()), id: \.offset) { i, m in
        VStack(spacing: TenseigoSpace.s1) {
          // 높음은 위 선, 낮음은 아래 선. 높이가 바뀌는 박은 왼쪽 세로선으로 잇고, 내림 자리는 오른쪽에 꺾인 선
          Color.clear
            .frame(height: TenseigoSpace.s3)
            .overlay(alignment: lv[i] == .high ? .top : .bottom) { line.frame(height: ChoiceGeometry.ring) }
            .overlay(alignment: .leading) { if i > 0 && lv[i] != lv[i - 1] && i - 1 != drop { line.frame(width: ChoiceGeometry.ring) } }
            .overlay(alignment: .trailing) { if i == drop { line.frame(width: ChoiceGeometry.ring) } }
          Text(m)
            .tenseigoText(style ?? ts.type.jaLine, family: .jp)
            .padding(.horizontal, TenseigoSpace.s1)
        }
      }
    }
    .fixedSize(horizontal: !wraps, vertical: true)
    .accessibilityElement(children: .ignore)
    .accessibilityLabel(label.map { Text($0) } ?? Text(TRubyText.japanese(kana)) + Text(", " + TenseigoMessages.fill(t.pitchOf, ["pattern": pattern])))
  }

  private var line: some View { Rectangle().fill(ts.colors.accentStrong) }

  // MARK: 규칙 — 웹 PitchAccent 와 같다

  /// 박 줄을 줄 바꿈하는가 — AX 크기에서만(기본 글자 크기 모양은 그대로)
  nonisolated static func wraps(_ size: DynamicTypeSize) -> Bool {
    size.isAccessibilitySize
  }

  /// 가나를 박으로 — きょう → きょ · う, がっこう → が · っ · こ · う(작은 ゃゅょ · ぁぃぅぇぉ · ゎ 는 앞 박에 붙는다)
  nonisolated static func splitMora(_ kana: String) -> [String] {
    let small = Set("ぁぃぅぇぉゃゅょゎァィゥェォャュョヮ")
    var out: [String] = []
    for c in kana {
      if small.contains(c), !out.isEmpty { out[out.count - 1].append(c) } else { out.append(String(c)) }
    }
    return out
  }

  /// 악센트 번호 → 박마다 높낮이. 첫 박과 둘째 박은 높이가 늘 다르다. 범위 밖 번호는 평판
  nonisolated static func levels(count: Int, accent: Int) -> [Level] {
    let n = accent >= 0 && accent <= count ? accent : 0
    return (0..<count).map { i in
      if n == 1 { return i == 0 ? .high : .low }
      if i == 0 { return .low }
      return n == 0 || i < n ? .high : .low
    }
  }

  /// 내림 자리(이 박 뒤에서 내려간다) — 높낮이를 직접 주면 처음 높음 → 낮음 자리, 번호면 번호 − 1. 없으면 -1
  nonisolated static func drop(levels: [Level], accent: Int?, count: Int) -> Int {
    if let accent { return accent > 0 && accent <= count ? accent - 1 : -1 }
    return levels.indices.first { levels[$0] == .high && levels.indices.contains($0 + 1) && levels[$0 + 1] == .low } ?? -1
  }
}
