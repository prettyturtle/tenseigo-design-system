import CoreText
import CoreTransferable
import SwiftUI
import UniformTypeIdentifiers

/// 축하 카드 — 상장 · 졸업장 · 연속 등교 고비를 3:4 고정 틀에 그리고, 사용자가 공유를 누를 때만 이미지(PNG)로 만들어 공유 시트(저장 포함)를 연다.
/// 카드는 이미지와 같은 고정 틀(300 × 400 좌표)이라 폭을 따라 함께 커지고 줄어든다. 날짜 글자는 부모가 언어 · 시간대를 정해 만들어 넘긴다.
public struct TShareCard: View {
  /// 상장 · 졸업장 · 연속 등교 고비(7 · 30 · 100 · 365일)
  public enum Variant: Sendable, CaseIterable {
    case certificate, diploma, streak
  }

  private let variant: Variant
  private let recipient: String
  private let title: String?
  private let titleJa: String?
  private let bodyText: String?
  private let date: String?
  private let issuer: String?
  private let days: Int?
  private let seal: TStampDefinition?
  private let fileName: String?
  private let shareText: String?
  private let scale: CGFloat
  @Environment(\.tenseigo) private var ts

  /// `seal` 을 비우면 상장 秀 · 졸업장 祝 · 연속 등교 皆勤, `noSeal` 이면 도장 없음. `scale` 은 이미지 배율(300 × 400 → 1200 × 1600)
  public init(
    variant: Variant,
    recipient: String,
    title: String? = nil,
    titleJa: String? = nil,
    body: String? = nil,
    date: String? = nil,
    issuer: String? = nil,
    days: Int? = nil,
    seal: TStampDefinition? = nil,
    noSeal: Bool = false,
    fileName: String? = nil,
    shareText: String? = nil,
    scale: CGFloat = TShareCardLayout.defaultScale
  ) {
    self.variant = variant
    self.recipient = recipient
    self.title = title
    self.titleJa = titleJa
    bodyText = body
    self.date = date
    self.issuer = issuer
    self.days = days
    self.seal = noSeal ? nil : (seal ?? Self.defaultSeal(variant))
    self.fileName = fileName
    self.shareText = shareText
    self.scale = Self.clampScale(scale)
  }

  nonisolated static func defaultSeal(_ v: Variant) -> TStampDefinition {
    switch v {
    case .certificate: .shu
    case .diploma: .iwai
    case .streak: .kaikin
    }
  }

  /// 글자 수로 줄을 나눈다 — 전각(한글 · 가나 · 한자) 1, 반각 0.5. 띄어쓰기에서 먼저 끊고, 한 낱말이 넘치면 글자에서 끊는다(웹 wrapLines 와 같다)
  // 웹은 코드 포인트(for…of)로, 여기는 Character(자소 묶음)로 끊는다 — 이모지 · 결합 문자를 반으로 가르지 않으려는 차이라 그 글자에서만 줄 나눔이 다를 수 있다
  nonisolated static func wrapLines(_ text: String, maxUnits: Double) -> [String] {
    let units = { (c: Character) in (c.unicodeScalars.first?.value ?? 0) > 0xff ? 1.0 : 0.5 }
    let width = { (s: String) in s.reduce(0) { $0 + units($1) } }
    var lines: [String] = []
    var line = ""
    func push() {
      if !line.isEmpty { lines.append(line) }
      line = ""
    }
    for word in text.split(whereSeparator: \.isWhitespace).map(String.init) {
      let next = line.isEmpty ? word : "\(line) \(word)"
      if width(next) <= maxUnits {
        line = next
        continue
      }
      push()
      if width(word) <= maxUnits {
        line = word
        continue
      }
      for c in word {
        if width(line + String(c)) > maxUnits { push() }
        line.append(c)
      }
    }
    push()
    return lines
  }

  /// 파일 이름 — 띄어쓰기와 파일 이름에 쓸 수 없는 글자, 제어 · 방향 바꿈 글자(예: 오른쪽에서 왼쪽 표시로 확장자를 속이는 글자)는 - 로(웹 shareFileName)
  nonisolated static func fileName(_ name: String) -> String {
    let base = name.replacing(#/[\s\\/:*?"<>|\p{Cc}\p{Cf}]+/#, with: "-").trimmingCharacters(in: CharacterSet(charactersIn: "-"))
    return (base.isEmpty ? "card" : base) + ".png"
  }

  /// 이미지 배율 — 1~8 로 자른다(아주 큰 배율은 그림판을 만들다 메모리를 다 쓴다)
  nonisolated static func clampScale(_ s: CGFloat) -> CGFloat {
    guard s.isFinite else { return TShareCardLayout.defaultScale }
    return Swift.min(Swift.max(s, 1), TShareCardLayout.maxScale)
  }

  private var heading: String {
    let ui = ts.messages.ui
    return title ?? (variant == .certificate ? ui.shareCertificate : variant == .diploma ? ui.shareDiploma : TenseigoMessages.fill(ui.shareStreak, ["n": days ?? 0]))
  }

  public var body: some View {
    let ui = ts.messages.ui
    let lines = bodyText.map { Array(Self.wrapLines($0, maxUnits: TShareCardLayout.lineUnits).prefix(5)) } ?? []
    let card = ShareCardArt(variant: variant, recipient: recipient, heading: heading, titleJa: titleJa, lines: lines, date: date, issuer: issuer, days: days, seal: seal)
    let name = ([titleJa, heading, recipient] + lines + [date, issuer]).compactMap(\.self).joined(separator: ", ")
    let shadow = ts.elevation[1]
    VStack(spacing: TenseigoSpace.s3) {
      card
        .aspectRatio(TShareCardLayout.size.width / TShareCardLayout.size.height, contentMode: .fit)
        .clipShape(RoundedRectangle(cornerRadius: TenseigoRadius.xl))
        .shadow(color: .black.opacity(shadow.opacity), radius: shadow.blur / 2, y: shadow.y)
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(name)
        .accessibilityAddTraits(.isImage)
      ShareLink(
        item: ShareCardPNG(name: Self.fileName(fileName ?? heading)) { [ts, scale, variant, recipient, heading, titleJa, date, issuer, days, seal] in
          // 누를 때만 그린다 — 화면과 같은 틀을 배율만 키워
          let art = ShareCardArt(variant: variant, recipient: recipient, heading: heading, titleJa: titleJa, lines: lines, date: date, issuer: issuer, days: days, seal: seal)
          let renderer = ImageRenderer(content: art.frame(width: TShareCardLayout.size.width, height: TShareCardLayout.size.height).environment(\.tenseigo, ts))
          renderer.scale = scale
          return renderer.uiImage?.pngData()
        },
        message: shareText.map { Text($0) },
        preview: SharePreview(heading)
      ) {
        HStack(spacing: TenseigoSpace.s2) {
          TIcon(.share2)
          Text(ui.shareShare)
        }
      }
      .buttonStyle(TButtonStyle(.secondary))
    }
  }
}

/// 누를 때 만드는 PNG — 공유 시트가 받을 때 그린다
struct ShareCardPNG: Transferable {
  let name: String
  let render: @MainActor @Sendable () -> Data?

  static var transferRepresentation: some TransferRepresentation {
    DataRepresentation(exportedContentType: .png) { item in
      guard let data = await item.render() else { throw CocoaError(.fileWriteUnknown) }
      return data
    }
    .suggestedFileName { $0.name }
  }
}

/// 카드 그림 — 300 × 400 좌표(웹 SVG 와 같은 자리 · 크기)를 받은 폭에 맞춰 늘인다
private struct ShareCardArt: View {
  let variant: TShareCard.Variant
  let recipient: String
  let heading: String
  let titleJa: String?
  let lines: [String]
  let date: String?
  let issuer: String?
  let days: Int?
  let seal: TStampDefinition?
  @Environment(\.tenseigo) private var ts

  var body: some View {
    let L = TShareCardLayout.self
    Canvas { context, size in
      let k = size.width / L.size.width
      context.scaleBy(x: k, y: k)
      let c = ts.colors
      context.fill(Path(CGRect(origin: .zero, size: L.size)), with: .color(c.bg))
      let outer = Path(roundedRect: CGRect(origin: .zero, size: L.size).insetBy(dx: L.outerInset, dy: L.outerInset), cornerRadius: TenseigoRadius.md)
      context.fill(outer, with: .color(c.surface))
      context.stroke(outer, with: .color(c.accentStrong), lineWidth: L.outerLine)
      let inner = Path(roundedRect: CGRect(origin: .zero, size: L.size).insetBy(dx: L.innerInset, dy: L.innerInset), cornerRadius: TenseigoRadius.sm)
      context.stroke(inner, with: .color(variant == .diploma ? c.accent : c.border), lineWidth: variant == .diploma ? L.diplomaLine : 1)
      let mid = L.size.width / 2
      func text(_ s: String, _ size: CGFloat, bold: Bool = false, jp: Bool = false, color: Color, x: CGFloat = mid, y: CGFloat, leading: Bool = false) {
        let font = TenseigoTextMetrics.font(family: jp ? .jp : .sans, size: size, weight: bold ? Font.Weight.bold.tenseigoValue : Font.Weight.regular.tenseigoValue)
        // 웹 SVG text 의 y 는 글자 바닥선 — 아래 끝을 바닥선 근처에 둔다
        context.draw(Text(s).font(Font(font as CTFont)).foregroundColor(color), at: CGPoint(x: x, y: y), anchor: leading ? .bottomLeading : .bottom)
      }
      if let titleJa { text(titleJa, L.jaSize, bold: true, jp: true, color: c.text, y: L.jaY) }
      text(heading, titleJa == nil ? L.headingSize : L.headingSmall, bold: titleJa == nil, color: titleJa == nil ? c.text : c.textMuted, y: titleJa == nil ? L.headingY : L.headingYWithJa)
      if variant == .streak {
        text(String(days ?? 0), L.daysSize, bold: true, color: c.accentStrong, y: L.daysY)
        text(recipient, L.streakNameSize, bold: true, color: c.text, y: L.streakNameY)
      } else {
        text(recipient, L.nameSize, bold: true, color: c.text, y: L.nameY)
      }
      let top = variant == .streak ? L.bodyTopStreak : L.bodyTop
      for (i, line) in lines.enumerated() { text(line, L.bodySize, color: c.text, y: top + CGFloat(i) * L.bodyStep) }
      if let date { text(date, L.dateSize, color: c.textMuted, x: L.footX, y: issuer == nil ? L.issuerY : L.dateY, leading: true) }
      if let issuer { text(issuer, L.bodySize, bold: true, color: c.text, x: L.footX, y: L.issuerY, leading: true) }
      if seal != nil, let stamp = context.resolveSymbol(id: 0) {
        context.draw(stamp, at: CGPoint(x: L.sealOrigin.x + L.sealSize / 2, y: L.sealOrigin.y + L.sealSize / 2))
      }
    } symbols: {
      if let seal {
        TStamp(stamp: seal, size: TShareCardLayout.sealSize, tone: .correct, animate: false, decorative: true).tag(0)
      }
    }
    .accessibilityHidden(true)
  }
}

/// 카드 틀의 자리 · 글자 크기 — 이미지와 같은 고정 좌표(웹 ShareCard SVG 의 값 그대로, 토큰이 아니라 그림 틀의 좌표)
public enum TShareCardLayout {
  static let width: CGFloat = 300 // tokens-only: 웹 ShareCard 틀 폭 300
  static let height: CGFloat = 400 // tokens-only: 웹 ShareCard 틀 높이 400
  static var size: CGSize { CGSize(width: width, height: height) }
  public static let defaultScale: CGFloat = 4 // tokens-only: 웹 ShareCard 이미지 배율 4
  static let maxScale: CGFloat = 8 // tokens-only: 공유 이미지 배율 상한(300 × 400 → 2400 × 3200)
  static let lineUnits: Double = 14 // tokens-only: 본문 한 줄 글자 수(전각 14)
  static let outerInset: CGFloat = 12 // tokens-only: 바깥 테두리 자리
  static let innerInset: CGFloat = 20 // tokens-only: 안쪽 테두리 자리
  static let outerLine: CGFloat = 2 // tokens-only: 바깥 테두리 굵기
  static let diplomaLine: CGFloat = 1.5 // tokens-only: 졸업장 안쪽 테두리 굵기
  static let jaSize: CGFloat = 30 // tokens-only: 일본어 제목 크기
  static let jaY: CGFloat = 76 // tokens-only: 일본어 제목 바닥선
  static let headingSize: CGFloat = 26 // tokens-only: 제목 크기
  static let headingSmall: CGFloat = 13 // tokens-only: 일본어 제목 아래 제목 크기
  static let headingY: CGFloat = 84 // tokens-only: 제목 바닥선
  static let headingYWithJa: CGFloat = 102 // tokens-only: 일본어 제목 아래 제목 바닥선
  static let daysSize: CGFloat = 88 // tokens-only: 연속 일수 숫자 크기
  static let daysY: CGFloat = 212 // tokens-only: 연속 일수 바닥선
  static let streakNameSize: CGFloat = 17 // tokens-only: 연속 등교 이름 크기
  static let streakNameY: CGFloat = 254 // tokens-only: 연속 등교 이름 바닥선
  static let nameSize: CGFloat = 22 // tokens-only: 받는 사람 크기
  static let nameY: CGFloat = 164 // tokens-only: 받는 사람 바닥선
  static let bodySize: CGFloat = 15 // tokens-only: 본문 · 준 곳 크기
  static let bodyTop: CGFloat = 206 // tokens-only: 본문 첫 줄 바닥선
  static let bodyTopStreak: CGFloat = 284 // tokens-only: 연속 등교 본문 첫 줄
  static let bodyStep: CGFloat = 24 // tokens-only: 본문 줄 간격
  static let dateSize: CGFloat = 13 // tokens-only: 날짜 크기
  static let dateY: CGFloat = 336 // tokens-only: 날짜 바닥선(준 곳이 있을 때)
  static let issuerY: CGFloat = 358 // tokens-only: 준 곳 바닥선
  static let footX: CGFloat = 40 // tokens-only: 날짜 · 준 곳 왼쪽
  static let sealOrigin = CGPoint(x: 204, y: 294) // tokens-only: 도장 자리
  static let sealSize: CGFloat = 64 // tokens-only: 도장 크기(100 × 0.64)
}
