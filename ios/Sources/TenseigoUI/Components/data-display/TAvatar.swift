import SwiftUI

/// 인물 얼굴. 그림 칸(캐릭터 그림 · 3D 얼굴)을 받고, 없거나 못 불러오면 이름의 머리글자를 보인다 — 한자 · 가나 · 한글은 첫 글자 하나, 로마자는 두 글자.
/// 누르게 하려면 TIconButton · TCard 로 감싼다(TAvatar 자체는 누르지 않는다).
/// 사용자가 넣은 바깥 주소를 `src` 에 그대로 쓰면 그 서버가 보는 사람의 접속을 알게 된다 — 우리 저장소로 옮겨 받은 주소를 넘긴다.
public struct TAvatar<Face: View>: View {
  private let name: String
  private let src: String?
  private let face: Face?
  private let initials: String?
  private let size: TAvatarSize
  private let tone: TAvatarTone
  private let decorative: Bool
  @Environment(\.tenseigo) private var ts
  @Environment(\.legibilityWeight) private var legibility

  /// 그림 주소(`src`)나 머리글자로 그리는 얼굴. `decorative` 는 옆에 이름이 글자로 있을 때 — 읽기에서 뺀다
  public init(name: String, size: TAvatarSize = .md, src: String? = nil, initials: String? = nil, tone: TAvatarTone = .accent, decorative: Bool = false) where Face == EmptyView {
    self.name = name
    self.src = src
    face = nil
    self.initials = initials
    self.size = size
    self.tone = tone
    self.decorative = decorative
  }

  /// 직접 그리는 그림 칸(3D 캐릭터 얼굴) — 같은 크기의 원 안을 채운다
  public init(name: String, size: TAvatarSize = .md, tone: TAvatarTone = .accent, decorative: Bool = false, @ViewBuilder image: () -> Face) {
    self.name = name
    src = nil
    face = image()
    initials = nil
    self.size = size
    self.tone = tone
    self.decorative = decorative
  }

  public var body: some View {
    let side = size.points
    ZStack {
      if let face {
        face
      } else if let url = src.flatMap(TAvatarRules.url) {
        AsyncImage(url: url) { phase in
          if case .success(let image) = phase {
            image.resizable().scaledToFill()
          } else {
            // 받는 중 · 실패 모두 머리글자 — 실패해도 깨진 그림을 보이지 않는다
            initialsView
          }
        }
      } else {
        initialsView
      }
    }
    .frame(width: side, height: side)
    .background(TAvatarRules.background(tone: tone, colors: ts.colors), in: Circle())
    .clipShape(Circle())
    .overlay {
      if tone == .accent {
        Circle().strokeBorder(ts.colors.accentStrong.opacity(TAvatarRules.accentRingOpacity), lineWidth: 1)
      }
    }
    .foregroundStyle(ink)
    .modifier(AvatarAccessibility(name: name, decorative: decorative))
  }

  private var ink: Color { tone == .accent ? ts.colors.accentStrong : ts.colors.text }

  private var initialsView: some View {
    let text = initials ?? TAvatarRules.initials(of: name)
    let look = TAvatarRules.initialsLook(size)
    let style = ts.type[keyPath: look.style]
    // 머리글자는 원 크기에 맞춘 고정 비율 — 큰 글자 설정을 따르지 않는다(원 안에서 넘치지 않게)
    let m = TenseigoTextMetrics(style, family: TAvatarRules.isCJK(text) ? .jp : .sans, dynamicTypeSize: .large, weight: look.weight ?? style.weight, legibility: legibility)
    let glyph = Text(text).font(Font(m.font as CTFont)).tracking(m.tracking).foregroundStyle(ink)
    // 머리글자는 얼굴 그림의 일부라 글 요소가 아니라 그림으로 그린다(TNameSeal 과 같다) — 이름은 원 하나가 읽는다
    return Canvas { context, canvas in
      context.draw(glyph, at: CGPoint(x: canvas.width / 2, y: canvas.height / 2))
    }
    .accessibilityHidden(true)
  }
}

/// 얼굴 크기 — sm 28 · md 44 · lg 64 · xl 96 (avatar.size)
public enum TAvatarSize: Sendable, CaseIterable {
  case sm, md, lg, xl

  public var points: CGFloat {
    switch self {
    case .sm: TenseigoComponent.Avatar.sizeSm
    case .md: TenseigoComponent.Avatar.sizeMd
    case .lg: TenseigoComponent.Avatar.sizeLg
    case .xl: TenseigoComponent.Avatar.sizeXl
    }
  }
}

/// 바탕 — accent 는 계절 포인트 옅은 바탕, neutral 은 회색
public enum TAvatarTone: Sendable, CaseIterable {
  case accent, neutral
}

private struct AvatarAccessibility: ViewModifier {
  let name: String
  let decorative: Bool

  func body(content: Content) -> some View {
    if decorative {
      content.accessibilityHidden(true)
    } else {
      content.accessibilityElement(children: .ignore).accessibilityLabel(name).accessibilityAddTraits(.isImage)
    }
  }
}

/// 화면과 테스트가 같이 쓰는 규칙
enum TAvatarRules {
  /// 웹 color-mix(accentStrong 20%) 안쪽 고리
  static let accentRingOpacity: Double = 0.2 // tokens-only: 웹 accent 머리글자 고리 color-mix 20% 와 같은 값(고리 투명도 토큰 없음)

  /// 머리글자 글자 — sm caption 700 · md headline 700 · lg title · xl display. weight 가 nil 이면 스타일 굵기 그대로
  struct InitialsLook: Equatable {
    let style: KeyPath<TenseigoTypeScale, TenseigoTextStyle>
    let weight: Font.Weight?
  }

  static func initialsLook(_ size: TAvatarSize) -> InitialsLook {
    switch size {
    case .sm: InitialsLook(style: \.caption, weight: .bold)
    case .md: InitialsLook(style: \.headline, weight: .bold)
    case .lg: InitialsLook(style: \.title, weight: nil)
    case .xl: InitialsLook(style: \.display, weight: nil)
    }
  }

  static func background(tone: TAvatarTone, colors: TenseigoColors) -> Color {
    tone == .accent ? colors.accentSoft : colors.surface2
  }

  /// TImage 와 같이 https · data 주소만 — 빈 주소 · 그 밖의 주소는 그림이 없는 것으로 보고 머리글자를 바로 그린다.
  /// data 주소는 길이 상한을 둔다(얼굴 그림은 작다 — 아주 긴 글을 풀다 화면이 멈추지 않게)
  static func url(_ src: String) -> URL? {
    if src.utf8.count > maxDataLength, src.prefix(5).lowercased() == "data:" { return nil }
    return TImageRules.url(src)
  }

  static let maxDataLength = 256 * 1024 // tokens-only: 얼굴 그림 data 주소 길이 상한(약 190KB 그림)

  /// 한자 · 가나 · 한글이 들었는지 — 웹 정규식 \p{Script=Han|Hiragana|Katakana|Hangul} 과 같은 문자 체계 속성(유니코드 단위로 맞춘다)
  static func isCJK(_ text: String) -> Bool {
    text.contains(#/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/#.matchingSemantics(.unicodeScalar))
  }

  /// 이름에서 머리글자를 뽑는다(웹 `initialsOf` 와 같다). 한자 · 가나 · 한글은 첫 글자 하나, 로마자는 앞 두 낱말의 첫 글자(대문자)
  static func initials(of name: String) -> String {
    let words = name.split(whereSeparator: \.isWhitespace)
    guard let first = words.first?.unicodeScalars.first else { return "" }
    if isCJK(String(first)) { return String(first) }
    return words.prefix(2).compactMap { $0.unicodeScalars.first.map { String($0).uppercased() } }.joined()
  }
}
