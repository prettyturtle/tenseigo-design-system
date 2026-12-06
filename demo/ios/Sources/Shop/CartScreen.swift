import SwiftUI
import TenseigoUI

/// 장바구니 — 클래스마다 수량 · 제거, 합계, 아래 「결제하기」
struct CartScreen: View {
  @Environment(DemoStore.self) private var store
  @Environment(\.tenseigo) private var ts
  @Environment(\.dismiss) private var dismiss
  @Environment(DemoNavigator.self) private var nav

  var body: some View {
    TAppScreen {
      TTopBar(title: "장바구니", onBack: { dismiss() })
    } bottom: {
      if !store.cart.isEmpty {
        TBottomCTA(primary: .init("\(DemoFormat.won(store.cartTotal)) 결제하기") { nav.push(.checkout(nil)) })
      }
    } content: {
      if store.cart.isEmpty {
        TEmptyState(icon: .shoppingCart, title: "장바구니가 비어 있어요", description: "마음에 드는 클래스를 담아 보세요.") {
          TButton("클래스 둘러보기", variant: .secondary) { nav.goHome() }
        }
      } else {
        VStack(alignment: .leading, spacing: TenseigoSpace.s4) {
          // 줄 바인딩($store.cart) 대신 id 로 찾는다 — 줄 안에서 자기 줄을 지우면 지운 줄의 바인딩이 한 번 더 그려지며 범위를 벗어난다
          ForEach(store.cart) { line in
            if let c = store.lookup(line.classID) {
              TCard(variant: .outline, title: c.title, description: line.plan.label, trailing: {
                TIconButton("\(c.title) 제거", icon: .x, size: .sm) { store.remove(line.id) }
              }) {
                HStack(alignment: .center) {
                  TNumberStepper(
                    "\(c.title) 수량",
                    value: Binding(get: { store.quantity(of: line.id) }, set: { store.setQuantity(line.id, $0) }),
                    min: DemoCartLine.quantityRange.lowerBound, max: DemoCartLine.quantityRange.upperBound, reserveHelp: false, hideLabel: true
                  )
                  Spacer(minLength: TenseigoSpace.s3)
                  Text(DemoFormat.won(store.price(of: line))).monospacedDigit().tenseigoText(ts.type.label, weight: .semibold).foregroundStyle(ts.colors.text)
                }
              }
            }
          }
          HStack {
            Text("합계").tenseigoText(ts.type.headline).foregroundStyle(ts.colors.text)
            Spacer()
            TPrice(amount: store.cartTotal, size: .lg)
          }
          .accessibilityElement(children: .combine)
        }
      }
    }
  }
}
