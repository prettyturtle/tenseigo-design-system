import SwiftUI

/// 스티커 하나 — 그림 주소 · 받음 여부 · 안내 · 그해에만 받는 계절 스티커의 연도와 계절 · 방금 받음
public struct TSticker: Identifiable, Sendable {
  public let id: String
  public let name: String
  public let art: URL?
  public let earned: Bool
  public let hint: String?
  /// 연도 글자 — 숫자(2027)나 연호(令和9) 그대로(웹 number | string)
  public let year: String?
  public let season: TenseigoSeason?
  public let isNew: Bool

  public init(id: String, name: String, art: URL?, earned: Bool, hint: String? = nil, year: Int? = nil, season: TenseigoSeason? = nil, isNew: Bool = false) {
    self.init(id: id, name: name, art: art, earned: earned, hint: hint, yearText: year.map(String.init), season: season, isNew: isNew)
  }

  /// 연도를 글자로 — 「令和9」 처럼 숫자가 아닌 연도
  public init(id: String, name: String, art: URL?, earned: Bool, hint: String? = nil, year: String, season: TenseigoSeason? = nil, isNew: Bool = false) {
    self.init(id: id, name: name, art: art, earned: earned, hint: hint, yearText: year, season: season, isNew: isNew)
  }

  private init(id: String, name: String, art: URL?, earned: Bool, hint: String?, yearText: String?, season: TenseigoSeason?, isNew: Bool) {
    self.id = id
    self.name = name
    self.art = art
    self.earned = earned
    self.hint = hint
    self.year = yearText
    self.season = season
    self.isNew = isNew
  }
}

/// 스티커 수첩 — 스티커 칸을 격자로 놓는다(좁으면 3열, 넓으면 4 · 5열). 받은 스티커는 그림과 이름, 못 받은 스티커는 실루엣과 「？？？」 · 안내.
/// 계절 스티커는 칸 모서리에 연도 도장, 방금 받은 스티커는 점 표시. 받은 스티커를 누르면 `onSelect` — 상세는 부모가 연다.
public struct TStickerBook: View {
  private let stickers: [TSticker]
  private let label: String?
  private let onSelect: ((String) -> Void)?
  @State private var width: CGFloat = 0
  @Environment(\.tenseigo) private var ts

  public init(stickers: [TSticker], label: String? = nil, onSelect: ((String) -> Void)? = nil) {
    self.stickers = stickers
    self.label = label
    self.onSelect = onSelect
  }

  /// 웹 컨테이너 쿼리 폭 — @md 448 · @2xl 672
  nonisolated static let containerMd: CGFloat = TenseigoSpace.s16 * 7 // tokens-only: 웹 컨테이너 쿼리 @md(28rem)
  nonisolated static let container2xl: CGFloat = TenseigoSpace.s16 * 10.5 // tokens-only: 웹 컨테이너 쿼리 @2xl(42rem)

  /// 열 수 — 칸 폭 448 이상 4 · 672 이상 5(웹 @md · @2xl), 그 밖 3
  nonisolated static func columns(width: CGFloat) -> Int {
    width >= container2xl ? 5 : width >= containerMd ? 4 : 3
  }

  /// 칸 읽기 — 받음: 「2027년 칠석, 2027년, 새 스티커」 · 못 받음: 「아직 못 받은 스티커, 안내」
  nonisolated static func label(_ s: TSticker, ui: TenseigoMessages.UI) -> String {
    guard s.earned else { return [ui.stickerLocked, s.hint].compactMap(\.self).joined(separator: ", ") }
    return [s.name, s.year.map { TenseigoMessages.fill(ui.stickerYear, ["year": $0]) }, s.isNew ? ui.stickerNew : nil].compactMap(\.self).joined(separator: ", ")
  }

  public var body: some View {
    let ui = ts.messages.ui
    let earned = stickers.filter(\.earned).count
    let cols = Array(repeating: GridItem(.flexible(), spacing: TenseigoSpace.s3, alignment: .top), count: Self.columns(width: width))
    LazyVGrid(columns: cols, spacing: TenseigoSpace.s3) {
      ForEach(stickers) { s in slot(s) }
    }
    .onGeometryChange(for: CGFloat.self) { $0.size.width } action: { width = $0 }
    .accessibilityElement(children: .contain)
    .accessibilityLabel("\(label ?? ui.stickerBook), \(TenseigoMessages.fill(ui.stickerCount, ["n": earned, "total": stickers.count]))")
  }

  private func slot(_ s: TSticker) -> some View {
    UnlockTile(unlocked: s.earned, label: Self.label(s, ui: ts.messages.ui), selected: nil, tall: true, hint: s.hint, action: { onSelect?(s.id) }) {
      UnlockArt(url: s.art, revealed: s.earned, loading: false, fit: .fit)
        .padding(TenseigoSpace.s2)
        .aspectRatio(1, contentMode: .fit)
        .background(ts.colors.surface2, in: RoundedRectangle(cornerRadius: TenseigoRadius.md))
        .overlay(alignment: .bottomTrailing) {
          if let year = s.year {
            TNameSeal(name: year, size: TenseigoSpace.s8, tone: s.season.map(Self.tone) ?? .correct, animate: false, decorative: true)
              .padding(TenseigoSpace.s1)
          }
        }
    } marks: {
      if s.earned && s.isNew { TBadge.dot(tone: .accent).padding(TenseigoSpace.s2) }
    } name: {
      Text(s.name).tenseigoText(ts.type.label).foregroundStyle(ts.colors.text).lineLimit(1)
    }
  }

  nonisolated static func tone(_ season: TenseigoSeason) -> TStampTone {
    switch season {
    case .spring: .spring
    case .summer: .summer
    case .autumn: .autumn
    case .winter: .winter
    }
  }
}
