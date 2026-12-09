import SwiftUI
import TenseigoUI

/// 클래스 그림 — 네트워크 그림 대신 도장을 옅은 계절 바탕에 찍는다(그림이 없으므로 그림 부품 대신 바탕 + 도장).
/// 카드의 그림 칸은 카드가 모서리를 자르므로 `rounded: false` — 스스로 자르면 아래 모서리만 파여 카드 바탕이 비친다
struct ClassArt: View {
  let stamp: TStampDefinition
  var ratio: Double = ClassArt.cardRatio
  var rounded = true
  @Environment(\.tenseigo) private var ts

  /// 카드 그림 칸의 비율 — 카드와 그 뼈대가 같은 자리를 잡게
  static let cardRatio = 16.0 / 9.0

  var body: some View {
    ts.colors.wash
      .aspectRatio(ratio, contentMode: .fit)
      .overlay { TStamp(stamp: stamp, animate: false, decorative: true) }
      .clipShape(RoundedRectangle(cornerRadius: rounded ? TenseigoRadius.md : 0))
      .accessibilityHidden(true)
  }
}

/// 별점 · 리뷰 수 — 숫자 별점은 TRating 이 이미 「5점 만점에 N점」으로 읽으므로 보이기만 한다
struct ClassRatingLine: View {
  let item: DemoClass
  @Environment(\.tenseigo) private var ts

  var body: some View {
    HStack(alignment: .firstTextBaseline, spacing: TenseigoSpace.s1) {
      TRating("평균 평가", value: item.rating, size: .sm)
      Text(DemoFormat.oneDecimal(item.rating)).tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted).accessibilityHidden(true)
      Text("리뷰 \(DemoFormat.count(item.reviews))개").tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted)
    }
  }
}

/// 클래스 한 장 — 그림 · 제목 · 선생님 · 한 줄 소개 · 꼬리표 · 별점 · 가격. 누르면 상세로
struct ClassCard: View {
  let item: DemoClass
  @Environment(\.tenseigo) private var ts
  @Environment(DemoNavigator.self) private var nav

  var body: some View {
    TCard(variant: .outline, media: { ClassArt(stamp: item.art[0], rounded: false) }, title: item.title, description: "\(item.level) · \(item.teacher) 선생님", footer: {
      // 큰 글자에서 한 줄에 다 들어가지 않으면 별점과 가격을 두 줄로
      ViewThatFits(in: .horizontal) {
        HStack(alignment: .firstTextBaseline, spacing: TenseigoSpace.s2) {
          ClassRatingLine(item: item)
          Spacer(minLength: 0)
          TPrice(amount: item.price, original: item.original, size: .sm)
        }
        VStack(alignment: .leading, spacing: TenseigoSpace.s1) {
          ClassRatingLine(item: item)
          TPrice(amount: item.price, original: item.original, size: .sm)
        }
      }
    }, action: { nav.push(.detail(item.id)) }) {
      VStack(alignment: .leading, spacing: TenseigoSpace.s2) {
        Text(item.summary).tenseigoText(ts.type.label).foregroundStyle(ts.colors.textMuted)
        TTagGroup(tags: item.tags, lines: 2, size: .sm)
      }
    }
  }
}

/// 불러오는 동안의 카드 뼈대 — 실제 카드(TCard · 16:9 그림 칸)와 같은 틀이라 자료가 들어와도 들썩이지 않는다
struct ClassCardSkeleton: View {
  @Environment(\.tenseigo) private var ts

  var body: some View {
    TCard(variant: .outline, media: { TSkeleton(shape: .rect, fill: true).aspectRatio(ClassArt.cardRatio, contentMode: .fit) }) {
      VStack(alignment: .leading, spacing: TenseigoSpace.s2) {
        TSkeleton(lines: 1, type: .headline)
        TSkeleton(lines: 2, type: .label)
      }
    }
    .accessibilityElement(children: .ignore)
    .accessibilityLabel(ts.messages.ui.loading)
  }
}
