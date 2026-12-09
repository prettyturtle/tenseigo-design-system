import SwiftUI
import TenseigoUI

/// 결제 — 주문 요약 · 결제 수단 · 약관 동의 → 확인 창 → 처리 중 → 결과 화면.
/// `lines` 가 nil 이면 장바구니 전체를 결제하고 끝나면 장바구니에서 뺀다. 바로 구매는 그 줄만 결제하고 장바구니는 그대로 둔다
struct CheckoutScreen: View {
  let lines: [DemoCartLine]?
  @Environment(DemoStore.self) private var store
  @Environment(\.tenseigo) private var ts
  @Environment(\.dismiss) private var dismiss
  @Environment(DemoNavigator.self) private var nav
  @State private var method = "card"
  @State private var agreed: [String] = []
  @State private var tried = false
  @State private var confirming = false
  @State private var paying = false

  private let terms = [
    TAgreementItem(id: "pay", label: "결제 대행 서비스 이용 약관", required: true, viewable: false),
    TAgreementItem(id: "refund", label: "환불 규정 확인", required: true, description: "수강을 시작한 뒤 7일 안에는 전액 환불돼요.", viewable: false),
  ]

  var body: some View {
    let order = lines ?? store.cart
    let total = store.total(order)
    let ready = DemoValidation.allRequired(terms.filter(\.required).map(\.id), agreed: agreed)
    TAppScreen {
      // 처리 중에는 나가지 못하게 — 나간 뒤에 결제가 끝나 떠난 화면 위로 결과가 열리지 않게
      TTopBar(title: "결제", onBack: paying ? nil : { dismiss() }, swipeBack: !paying)
    } bottom: {
      TBottomCTA(helper: tried && !ready ? "필수 약관에 동의해 주세요." : nil, primary: .init("\(DemoFormat.won(total)) 결제하기", loading: paying, disabled: order.isEmpty) {
        tried = true
        if ready { confirming = true }
      })
    } content: {
      VStack(alignment: .leading, spacing: TenseigoSpace.s6) {
        TList(header: "주문 내용") {
          ForEach(order) { line in
            if let c = store.lookup(line.classID) {
              TListItem(c.title, description: "\(line.plan.label) × \(line.quantity)", trailing: {
                Text(DemoFormat.won(store.price(of: line))).monospacedDigit().tenseigoText(ts.type.label).foregroundStyle(ts.colors.text)
              })
            }
          }
        }
        TRadioGroup("결제 수단", variant: .card, options: [
          TRadioOption(value: "card", label: "신용 · 체크카드"),
          TRadioOption(value: "kakao", label: "카카오페이", description: "카카오페이 앱으로 이어져요"),
          TRadioOption(value: "bank", label: "계좌 이체", description: "입금을 확인하면 수강이 시작돼요"),
        ], value: $method)
        TAgreement(items: terms, value: $agreed, invalid: tried && !ready)
        HStack {
          Text("결제 금액").tenseigoText(ts.type.headline).foregroundStyle(ts.colors.text)
          Spacer()
          TPrice(amount: total, size: .lg)
        }
        .accessibilityElement(children: .combine)
      }
    }
    .tDialog(isPresented: $confirming, title: "\(DemoFormat.won(total))을 결제할까요?", description: "결제하면 바로 수강을 시작할 수 있어요.", actions: [
      TDialogAction(value: "cancel", label: "취소", role: .cancel),
      TDialogAction(value: "pay", label: "결제하기", role: .confirm),
    ], onRequestClose: { reason in
      confirming = false
      if reason == "pay" { Task { await pay(order, total) } }
    })
  }

  /// 결제하는 척 — 처리 중을 잠깐 보이고 결과 화면으로
  private func pay(_ order: [DemoCartLine], _ total: Double) async {
    paying = true
    try? await Task.sleep(for: .seconds(TenseigoDuration.deliberate * 2))
    paying = false
    if lines == nil {
      let paid = Set(order.map(\.id))
      store.cart.removeAll { paid.contains($0.id) }
    }
    nav.push(.done(paid: total, classID: order.first?.classID))
  }
}

/// 결제 결과 — 성공 화면 + 첫 장면 시작하기(산 클래스 상세로) · 홈으로. 위 막대는 닫기만 — 뒤로 가면 이미 끝난 결제 화면이 나온다
struct PaymentDoneScreen: View {
  let paid: Double
  let home: () -> Void
  /// 산 클래스로 — 없으면(산 것을 모를 때) 「홈으로」 하나만
  let start: (() -> Void)?

  var body: some View {
    TAppScreen {
      TTopBar(title: "결제 완료", onClose: home)
    } content: {
      if let start {
        TResult(variant: .success, title: "결제가 끝났어요", description: "\(DemoFormat.won(paid))을 결제했어요. 지금 바로 첫 장면을 시작해 보세요.", primary: .init("첫 장면 시작하기", action: start), secondary: .init("홈으로", action: home))
          .padding(.top, TenseigoSpace.s16)
      } else {
        TResult(variant: .success, title: "결제가 끝났어요", description: "\(DemoFormat.won(paid))을 결제했어요.", primary: .init("홈으로", action: home))
          .padding(.top, TenseigoSpace.s16)
      }
    }
    .navigationBarBackButtonHidden(true)
  }
}
