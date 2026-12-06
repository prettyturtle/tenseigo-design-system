import SwiftUI
import TenseigoUI

/// 클래스 상세 — 그림 넘기기 · 제목 · 별점 · 가격 · 소개(접기) · 아래 버튼(장바구니 · 바로 구매) · 수강 기간 시트.
/// 바로 구매는 고른 한 줄만 결제하고 장바구니는 건드리지 않는다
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
  /// 시트가 다 닫힌 뒤 결제할 줄 — 닫히는 중에 화면을 넘기면 넘김이 버려진다
  @State private var pendingCheckout: [DemoCartLine]?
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
            TTagGroup(tags: [TTagItem(item.level, tone: .accent)] + item.tags.map { TTagItem($0) }, lines: 2, size: .sm)
            Text(item.title).tenseigoText(ts.type.title).foregroundStyle(ts.colors.text).accessibilityAddTraits(.isHeader)
            Text("\(item.teacher) 선생님").tenseigoText(ts.type.label).foregroundStyle(ts.colors.textMuted)
            ClassRatingLine(item: item)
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
        if let lines = pendingCheckout {
          pendingCheckout = nil
          nav.push(.checkout(lines))
        }
      }, footer: {
        TButton(buyNow ? "결제하러 가기" : "장바구니에 담기", size: .lg, block: true) { confirm(item) }
      }) {
        TRadioGroup("수강 기간", variant: .card, options: DemoPlan.allCases.map { p in
          TRadioOption(value: p.rawValue, label: p.label, description: DemoFormat.won(DemoStore.planPrice(item.price, p)))
        }, value: $plan, hideLabel: true)
      }
    } else {
      TAppScreen {
        TTopBar(title: "클래스", onBack: { dismiss() })
      } content: {
        TResult(variant: .notFound, title: "클래스를 찾지 못했어요", description: "목록에서 다시 선택해 주세요.", primary: .init("목록으로") { dismiss() })
          .padding(.top, TenseigoSpace.s16)
      }
    }
  }

  private func open(now: Bool) {
    buyNow = now
    planOpen = true
  }

  private func confirm(_ item: DemoClass) {
    let chosen = DemoPlan(rawValue: plan) ?? .month1
    planOpen = false
    if buyNow {
      pendingCheckout = [DemoCartLine(classID: item.id, plan: chosen)]
      return
    }
    let viewCart = TToastAction(label: "장바구니 보기") { nav.push(.cart) }
    if store.add(item.id, plan: chosen) {
      toast.show("장바구니에 담았어요", tone: .success, icon: .check, action: viewCart)
    } else {
      toast.show("이미 담은 클래스예요", action: viewCart)
    }
  }
}
