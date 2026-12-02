import Foundation
import Testing
@testable import TenseigoUI

// 기대 글자는 웹 formatMoney · discountPercent · Price 가 같은 입력에서 내는 글자(Node Intl)다
@Suite struct Price {
  let ko = Locale(identifier: "ko_KR")
  let ja = Locale(identifier: "ja_JP")

  @Test func moneyMatchesWebSuffixAndSymbolForms() {
    #expect(TPrice.money(9900, currency: "KRW", locale: ko) == "9,900원")
    #expect(TPrice.money(1_234_567, currency: "KRW", locale: ko) == "1,234,567원")
    #expect(TPrice.money(0, currency: "KRW", locale: ko) == "0원")
    #expect(TPrice.money(12900, currency: "JPY", locale: ja) == "12,900円")
    // 단위는 숫자 언어의 사전에서 — 일본어로 그린 원화는 ウォン
    #expect(TPrice.money(9900, currency: "KRW", locale: ja) == "9,900ウォン")
    // 달러는 소수 둘째 자리까지, .5 는 0 에서 먼 쪽으로(웹 Intl)
    #expect(TPrice.money(9900, currency: "USD", locale: ja) == "9,900.00ドル")
    #expect(TPrice.money(9.995, currency: "USD", locale: ko) == "10.00달러")
    #expect(TPrice.money(2.5, currency: "KRW", locale: ko) == "3원")
    // 사전에 없는 통화 · 언어는 기호 표기
    #expect(TPrice.money(9900, currency: "EUR", locale: ko) == "€9,900.00")
    #expect(TPrice.money(9900, currency: "USD", locale: Locale(identifier: "en_US")) == "$9,900.00")
    #expect(TPrice.money(9900, currency: "KRW", locale: Locale(identifier: "en_US")) == "₩9,900")
  }

  @Test func discountIsFlooredLikeTheWeb() {
    #expect(TPrice.discountPercent(amount: 9900, original: 12900) == 23)
    // 0.1 이 0.0999… 로 떨어져 9% 가 되지 않게
    #expect(TPrice.discountPercent(amount: 90, original: 100) == 10)
    #expect(TPrice.discountPercent(amount: 9, original: 10) == 10)
    #expect(TPrice.discountPercent(amount: 99, original: 100) == 1)
    #expect(TPrice.discountPercent(amount: 0, original: 100) == 100)
    // 할인이 아니면 0
    #expect(TPrice.discountPercent(amount: 100, original: 100) == 0)
    #expect(TPrice.discountPercent(amount: 100, original: nil) == 0)
    #expect(TPrice.discountPercent(amount: 100, original: 0) == 0)
  }

  @Test(arguments: [TenseigoLanguage.ko, .ja])
  func discountedPriceReadsDiscountSaleAndOriginal(_ language: TenseigoLanguage) {
    let t = TenseigoMessages.builtin(language).ui
    let r = TPrice.texts(amount: 9900, original: 12900, currency: "KRW", locale: language.numberLocale, showDiscount: true, from: false, unit: nil, text: t)
    switch language {
    case .ko:
      #expect(r == .init(discount: "23%", sale: "9,900원", original: "12,900원", unit: nil, spoken: "23% 할인, 판매가 9,900원, 정가 12,900원"))
    case .ja:
      #expect(r == .init(discount: "23%", sale: "9,900ウォン", original: "12,900ウォン", unit: nil, spoken: "23%オフ, 販売価格 9,900ウォン, 定価 12,900ウォン"))
    }
  }

  @Test func fromAndUnitLines() {
    let ko = TenseigoMessages.builtin(.ko).ui
    let ja = TenseigoMessages.builtin(.ja).ui
    let from = TPrice.texts(amount: 9900, original: nil, currency: "KRW", locale: self.ko, showDiscount: true, from: true, unit: nil, text: ko)
    #expect(from == .init(discount: nil, sale: "9,900원부터", original: nil, unit: nil, spoken: "9,900원부터"))
    let unit = TPrice.texts(amount: 12900, original: nil, currency: "KRW", locale: self.ko, showDiscount: true, from: false, unit: .init(amount: 1290, per: "100g"), text: ko)
    #expect(unit.unit == "100g당 1,290원" && unit.spoken == "12,900원, 100g당 1,290원")
    let unitJa = TPrice.texts(amount: 12900, original: nil, currency: "KRW", locale: self.ja, showDiscount: true, from: false, unit: .init(amount: 1290, per: "100g"), text: ja)
    #expect(unitJa.unit == "100gあたり1,290ウォン")
  }

  @Test func originalOnlyShowsWhenHigherAndDiscountCanBeHidden() {
    let t = TenseigoMessages.builtin(.ko).ui
    // 정가가 판매가보다 크지 않으면 줄 그은 정가 · 할인율 없음
    let same = TPrice.texts(amount: 9900, original: 9900, currency: "KRW", locale: ko, showDiscount: true, from: false, unit: nil, text: t)
    #expect(same.original == nil && same.discount == nil && same.spoken == "9,900원")
    // showDiscount = false 면 할인율만 숨기고 정가는 남긴다
    let hidden = TPrice.texts(amount: 9900, original: 12900, currency: "KRW", locale: ko, showDiscount: false, from: false, unit: nil, text: t)
    #expect(hidden.discount == nil && hidden.original == "12,900원" && hidden.spoken == "판매가 9,900원, 정가 12,900원")
  }

  @Test func numberLocaleFollowsTheScreenLanguage() {
    #expect(TenseigoLanguage.ko.numberLocale.identifier == "ko_KR")
    #expect(TenseigoLanguage.ja.numberLocale.identifier == "ja_JP")
  }
}

@Suite struct PriceExtremes {
  /// 무한대 · 아주 큰 정가에서도 할인율 정수 변환이 앱을 죽이지 않는다
  @Test func discountWithNonFiniteValuesDoesNotTrap() {
    #expect(TPrice.discountPercent(amount: 1, original: .infinity) == 0)
    #expect(TPrice.discountPercent(amount: -.infinity, original: 100) == Int(Int.clampLimit))
    #expect(TPrice.discountPercent(amount: 0, original: 1.7e18) == 100)
  }

  /// 자주 쓰는 통화는 표로, 나머지는 통화 표기에서
  @Test func fractionDigitsComeFromTheTableFirst() {
    let ko = Locale(identifier: "ko_KR")
    #expect(TPrice.fractionDigits("KRW", locale: ko) == 0)
    #expect(TPrice.fractionDigits("JPY", locale: ko) == 0)
    #expect(TPrice.fractionDigits("USD", locale: ko) == 2)
    #expect(TPrice.fractionDigits("EUR", locale: ko) == 2)
  }
}
