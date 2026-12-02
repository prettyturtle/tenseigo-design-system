import SwiftUI
import Testing
@testable import TenseigoUI

@Suite struct PricingCardTests {
  let plus = TPricingCard.Plan(id: "plus", name: "Plus", monthly: 12900, yearly: 99000, description: "", features: [], recommended: true)
  let ai = TPricingCard.Plan(id: "plusAi", name: "Plus AI", monthly: 24900, yearly: 199000, description: "", features: [])
  let free = TPricingCard.Plan(id: "free", name: "무료", monthly: 0, yearly: 0, description: "", features: [])

  @Test func perMonthRoundsLikeTheWeb() {
    #expect(TPricingCard.perMonth(plus, .monthly) == 12900)
    // 99000 ÷ 12 = 8250, 199000 ÷ 12 = 16583.3 → 16583
    #expect(TPricingCard.perMonth(plus, .yearly) == 8250)
    #expect(TPricingCard.perMonth(ai, .yearly) == 16583)
  }

  @Test func savingsAreFloored() {
    #expect(TPricingCard.yearlySavings(plus) == 36)
    #expect(TPricingCard.yearlySavings(ai) == 33)
    #expect(TPricingCard.yearlySavings(free) == 0)
  }

  @Test func billedYearlyBoldsTheAmountWithItsUnit() {
    let ko = TenseigoMessages.builtin(.ko).ui
    // 웹처럼 「99,000원」 전체를 굵게 — 단위까지 강조 조각에
    let p = TPricingCard.billedYearlyParts(ko.pricingBilledYearly, amount: TPricingCard.won(plus.yearly), unit: ko.pricingWon, n: 36)
    #expect(p?.before == "연 " && p?.amount == "99,000원" && p?.after == "을 한 번에 · 36% 절약")
    let ja = TenseigoMessages.builtin(.ja).ui
    #expect(TPricingCard.billedYearlyParts(ja.pricingBilledYearly, amount: "99,000", unit: ja.pricingWon, n: 36)?.amount == "99,000ウォン")
    // {amount} 가 없거나 두 번이면 쪼개지 않는다(한 줄 글로 대신)
    #expect(TPricingCard.billedYearlyParts("{n}% 절약", amount: "1", unit: "원", n: 3) == nil)
    #expect(TPricingCard.billedYearlyParts("{amount} {amount}", amount: "1", unit: "원", n: 3) == nil)
  }

  @Test func wonUsesKoreanGrouping() {
    #expect(TPricingCard.won(12900) == "12,900")
    #expect(TPricingCard.won(0) == "0")
  }
}

@Suite struct PricingCardOverflow {
  /// 아주 큰 월 가격에서도 정수 곱셈이 넘치지 않고, 결과는 0~100
  @Test func savingsNeverTrapAndStayInRange() {
    let huge = TPricingCard.Plan(id: "h", name: "큰", monthly: Int.max, yearly: 1, description: "", features: [])
    #expect(TPricingCard.yearlySavings(huge) == 99 || TPricingCard.yearlySavings(huge) == 100)
    let pricier = TPricingCard.Plan(id: "p", name: "비싼 연간", monthly: 1000, yearly: 20000, description: "", features: [])
    #expect(TPricingCard.yearlySavings(pricier) == 0)
  }
}
