import SwiftUI

/// 불러오는 동안 내용 자리를 같은 크기로 미리 잡아 두는 회색 모양. 자리를 지켜서 내용이 들어와도 화면이 들썩이지 않는다.
/// 그 자체는 읽지 않는다 — 감싸는 영역이 「불러오는 중」을 알린다. 투명도만 천천히 숨 쉰다(동작 줄이기에서도 같음).
public struct TSkeleton: View {
  /// 글 줄 · 얼굴이나 아이콘 자리 · 카드나 그림 자리
  public enum Shape: Sendable, CaseIterable {
    case text, circle, rect
  }

  /// 글 줄이 흉내 낼 글자 크기 — 줄 높이가 그 글자 토큰을 따라 큰 글자 설정에서 함께 커진다
  public enum TextStyle: Sendable, CaseIterable {
    case body, label, caption, headline, jaLine
  }

  private let shape: Shape
  private let lines: Int
  private let type: TextStyle
  private let width: CGFloat?
  private let height: CGFloat?
  private let fill: Bool
  @Environment(\.tenseigo) private var ts
  @Environment(\.dynamicTypeSize) private var dynamicTypeSize

  /// - `lines` · `type`: 글 줄(text)일 때 — 여러 줄이면 마지막 줄은 60% 폭
  /// - `width` · `height`: circle · rect 크기(pt). circle 은 지름(없으면 40), rect 는 width 를 비우면 부모 폭, height 를 비우면 width 또는 40
  /// - `fill`: rect 가 부모 칸을 가득 채운다(width · height 무시) — 부모가 크기를 정한 그림 자리
  public init(shape: Shape = .text, lines: Int = 1, type: TextStyle = .body, width: CGFloat? = nil, height: CGFloat? = nil, fill: Bool = false) {
    self.shape = shape
    self.lines = lines
    self.type = type
    self.width = width
    self.height = height
    self.fill = fill
  }

  /// 숨쉬기 바닥 — 웹 opacity [1, 0.55, 1]
  nonisolated static let breatheFloor = 0.55 // tokens-only: 웹 Skeleton 의 숨쉬기 투명도(토큰 없음)
  /// 글 줄 막대는 줄 높이 안 가운데 이 비율 높이, 여러 줄의 마지막 줄은 이 비율 폭
  nonisolated static let barRatio: CGFloat = 0.6 // tokens-only: 웹 Skeleton 의 h-3/5 · w-3/5

  /// 줄마다 막대 폭 비율 — 여러 줄이면 마지막 줄만 짧게. 줄 수는 1 이상
  nonisolated static func lineWidths(lines: Int) -> [CGFloat] {
    let n = Swift.max(1, lines)
    return (0..<n).map { n > 1 && $0 == n - 1 ? barRatio : 1 }
  }

  /// circle · rect 의 크기 — nil 칸은 부모 폭을 따른다(rect 너비). 웹과 같은 기본값
  nonisolated static func boxSize(shape: Shape, width: CGFloat?, height: CGFloat?) -> (width: CGFloat?, height: CGFloat) {
    let fallback = TenseigoSpace.s10
    return shape == .circle ? (width ?? fallback, height ?? width ?? fallback) : (width, height ?? width ?? fallback)
  }

  public var body: some View {
    shapeBody
      .phaseAnimator([1, Self.breatheFloor]) { content, opacity in
        content.opacity(opacity)
      } animation: { _ in
        // 1 → 0.55 → 1 을 1.4초에 — 단계마다 deliberate
        TenseigoEase.standard(TenseigoDuration.deliberate)
      }
      .accessibilityHidden(true)
  }

  @ViewBuilder private var shapeBody: some View {
    switch shape {
    case .text:
      let (style, family) = textStyle
      let lineHeight = TenseigoTextMetrics(style, family: family, dynamicTypeSize: dynamicTypeSize).lineHeight
      VStack(alignment: .leading, spacing: 0) {
        ForEach(Array(Self.lineWidths(lines: lines).enumerated()), id: \.offset) { _, ratio in
          // 한 줄 = 글자 줄 높이. 막대는 그 안 가운데
          Color.clear.frame(height: lineHeight).frame(maxWidth: .infinity)
            .overlay(alignment: .leading) {
              GeometryReader { g in
                RoundedRectangle(cornerRadius: TenseigoRadius.sm)
                  .fill(ts.colors.surface2)
                  .frame(width: g.size.width * ratio, height: lineHeight * Self.barRatio)
                  .frame(maxHeight: .infinity)
              }
            }
        }
      }
    case .circle:
      let box = Self.boxSize(shape: .circle, width: width, height: height)
      Circle().fill(ts.colors.surface2).frame(width: box.width, height: box.height)
    case .rect:
      let rect = RoundedRectangle(cornerRadius: TenseigoRadius.md).fill(ts.colors.surface2)
      if fill {
        rect.frame(maxWidth: .infinity, maxHeight: .infinity)
      } else {
        let box = Self.boxSize(shape: .rect, width: width, height: height)
        rect.frame(width: box.width, height: box.height).frame(maxWidth: box.width == nil ? .infinity : nil)
      }
    }
  }

  private var textStyle: (TenseigoTextStyle, TenseigoFontFamily) {
    switch type {
    case .body: (ts.type.body, .sans)
    case .label: (ts.type.label, .sans)
    case .caption: (ts.type.caption, .sans)
    case .headline: (ts.type.headline, .sans)
    // 일본어 대사는 일본어 글꼴의 줄 높이로(웹 .jp)
    case .jaLine: (ts.type.jaLine, .jp)
    }
  }
}
