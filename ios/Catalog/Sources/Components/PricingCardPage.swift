import SwiftUI
import TenseigoUI

/// PricingCard — 월간 · 연간 바꾸기(가격과 한 줄만 겹쳐 바뀜), 추천 카드, 무료
struct PricingCardPage: View {
  @Environment(\.tenseigo) private var ts
  @State private var billing: TPricingCardBilling = .monthly

  // 문서 예제와 같은 요금표 — 요금표 자료는 서비스가 넘긴다
  private let plans = [
    TPricingCard.Plan(id: "free", name: "무료", monthly: 0, yearly: 0, description: "중학교 1학년 1학기까지, 하루 장면 수 제한", features: ["인생 초반 (아기 → 중1 1학기)", "후리가나 · 한국어 발음", "계절 이벤트 미리보기"]),
    TPricingCard.Plan(id: "plus", name: "Plus", monthly: 12900, yearly: 99000, description: "모든 인생 단계와 장면, 광고 없이", features: ["전체 인생 단계 · 장면 무제한", "오프라인 학습", "상세 성적표 (통지표)", "기본 말하기 채점"], recommended: true),
    TPricingCard.Plan(id: "plusAi", name: "Plus AI", monthly: 24900, yearly: 199000, description: "캐릭터와 정해진 대본 밖의 대화까지", features: ["Plus 의 모든 기능", "음절별 발음 평가", "주인공을 내 목소리로"]),
  ]

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "요금제", note: "월간 · 연간을 바꾸면 가격과 아래 한 줄만 같은 칸에서 겹쳐 바뀌어 카드와 이웃이 움직이지 않습니다. 연간은 월 환산(반올림)과 절약 비율(내림)을 보입니다.") {
        TSegmentedControl("결제 주기", options: [
          TSegmentOption(value: TPricingCardBilling.monthly, label: "월간"),
          TSegmentOption(value: TPricingCardBilling.yearly, label: "연간 · 최대 36% 할인"),
        ], value: $billing)
        ForEach(plans) { plan in
          TPricingCard(plan: plan, billing: billing) {
            TButton("시작하기", variant: plan.recommended ? .primary : .secondary, size: .lg, block: true) {}
          }
          .padding(.top, plan.recommended ? TenseigoSpace.s3 : 0)
        }
      }
    }
  }
}
