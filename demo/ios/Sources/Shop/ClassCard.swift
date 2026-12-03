import SwiftUI
import TenseigoUI

/// 클래스 그림 — 네트워크 그림 대신 도장을 옅은 계절 바탕에 찍는다(그림이 없으므로 그림 부품 대신 바탕 + 도장)
struct ClassArt: View {
  let stamp: TStampDefinition
  var ratio: Double = 16.0 / 9.0
  @Environment(\.tenseigo) private var ts

  var body: some View {
    ts.colors.wash
      .aspectRatio(ratio, contentMode: .fit)
      .overlay { TStamp(stamp: stamp, size: TenseigoSpace.s16 + TenseigoSpace.s8, animate: false, decorative: true) }
      .clipShape(RoundedRectangle(cornerRadius: TenseigoRadius.md))
      .accessibilityHidden(true)
  }
}

/// 클래스 한 장 — 그림 · 제목 · 선생님 · 한 줄 소개 · 꼬리표 · 별점 · 가격. 누르면 상세로
struct ClassCard: View {
  let item: DemoClass
  @Environment(\.tenseigo) private var ts
  @Environment(DemoNavigator.self) private var nav

  var body: some View {
      TCard(variant: .outline, media: { ClassArt(stamp: item.art[0]) }, title: item.title, description: "\(item.level) · \(item.teacher) 선생님", footer: {
        HStack(alignment: .firstTextBaseline, spacing: TenseigoSpace.s2) {
          TRating("평균 평가", value: item.rating, size: .sm)
          Text("\(DemoFormat.oneDecimal(item.rating)) (\(item.reviews))").tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted)
          Spacer(minLength: 0)
          TPrice(amount: item.price, original: item.original, size: .sm)
        }
      }, action: { nav.push(.detail(item.id)) }) {
        VStack(alignment: .leading, spacing: TenseigoSpace.s2) {
          Text(item.summary).tenseigoText(ts.type.label).foregroundStyle(ts.colors.textMuted)
          HStack(spacing: TenseigoSpace.s1) {
            ForEach(item.tags, id: \.self) { TTag($0, size: .sm) }
          }
        }
      }
  }
}

/// 불러오는 동안의 카드 뼈대 — 실제 카드와 같은 자리
struct ClassCardSkeleton: View {
  @Environment(\.tenseigo) private var ts

  var body: some View {
    VStack(alignment: .leading, spacing: TenseigoSpace.s3) {
      TSkeleton(shape: .rect, height: TenseigoSpace.s16 * 2)
      TSkeleton(lines: 1, type: .headline, width: TenseigoSpace.s16 * 3)
      TSkeleton(lines: 2)
    }
    .padding(TenseigoSpace.s5)
    .overlay { RoundedRectangle(cornerRadius: TenseigoRadius.lg).strokeBorder(ts.colors.border, lineWidth: 1) }
  }
}
