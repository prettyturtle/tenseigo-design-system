import SwiftUI

/// 가격 — 할인율 · 판매가 · 줄 그은 정가 한 줄과 아래 단위 가격. 줄 긋기는 읽어 주지 않으므로 「판매가」 · 「정가」 · 「할인」을 읽는 글에 붙인다.
public struct TPrice: View {
  /// sm = 카드 · md = 목록 · lg = 상세
  public enum Size: Sendable, CaseIterable {
    case sm, md, lg
  }

  /// 단위 가격 줄 — 「100g당 1,290원」
  public struct UnitPrice: Sendable, Equatable {
    public let amount: Double
    public let per: String

    public init(amount: Double, per: String) {
      self.amount = amount
      self.per = per
    }
  }

  private let amount: Double
  private let original: Double?
  private let currency: String
  private let locale: Locale?
  private let showDiscount: Bool
  private let from: Bool
  private let unit: UnitPrice?
  private let size: Size
  @Environment(\.tenseigo) private var ts

  /// `amount` · `original` 은 통화의 기본 단위(원 · 엔 · 달러). `locale` 을 주지 않으면 화면 언어(ko-KR · ja-JP)로 숫자를 그린다
  public init(amount: Double, original: Double? = nil, currency: String = "KRW", locale: Locale? = nil, showDiscount: Bool = true, from: Bool = false, unit: UnitPrice? = nil, size: Size = .md) {
    self.amount = amount
    self.original = original
    self.currency = currency
    self.locale = locale
    self.showDiscount = showDiscount
    self.from = from
    self.unit = unit
    self.size = size
  }

  public var body: some View {
    let t = ts.messages.ui
    let text = Self.texts(amount: amount, original: original, currency: currency, locale: locale ?? ts.language.numberLocale, showDiscount: showDiscount, from: from, unit: unit, text: t)
    let (main, sub) = styles
    VStack(alignment: .leading, spacing: 0) {
      // 글자가 커져 한 줄에 안 들어가면 조각마다 다음 줄로(웹 flex-wrap).
      // ViewThatFits 는 두 벌을 따로 만들어 글자 크기에 따라 다른 글 뷰로 갈아 끼운다 — 같은 글 뷰를 놓는 자리만 바꾼다
      PriceWrap(spacing: TenseigoSpace.s2) { pieces(text, main: main, sub: sub) }
      if let unitLine = text.unit {
        Text(unitLine).monospacedDigit().tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted)
      }
    }
    .accessibilityElement(children: .ignore)
    .accessibilityLabel(text.spoken)
    .accessibilityAddTraits(.isStaticText)
  }

  @ViewBuilder
  private func pieces(_ text: Texts, main: TenseigoTextStyle, sub: TenseigoTextStyle) -> some View {
    if let discount = text.discount {
      Text(discount).monospacedDigit().tenseigoText(main, weight: .bold).foregroundStyle(ts.colors.accentStrong)
    }
    Text(text.sale).monospacedDigit().tenseigoText(main, weight: .bold).foregroundStyle(ts.colors.text)
    if let original = text.original {
      Text(original).strikethrough().monospacedDigit().tenseigoText(sub).foregroundStyle(ts.colors.textSubtle)
    }
  }

  // 판매가 · 할인율은 웹 font-bold(700) — 크기 토큰만 고르고 굵기는 덮는다
  private var styles: (main: TenseigoTextStyle, sub: TenseigoTextStyle) {
    switch size {
    case .sm: (ts.type.body, ts.type.caption)
    case .md: (ts.type.headline, ts.type.caption)
    case .lg: (ts.type.title, ts.type.body)
    }
  }

  /// 보이는 조각과 읽어 주는 글. 화면과 테스트가 같은 계산을 쓴다
  struct Texts: Equatable {
    var discount: String?
    var sale: String
    var original: String?
    var unit: String?
    var spoken: String
  }

  nonisolated static func texts(amount: Double, original: Double?, currency: String, locale: Locale, showDiscount: Bool, from: Bool, unit: UnitPrice?, text: TenseigoMessages.UI) -> Texts {
    let money = { (n: Double) in Self.money(n, currency: currency, locale: locale) }
    let struck = original.map { $0 > amount } ?? false
    let pct = struck && showDiscount ? discountPercent(amount: amount, original: original) : 0
    let sale = money(amount)
    let saleShown = from ? TenseigoMessages.fill(text.priceFrom, ["price": sale]) : sale
    let originalShown = struck ? original.map(money) : nil
    let unitShown = unit.map { TenseigoMessages.fill(text.priceUnit, ["per": $0.per, "price": money($0.amount)]) }
    // 웹 화면 읽기 순서 — 「23% 할인」 「판매가 9,900원」 「정가 12,900원」 단위 가격
    let spoken = [
      pct > 0 ? TenseigoMessages.fill(text.priceDiscount, ["n": pct]) : nil,
      struck ? "\(text.priceSale) \(saleShown)" : saleShown,
      originalShown.map { "\(text.priceOriginal) \($0)" },
      unitShown,
    ].compactMap(\.self).joined(separator: ", ")
    return Texts(discount: pct > 0 ? "\(pct)%" : nil, sale: saleShown, original: originalShown, unit: unitShown, spoken: spoken)
  }

  /// 정가 대비 깎인 비율(정수 %, 내림 — 실제보다 크게 보이지 않게). 할인이 아니면 0 — 웹 `discountPercent` 와 같다
  nonisolated static func discountPercent(amount: Double, original: Double?) -> Int {
    guard let original, original > 0, amount < original else { return 0 }
    // 1 - a/o 를 먼저 하면 0.1 이 0.0999… 로 떨어져 10% 가 9% 가 된다 — 깎인 금액 × 100 을 먼저 곱한다
    return Int(clampingFinite: (((original - amount) * 100) / original + 1e-9).rounded(.down))
  }

  /// 12900, KRW → 「12,900원」(ko · ja 는 사전의 단위를 숫자 뒤에) · 사전에 없는 통화 · 언어는 기호 표기 — 웹 `formatMoney(display: 'suffix')` 와 같다
  nonisolated static func money(_ n: Double, currency: String, locale: Locale) -> String {
    let language = locale.language.languageCode
    let dictionary: TenseigoLanguage? = language == .korean ? .ko : language == .japanese ? .ja : nil
    let currencyStyle = FloatingPointFormatStyle<Double>.Currency(code: currency, locale: locale).rounded(rule: .toNearestOrAwayFromZero)
    guard let dictionary, let suffix = TenseigoMessages.builtin(dictionary).ui.moneySuffix[currency] else { return n.formatted(currencyStyle) }
    let digits = fractionDigits(currency, locale: locale)
    // 웹 Intl 처럼 .5 는 0 에서 먼 쪽으로(ICU 기본은 짝수 쪽)
    let number = n.formatted(.number.precision(.fractionLength(digits)).rounded(rule: .toNearestOrAwayFromZero).locale(locale))
    return number + suffix
  }

  /// 자주 쓰는 통화의 소수 자리 — 목록에서 가격마다 NumberFormatter 를 만들지 않게
  nonisolated static let knownFractionDigits: [String: Int] = ["KRW": 0, "JPY": 0, "USD": 2]

  /// 통화의 소수 자리(원 · 엔 0, 달러 2). 표에 없는 통화만 통화 표기에서 가져온다
  nonisolated static func fractionDigits(_ currency: String, locale: Locale) -> Int {
    if let digits = knownFractionDigits[currency] { return digits }
    let formatter = NumberFormatter()
    formatter.numberStyle = .currency
    formatter.currencyCode = currency
    formatter.locale = locale
    return formatter.maximumFractionDigits
  }
}

/// 한 줄에 들어가면 첫 줄 글자 바탕선을 맞춰 나란히(HStack firstTextBaseline), 안 들어가면 왼쪽 맞춰 한 줄에 하나씩(VStack)
struct PriceWrap: Layout {
  let spacing: CGFloat

  func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize {
    arrange(proposal.width, subviews).size
  }

  func placeSubviews(in bounds: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
    let a = arrange(bounds.width, subviews)
    for (view, origin) in zip(subviews, a.origins) {
      view.place(at: CGPoint(x: bounds.minX + origin.x, y: bounds.minY + origin.y), proposal: a.child)
    }
  }

  private func arrange(_ width: CGFloat?, _ subviews: Subviews) -> (origins: [CGPoint], size: CGSize, child: ProposedViewSize) {
    var sizes = subviews.map { $0.sizeThatFits(.unspecified) }
    let row = sizes.map(\.width).reduce(0, +) + spacing * CGFloat(max(0, sizes.count - 1))
    if width.map({ row <= $0 + TFlowLayout.tolerance }) ?? true {
      let ascents = subviews.map { $0.dimensions(in: .unspecified)[VerticalAlignment.firstTextBaseline] }
      let top = ascents.max() ?? 0
      var x: CGFloat = 0
      var bottom: CGFloat = 0
      var origins: [CGPoint] = []
      for (s, a) in zip(sizes, ascents) {
        origins.append(CGPoint(x: x, y: top - a))
        bottom = max(bottom, top - a + s.height)
        x += s.width + spacing
      }
      return (origins, CGSize(width: row, height: bottom), .unspecified)
    }
    // 한 줄에 하나씩 — 그래도 넓은 조각은 폭 안에서 줄을 바꾼다(VStack 과 같다)
    let child = ProposedViewSize(width: width, height: nil)
    sizes = subviews.map { $0.sizeThatFits(child) }
    var y: CGFloat = 0
    var origins: [CGPoint] = []
    for s in sizes {
      origins.append(CGPoint(x: 0, y: y))
      y += s.height
    }
    return (origins, CGSize(width: sizes.map(\.width).max() ?? 0, height: y), child)
  }
}

extension TenseigoLanguage {
  /// 숫자 · 돈 글자를 그릴 언어 — 웹 UiTextProvider 의 언어 태그(ko-KR · ja-JP)와 같은 모양이 나오게
  var numberLocale: Locale { Locale(identifier: self == .ja ? "ja_JP" : "ko_KR") }
}
