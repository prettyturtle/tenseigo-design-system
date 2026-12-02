import SwiftUI

extension View {
  /// 모서리 배지 — 아바타 · 아이콘 · 아이콘 버튼의 모서리에 점이나 숫자 배지(TBadge)를 얹는다. 둥근 것은 원 가장자리에, 네모는 모서리에.
  /// `count` 를 주면 숫자, 없으면 점. 0 은 `showZero` 일 때만 보인다. `dotSize` · `countSide` 는 점 지름 · 숫자 배지 최소 지름을 그 자리의 부품 토큰으로(탭 막대 점 10 · 숫자 18 등).
  /// 배지는 겹쳐 그려 감싼 것은 움직이지 않고, 누름도 받지 않는다.
  /// 누를 수 있는 것을 감싸면 그 버튼 이름에도 수를 넣는다 — 배지는 버튼 밖이라 버튼 이름에 섞이지 않는다.
  public func tIndicator(
    count: Int? = nil,
    max: Int = 99,
    showZero: Bool = false,
    hidden: Bool = false,
    tone: TBadge.Tone = .accent,
    placement: TIndicator.Placement = .topEnd,
    shape: TIndicator.AnchorShape = .round,
    dotSize: CGFloat? = nil,
    countSide: CGFloat? = nil,
    label: String
  ) -> some View {
    modifier(TIndicator(count: count, max: max, showZero: showZero, hidden: hidden, tone: tone, placement: placement, shape: shape, dotSize: dotSize, countSide: countSide, label: label))
  }
}

/// `.tIndicator(...)` 의 몸체 — 배지 자리 · 보일지를 정한다
public struct TIndicator: ViewModifier {
  /// topEnd 알림 수 · 새 소식, bottomEnd 접속 상태
  public enum Placement: Sendable, CaseIterable {
    case topEnd, bottomEnd
  }

  /// 감싼 것의 모양 — 둥글면 원 가장자리에, 네모면 모서리에 얹는다
  public enum AnchorShape: Sendable, CaseIterable {
    case round, square
  }

  let count: Int?
  let max: Int
  let showZero: Bool
  let hidden: Bool
  let tone: TBadge.Tone
  let placement: Placement
  let shape: AnchorShape
  var dotSize: CGFloat?
  var countSide: CGFloat?
  let label: String
  @Environment(\.tenseigo) private var ts

  /// 배지를 그릴지 — 숨김이 아니고, 점이거나 0 보다 크거나(0 도 보이게 했으면 0 까지)
  nonisolated static func isVisible(count: Int?, showZero: Bool, hidden: Bool) -> Bool {
    guard !hidden else { return false }
    guard let count else { return true }
    return count > 0 || showZero
  }

  /// 배지 가운데가 상자 모서리에서 안쪽으로 들어오는 비율 — 원의 45° 가장자리는 지름의 (1 − 1/√2) / 2 ≈ 14.64% 안쪽
  nonisolated static func insetRatio(_ shape: AnchorShape) -> CGFloat {
    shape == .round ? (1 - 1 / 2.squareRoot()) / 2 : 0
  }

  /// 배지 둘레 바탕색 고리 — 감싼 것과 떨어져 보이게(웹 ring-2)
  static let ringWidth: CGFloat = 2 // tokens-only: 웹 Indicator 의 ring-2 와 같은 고정 값(고리 토큰 없음)

  public func body(content: Content) -> some View {
    let k = Self.insetRatio(shape)
    let bottom = placement == .bottomEnd
    content
      // 감싼 것의 배지 자리 — 원이면 가장자리, 네모면 모서리. 우리 정렬 이름이라 부모 묶음의 정렬에는 끼어들지 않는다
      .alignmentGuide(BadgeSpot.horizontal) { d in d.width * (1 - k) }
      .alignmentGuide(BadgeSpot.vertical) { d in bottom ? d.height * (1 - k) : d.height * k }
      .overlay(alignment: Alignment(horizontal: BadgeSpot.horizontal, vertical: BadgeSpot.vertical)) {
        if Self.isVisible(count: count, showZero: showZero, hidden: hidden) {
          badge
            .background { Capsule().fill(ts.colors.surface).padding(-Self.ringWidth) }
            .allowsHitTesting(false)
        }
      }
  }

  @ViewBuilder private var badge: some View {
    if let count {
      var b = TBadge(count: count, max: max, tone: tone, label: label)
      let _ = b.side = countSide
      b
    } else {
      var b = TBadge.dot(tone: tone, label: label)
      let _ = b.side = dotSize
      b
    }
  }
}

/// 배지 가운데를 감싼 것의 배지 자리에 맞추는 정렬 — 배지 쪽 기본값이 가운데라 따로 정하지 않아도 된다
private enum BadgeSpot {
  static let horizontal = HorizontalAlignment(Horizontal.self)
  static let vertical = VerticalAlignment(Vertical.self)

  enum Horizontal: AlignmentID {
    static func defaultValue(in d: ViewDimensions) -> CGFloat { d[HorizontalAlignment.center] }
  }

  enum Vertical: AlignmentID {
    static func defaultValue(in d: ViewDimensions) -> CGFloat { d[VerticalAlignment.center] }
  }
}
