import CoreText
import SwiftUI

/// 이름 인감 — 사용자가 준 이름(공백을 빼고 4자까지)을 붉은 테두리 안에 새긴다. 1자 가운데 · 2·3자 세로 한 줄 · 4자 오른쪽 줄부터 2×2.
/// 테두리는 공용 path 로 그어지고, 이름은 미리 path 로 만들 수 없어 font.jp 굵은 글자로 얹는다 — 테두리가 70% 그어졌을 때 잉크가 배듯 slow 동안 진해진다.
/// 찍힘 확대 · 기울기는 테두리와 함께. 동작 줄이기면 테두리와 같은 때 투명도로만. 읽기는 「<이름> 도장」 한 번.
public struct TNameSeal: View {
  /// 테두리 모양
  public enum Shape: Sendable, CaseIterable {
    case round, square

    var frame: TStampDefinition { self == .round ? .nameSealRound : .nameSealSquare }
  }

  private let name: String
  private let shape: Shape
  private let size: CGFloat
  private let tone: TStampTone
  private let animate: Bool
  private let delay: Double
  private let tilt: Double?
  private let decorative: Bool
  private let onComplete: (() -> Void)?
  @State private var stamped = false
  @Environment(\.tenseigo) private var ts

  public init(name: String, shape: Shape = .round, size: CGFloat = TStamp.defaultSize, tone: TStampTone = .correct, animate: Bool = true, delay: Double = 0, tilt: Double? = nil, decorative: Bool = false, onComplete: (() -> Void)? = nil) {
    self.name = name
    self.shape = shape
    self.size = size
    self.tone = tone
    self.animate = animate
    self.delay = delay
    self.tilt = tilt
    self.decorative = decorative
    self.onComplete = onComplete
  }

  public var body: some View {
    let frame = shape.frame
    let chars = TNameSealRules.layout(name)
    let rotate = tilt ?? frame.tilt
    let still = !animate
    let reduce = ts.reduceMotion
    let start = delay / 1000
    let inkAt = start + frame.duration * TNameSealRules.inkAt
    let look = TStampRules.look(stamped: stamped || still, reduceMotion: reduce)
    let k = size / 100
    ZStack(alignment: .topLeading) {
      TStamp(stamp: frame, size: size, tone: tone, animate: animate, delay: delay, tilt: rotate, decorative: true, onComplete: chars.isEmpty ? onComplete : nil)
      // 인감 글자는 그림의 일부라 글 요소가 아니라 그림으로 그린다 — 큰 글자 설정에 커지지 않고(인감 칸이 고정), 이름은 인감 하나가 읽는다
      let ink = TStampRules.color(tone, colors: ts.colors)
      Canvas { context, _ in
        for c in chars {
          let glyph = Text(c.character).font(Font(TenseigoTextMetrics.font(family: .jp, size: c.size * k, weight: Font.Weight.bold.tenseigoValue) as CTFont)).foregroundStyle(ink)
          context.draw(glyph, at: CGPoint(x: c.x * k, y: c.y * k))
        }
      }
      .frame(width: size, height: size)
      .scaleEffect(look.scale)
      .animation(still || reduce ? nil : ts.springs.bouncy.delay(start), value: stamped)
      .opacity(look.opacity)
      .animation(still ? nil : TenseigoEase.standard(reduce ? TenseigoDuration.base : TenseigoDuration.slow).delay(reduce ? start : inkAt), value: stamped)
      .rotationEffect(.degrees(rotate))
      .accessibilityHidden(true)
    }
    .frame(width: size, height: size)
    .modifier(SealReading(label: chars.isEmpty ? ts.messages.learn.sealDefault : TenseigoMessages.fill(ts.messages.learn.sealOf, ["name": chars.map(\.character).joined()]), decorative: decorative))
    .task {
      guard !chars.isEmpty else { return }
      if still {
        onComplete?()
        return
      }
      stamped = true
      try? await Task.sleep(for: .seconds(reduce ? start + TenseigoDuration.base : inkAt + TenseigoDuration.slow))
      if !Task.isCancelled { onComplete?() }
    }
  }
}

private struct SealReading: ViewModifier {
  let label: String
  let decorative: Bool

  func body(content: Content) -> some View {
    if decorative {
      content.accessibilityHidden(true)
    } else {
      content.accessibilityElement(children: .ignore).accessibilityLabel(label).accessibilityAddTraits(.isImage)
    }
  }
}

/// 화면과 테스트가 같이 쓰는 규칙 — 웹 nameSealLayout 과 같다
enum TNameSealRules {
  /// 테두리가 이만큼 그어졌을 때 이름이 배기 시작한다
  static let inkAt: Double = 0.7 // tokens-only: 웹 NameSeal 의 이름 새김 시작(테두리 시간 비율, 토큰 없음)

  struct Char: Equatable {
    let character: String
    let x: CGFloat
    let y: CGFloat
    /// 글자 크기(100 기준)
    let size: CGFloat
  }

  /// 이름 글자를 인감 안에 놓는다 — 1자 가운데, 2·3자 세로 한 줄, 4자 오른쪽 줄부터 2×2. 공백은 빼고 4자까지(유니코드 단위 — 웹과 같다)
  static func layout(_ name: String) -> [Char] {
    let chars = name.unicodeScalars.filter { !$0.properties.isWhitespace }.prefix(4).map { String($0) }
    let n = chars.count
    switch n {
    case 0: return []
    case 1: return [Char(character: chars[0], x: 50, y: 50, size: 52)]
    case 4: return chars.enumerated().map { i, ch in Char(character: ch, x: i < 2 ? 65 : 35, y: i % 2 == 0 ? 35 : 65, size: 29) }
    default:
      let size: CGFloat = n == 2 ? 34 : 24
      return chars.enumerated().map { i, ch in Char(character: ch, x: 50, y: 50 + (CGFloat(i) - CGFloat(n - 1) / 2) * size, size: size) }
    }
  }
}
