import CoreText
import SwiftUI

/// 결제 주기 — 부모의 TSegmentedControl 이 가진다
public enum TPricingCardBilling: Sendable, CaseIterable, Hashable {
  case monthly, yearly
}

/// 요금제 카드 — 이름 · 설명 · 가격(월 환산) · 아래 한 줄 · 기능 목록 · 버튼(늘 바닥). 월간 · 연간을 바꾸면 가격과 한 줄만 같은 칸에서 겹쳐 바뀌어
/// 카드와 이웃이 움직이지 않는다. 금액은 원(₩) — 요금표 자료(`Plan`)는 서비스가 넘긴다.
public struct TPricingCard: View {
  /// 요금제 — 월간 결제 한 달 값과 연간 결제 한 번 값(원)
  public struct Plan: Identifiable, Sendable {
    public let id: String
    public let name: String
    public let monthly: Int
    public let yearly: Int
    public let description: String
    public let features: [String]
    public let recommended: Bool

    public init(id: String, name: String, monthly: Int, yearly: Int, description: String, features: [String], recommended: Bool = false) {
      self.id = id
      self.name = name
      self.monthly = monthly
      self.yearly = yearly
      self.description = description
      self.features = features
      self.recommended = recommended
    }
  }

  private let plan: Plan
  private let billing: TPricingCardBilling
  private let badge: String?
  private let action: AnyView?
  @Environment(\.tenseigo) private var ts
  @Environment(\.dynamicTypeSize) private var dynamicTypeSize
  @Environment(\.legibilityWeight) private var legibility

  /// `badge` 를 비우면 「추천」(추천 요금제에만 보인다)
  public init<A: View>(plan: Plan, billing: TPricingCardBilling, badge: String? = nil, @ViewBuilder action: () -> A = { EmptyView() }) {
    self.plan = plan
    self.billing = billing
    self.badge = badge
    self.action = A.self == EmptyView.self ? nil : AnyView(action())
  }

  /// 크게 보일 월 환산값 — 연간은 연 ÷ 12 반올림(웹 planPrice 와 같다)
  nonisolated static func perMonth(_ plan: Plan, _ billing: TPricingCardBilling) -> Int {
    billing == .monthly ? plan.monthly : Int((Double(plan.yearly) / 12).rounded())
  }

  /// 연간으로 바꾸면 아끼는 비율(정수 %, 내림) — 웹 yearlySavings 와 같다
  nonisolated static func yearlySavings(_ plan: Plan) -> Int {
    guard plan.monthly > 0 else { return 0 }
    // Double 로 셈한다 — Int 곱셈(monthly × 12)은 큰 값에서 넘쳐 앱이 죽는다. 0~100 으로 자르고, 유한하지 않으면 0
    let pct = ((1 - Double(plan.yearly) / (Double(plan.monthly) * 12)) * 100).rounded(.down)
    guard pct.isFinite else { return 0 }
    return Int(Swift.min(100, Swift.max(0, pct)))
  }

  /// 12900 → "12,900" — 언어 설정과 상관없이 한국 원 표기
  nonisolated static func won(_ n: Int) -> String {
    n.formatted(.number.grouping(.automatic).locale(Locale(identifier: "ko_KR")))
  }

  public var body: some View {
    let ui = ts.messages.ui
    let free = plan.monthly == 0
    let shape = RoundedRectangle(cornerRadius: TenseigoRadius.xl)
    let shadow = ts.elevation[1]
    VStack(alignment: .leading, spacing: 0) {
      Text(plan.name).tenseigoText(ts.type.headline).foregroundStyle(ts.colors.text).accessibilityAddTraits(.isHeader)
      Text(plan.description).tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted).padding(.top, TenseigoSpace.s1)
      HStack(alignment: .firstTextBaseline, spacing: TenseigoSpace.s1) {
        if !free { Text(ui.pricingPerMonth).tenseigoText(ts.type.body).foregroundStyle(ts.colors.textMuted) }
        // 두 값을 한 칸에 겹친다 — 칸은 큰 쪽 폭이라 바꿔도 이웃이 움직이지 않는다
        ZStack(alignment: .trailing) {
          ForEach(free ? [TPricingCardBilling.monthly] : TPricingCardBilling.allCases, id: \.self) { b in
            swap(b) { Text(Self.won(Self.perMonth(plan, b))).monospacedDigit().tenseigoText(ts.type.display, weight: .bold) }
          }
        }
        .foregroundStyle(ts.colors.text)
        Text(ui.pricingWon).tenseigoText(ts.type.body).foregroundStyle(ts.colors.textMuted)
      }
      // 「월 12,900원」 한 문장으로 읽는다 — 숨긴 쪽 값은 이미 읽지 않는다
      .accessibilityElement(children: .combine)
      .padding(.top, TenseigoSpace.s5)
      ZStack(alignment: .topLeading) {
        if free {
          note(Text(ui.pricingFreeNote))
        } else {
          swap(.monthly) { note(Text(TenseigoMessages.fill(ui.pricingSaveYearly, ["n": Self.yearlySavings(plan)]))) }
          swap(.yearly) { note(billedYearly(ui)) }
        }
      }
      .padding(.top, TenseigoSpace.s1)
      VStack(alignment: .leading, spacing: TenseigoSpace.s3) {
        // 같은 기능 글이 두 번 있어도 ID 가 겹치지 않게 차례로
        ForEach(Array(plan.features.enumerated()), id: \.offset) { _, feature in
          HStack(alignment: .firstTextBaseline, spacing: TenseigoSpace.s2) {
            TIcon(.check).foregroundStyle(ts.colors.accentStrong).alignmentGuide(.firstTextBaseline) { $0[.bottom] - TenseigoSpace.s1 }
            Text(feature).tenseigoText(ts.type.body).foregroundStyle(ts.colors.text)
          }
        }
      }
      .padding(.vertical, TenseigoSpace.s6)
      if let action {
        Spacer(minLength: 0)
        action
      }
    }
    .padding(TenseigoSpace.s6)
    .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
    .background(ts.colors.surface, in: shape)
    .overlay(shape.strokeBorder(plan.recommended ? ts.colors.accentStrong : ts.colors.border, lineWidth: plan.recommended ? TPricingCardStyle.recommendedBorder : 1))
    .shadow(color: .black.opacity(plan.recommended ? shadow.opacity : 0), radius: shadow.blur / 2, y: shadow.y)
    .overlay(alignment: .topLeading) {
      if plan.recommended {
        TBadge(badge ?? ui.pricingRecommended)
          .offset(x: TenseigoSpace.s6, y: -TenseigoSpace.s3)
      }
    }
    .accessibilityElement(children: .contain)
    .accessibilityLabel(TenseigoMessages.fill(ui.pricingPlan, ["name": plan.name]))
  }

  /// 겹친 두 값 하나 — 들어오는 쪽은 아래에서, 나가는 쪽은 위로(snappy). 동작 줄이기는 투명도만. 보이지 않는 쪽은 읽지 않는다
  private func swap(_ b: TPricingCardBilling, @ViewBuilder _ content: () -> some View) -> some View {
    let on = b == billing
    let rise: CGFloat = ts.reduceMotion || on ? 0 : b == .yearly ? TenseigoSpace.s2 : -TenseigoSpace.s2
    return content()
      .opacity(on ? 1 : 0)
      .offset(y: rise)
      .animation(ts.reduceMotion ? TenseigoEase.standard(TenseigoDuration.base) : ts.springs.snappy, value: billing)
      .accessibilityHidden(!on)
  }

  private func note(_ text: Text) -> some View {
    text.tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted)
  }

  /// 연간 한 줄을 강조 앞 · 강조(금액 + 단위, 웹 「<b>99,000원</b>」) · 뒤로 — 틀에 {amount} 가 꼭 한 번이 아니면 nil
  nonisolated static func billedYearlyParts(_ template: String, amount: String, unit: String, n: Int) -> (before: String, amount: String, after: String)? {
    let parts = TenseigoMessages.fill(template, ["n": n]).components(separatedBy: "{amount}")
    guard parts.count == 2 else { return nil }
    let withUnit = !unit.isEmpty && parts[1].hasPrefix(unit)
    return (parts[0], withUnit ? amount + unit : amount, withUnit ? String(parts[1].dropFirst(unit.count)) : parts[1])
  }

  /// 「연 {amount}원을 한 번에 · {n}% 절약」 — 금액(단위까지)만 굵게 · 강조색
  private func billedYearly(_ ui: TenseigoMessages.UI) -> Text {
    let n = Self.yearlySavings(plan)
    guard let p = Self.billedYearlyParts(ui.pricingBilledYearly, amount: Self.won(plan.yearly), unit: ui.pricingWon, n: n) else {
      return Text(TenseigoMessages.fill(ui.pricingBilledYearly, ["n": n, "amount": Self.won(plan.yearly)]))
    }
    let m = TenseigoTextMetrics(ts.type.caption, family: .sans, dynamicTypeSize: dynamicTypeSize)
    let bold = Font(TenseigoTextMetrics.font(family: .sans, size: m.size, weight: TenseigoTextMetrics.legibleWeight(Font.Weight.semibold.tenseigoValue, bold: legibility == .bold)) as CTFont)
    return Text(p.before) + Text(p.amount).font(bold).foregroundStyle(ts.colors.accentStrong) + Text(p.after)
  }
}

/// 요금제 카드 값
enum TPricingCardStyle {
  /// 추천 카드의 포인트 테두리 — 웹 inset 2px
  static let recommendedBorder: CGFloat = 2 // tokens-only: 웹 PricingCard 추천 테두리 2px(테두리 굵기 토큰 없음)
}
