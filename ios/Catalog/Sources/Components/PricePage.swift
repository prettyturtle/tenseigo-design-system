import SwiftUI
import TenseigoUI

/// Price — 판매가 · 할인 · 부터 · 단위 가격, 크기 셋, 통화 · 언어
struct PricePage: View {
  var body: some View {
    CatalogScroll {
      CatalogSection(title: "판매가만", note: "굵은 판매가 하나입니다. 값은 화면 언어와 통화(기본 원화)로 그립니다.") {
        TPrice(amount: 9900)
      }
      CatalogSection(title: "할인", note: "정가가 판매가보다 크면 할인율 · 판매가 · 줄 그은 정가를 보입니다. 할인율은 내림입니다. 화면 읽기는 「23% 할인, 판매가 9,900원, 정가 12,900원」으로 읽습니다.") {
        TPrice(amount: 9900, original: 12900)
        TPrice(amount: 9900, original: 12900, showDiscount: false)
      }
      CatalogSection(title: "부터 · 단위 가격", note: "옵션마다 값이 다르면 가장 싼 값에 「부터」를 붙입니다. 단위 가격 줄은 아래에 작게 보입니다.") {
        TPrice(amount: 9900, from: true)
        TPrice(amount: 12900, unit: .init(amount: 1290, per: "100g"))
      }
      CatalogSection(title: "크기", note: "sm 은 상품 카드, md 는 목록 · 장바구니(기본), lg 는 상품 상세입니다.") {
        ForEach(TPrice.Size.allCases, id: \.self) { size in
          VStack(alignment: .leading, spacing: TenseigoSpace.s1) {
            TokenLabel(name: "\(size)")
            TPrice(amount: 9900, original: 12900, unit: size == .lg ? .init(amount: 990, per: "100g") : nil, size: size)
          }
        }
      }
      CatalogSection(title: "통화 · 언어", note: "통화와 숫자 언어를 정할 수 있습니다. 사전에 단위가 없는 통화는 기호로 씁니다.") {
        TPrice(amount: 1290, original: 1500, currency: "JPY", locale: Locale(identifier: "ja_JP"))
        TPrice(amount: 19.9, original: 24.5, currency: "USD")
        TPrice(amount: 19.9, currency: "EUR")
      }
    }
  }
}
