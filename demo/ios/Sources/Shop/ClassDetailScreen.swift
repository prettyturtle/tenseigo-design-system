import SwiftUI
import TenseigoUI

/// 클래스 상세 — 그림 넘기기 · 제목 · 별점 · 가격 · 소개(접기) · 아래 버튼(장바구니 · 바로 구매) · 수강 기간 시트
struct ClassDetailScreen: View {
  let classID: String
  @Environment(DemoStore.self) private var store
  @Environment(\.tenseigo) private var ts
  @Environment(\.toast) private var toast
  @Environment(\.dismiss) private var dismiss
  @State private var picture = 0
  @State private var planOpen = false
  @State private var plan = DemoPlan.month1.rawValue
  /// 시트에서 고른 뒤 할 일 — 장바구니에 담기 · 바로 결제
  @State private var buyNow = false
  /// 시트가 다 닫힌 뒤 결제 화면으로 — 닫히는 중에 화면을 넘기면 넘김이 버려진다
  @State private var pendingCheckout = false
  @Environment(DemoNavigator.self) private var nav

  var body: some View {
    if let item = store.lookup(classID) {
      TAppScreen {
        TTopBar(title: item.title, onBack: { dismiss() }, actions: { CartButton() })
      } bottom: {
        TBottomCTA(primary: .init("바로 구매") { open(now: true) }, secondary: .init("장바구니 담기", variant: .secondary) { open(now: false) })
      } content: {
        VStack(alignment: .leading, spacing: TenseigoSpace.s5) {
          TCarousel("클래스 그림", index: $picture, peek: false) {
            ForEach(Array(item.art.enumerated()), id: \.offset) { _, s in ClassArt(stamp: s, ratio: 4.0 / 3.0) }
          }
          VStack(alignment: .leading, spacing: TenseigoSpace.s2) {
            HStack(spacing: TenseigoSpace.s1) {
              TTag(item.level, tone: .accent, size: .sm)
              ForEach(item.tags, id: \.self) { TTag($0, size: .sm) }
            }
            Text(item.title).tenseigoText(ts.type.title).foregroundStyle(ts.colors.text).accessibilityAddTraits(.isHeader)
            Text("\(item.teacher) 선생님").tenseigoText(ts.type.label).foregroundStyle(ts.colors.textMuted)
            HStack(spacing: TenseigoSpace.s2) {
              TRating("평균 평가", value: item.rating, size: .sm)
              Text("\(DemoFormat.oneDecimal(item.rating)) · 리뷰 \(item.reviews)개").tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted)
            }
          }
          TPrice(amount: item.price, original: item.original, size: .lg)
          TDivider()
          VStack(alignment: .leading, spacing: TenseigoSpace.s2) {
            Text("이런 걸 배워요").tenseigoText(ts.type.headline).foregroundStyle(ts.colors.text).accessibilityAddTraits(.isHeader)
            TTruncate(item.detail, lines: 3)
          }
        }
      }
      .tSheet(isPresented: $planOpen, title: "수강 기간", description: "기간이 길수록 한 달 값이 싸져요.", showClose: true, onClosed: {
        if pendingCheckout {
          pendingCheckout = false
          nav.push(.checkout)
        }
      }, footer: {
        TButton(buyNow ? "결제하러 가기" : "장바구니에 담기", size: .lg, block: true) { confirm(item) }
      }) {
        TRadioGroup("수강 기간", variant: .card, options: DemoPlan.allCases.map { p in
          TRadioOption(value: p.rawValue, label: p.label, description: DemoFormat.won(DemoStore.planPrice(item.price, p)))
        }, value: $plan, hideLabel: true)
      }
    } else {
      TEmptyState(icon: .searchX, title: "클래스를 찾지 못했어요", description: "목록에서 다시 골라 주세요.")
    }
  }

  private func open(now: Bool) {
    buyNow = now
    planOpen = true
  }

  private func confirm(_ item: DemoClass) {
    store.add(item.id, plan: DemoPlan(rawValue: plan) ?? .month1)
    planOpen = false
    if buyNow {
      pendingCheckout = true
    } else {
      toast.show("장바구니에 담았어요", tone: .success, icon: .check)
    }
  }
}
