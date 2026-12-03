import SwiftUI
import TenseigoUI

/// 결제 — 주문 요약 · 결제 수단 · 약관 동의 → 확인 창 → 처리 중 → 결과 화면
struct CheckoutScreen: View {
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
    let total = store.cartTotal
    let ready = Self.allRequired(terms.filter(\.required).map(\.id), agreed: agreed)
    TAppScreen {
      TTopBar(title: "결제", onBack: { dismiss() })
    } bottom: {
      TBottomCTA(helper: tried && !ready ? "필수 약관에 동의해 주세요." : nil, primary: .init("\(DemoFormat.won(total)) 결제하기", loading: paying, disabled: store.cart.isEmpty) {
        tried = true
        if ready { confirming = true }
      })
    } content: {
      VStack(alignment: .leading, spacing: TenseigoSpace.s6) {
        TList(header: "주문 내용") {
          ForEach(store.cart) { line in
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
      if reason == "pay" { Task { await pay(total) } }
    })
  }

  /// 결제하는 척 — 처리 중을 잠깐 보이고 결과 화면으로
  private func pay(_ total: Double) async {
    paying = true
    try? await Task.sleep(for: .seconds(TenseigoDuration.deliberate * 2))
    paying = false
    store.cart = []
    nav.push(.done(total))
  }

  /// 필수 항목을 모두 골랐는가
  nonisolated static func allRequired(_ required: [String], agreed: [String]) -> Bool {
    Set(required).isSubset(of: Set(agreed))
  }
}

/// 결제 결과 — 성공 화면 + 홈으로 · 클래스 시작하기
struct PaymentDoneScreen: View {
  let paid: Double
  let home: () -> Void

  var body: some View {
    TAppScreen {
      EmptyView()
    } content: {
      TResult(variant: .success, title: "결제가 끝났어요", description: "\(DemoFormat.won(paid))을 결제했어요. 지금 바로 첫 장면을 시작해 보세요.", primary: .init("첫 장면 시작하기", action: home), secondary: .init("홈으로", action: home), headingLevel: 1)
        .padding(.top, TenseigoSpace.s16)
    }
  }
}
