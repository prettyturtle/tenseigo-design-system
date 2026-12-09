import SwiftUI

/// TStampRally 의 칸 하나 — 상태는 부르는 쪽이 가진다
public struct TStampRallySlot: Sendable {
  public let stamp: TStampDefinition
  /// 칸 이름(예: 봄 · 벚꽃)
  public let label: String
  public let collected: Bool

  public init(stamp: TStampDefinition, label: String, collected: Bool) {
    self.stamp = stamp
    self.label = label
    self.collected = collected
  }
}

/// 스탬프 랠리 카드 — 칸마다 도장(계절 · 명소 · 학교)을 모으고, 진행 막대가 차고, 다 모으면 하나마루가 찍힌다(마지막 도장 900ms 뒤).
/// 빈 칸은 점선 동그라미로 자리를 지켜 도장이 찍혀도 칸 크기가 변하지 않는다. `latest` 칸만 찍히는 움직임 · 성공 진동, 나머지는 다 찍힌 모양.
/// 카드 폭에 따라 3 · 4 · 5 · 6 열. 모은 수가 바뀌면 「n / N」 을 조용히 읽어 준다.
public struct TStampRally: View {
  private let title: String
  private let description: String?
  private let slots: [TStampRallySlot]
  private let latest: Int?
  @State private var width: CGFloat = 0
  @Environment(\.tenseigo) private var ts

  /// `latest` 는 방금 모은 칸(0 부터)
  public init(title: String, description: String? = nil, slots: [TStampRallySlot], latest: Int? = nil) {
    self.title = title
    self.description = description
    self.slots = slots
    self.latest = latest
  }

  public var body: some View {
    let learn = ts.messages.learn
    let count = slots.filter(\.collected).count
    let done = !slots.isEmpty && count == slots.count
    TStampCardFrame(
      label: TenseigoMessages.fill(learn.rallyOf, ["title": title]),
      title: title,
      completeStamp: done ? .hanamaru : nil,
      animateComplete: latest != nil
    ) {
      if let description {
        Text(description).tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted)
      }
    } content: {
      VStack(alignment: .leading, spacing: TenseigoSpace.s4) {
        HStack(spacing: TenseigoSpace.s3) {
          TProgress(size: .md, label: learn.rallyCollected, value: Double(count), max: Double(max(slots.count, 1)))
          Text("\(count) / \(slots.count)")
            .tenseigoText(ts.type.label)
            .monospacedDigit()
            .foregroundStyle(ts.colors.text)
            .accessibilityHidden(true)
        }
        // 열 수는 카드 폭(여백 포함)으로 — 웹은 카드가 @container 라 그 폭으로 4 · 5 · 6열을 정한다
        LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: TenseigoSpace.s2), count: TStampCardRules.rallyColumns(width: TStampCardRules.cardWidth(content: width))), spacing: TenseigoSpace.s3) {
          ForEach(Array(slots.enumerated()), id: \.offset) { i, slot in
            cell(slot, index: i)
          }
        }
        .onGeometryChange(for: CGFloat.self) { $0.size.width } action: { width = $0 }
      }
      .padding(.top, TenseigoSpace.s3)
    }
    .onChange(of: count) { _, now in
      AccessibilityNotification.Announcement("\(now) / \(slots.count)").post()
    }
  }

  private func cell(_ slot: TStampRallySlot, index: Int) -> some View {
    let learn = ts.messages.learn
    return VStack(spacing: TenseigoSpace.s2) {
      Circle()
        .strokeBorder(ts.colors.borderStrong, style: StrokeStyle(lineWidth: TStampCardRules.slotLine, dash: [TenseigoSpace.s1, TenseigoSpace.s1]))
        .aspectRatio(1, contentMode: .fit)
        .overlay {
          GeometryReader { g in
            ZStack {
              if slot.collected {
                TStamp(stamp: slot.stamp, size: g.size.width * TStampCardRules.rallyStampRatio, animate: index == latest, decorative: true)
              } else {
                // 번호는 도장 칸(동그라미) 크기에 묶인다 — 칸을 넘지 않게 큰 글자 상한(TCalendar 날짜 칸과 같은 값)
                Text(String(index + 1)).tenseigoText(ts.type.label).monospacedDigit().foregroundStyle(ts.colors.textSubtle)
                  .dynamicTypeSize(...DynamicTypeSize.xxxLarge)
              }
            }
            .frame(width: g.size.width, height: g.size.height)
          }
        }
      Text(slot.label)
        .tenseigoText(ts.type.caption)
        .foregroundStyle(ts.colors.textMuted)
        .lineLimit(1)
        .frame(maxWidth: .infinity)
    }
    .accessibilityElement(children: .ignore)
    .accessibilityLabel("\(slot.label) \(slot.collected ? learn.stampGot : learn.stampNotYet)")
  }
}

/// 도장 카드의 바깥 — TStampRally · TRadioTaisoCard 가 함께 쓴다(웹 StampCardFrame). 다 채웠을 때 머리 오른쪽에 도장이 찍히는 자리는 늘 비워 두어 제목 줄이 움직이지 않는다
struct TStampCardFrame<Subtitle: View, Content: View>: View {
  let label: String
  let title: String
  var titleFamily: TenseigoFontFamily = .sans
  let completeStamp: TStampDefinition?
  /// 머리 도장이 찍히기까지(ms) — 랠리 · 출석 카드는 900, 일과 카드는 700(웹 각 부품과 같다)
  var completeDelay: Double = TStampCardRules.completeDelay
  /// 머리 도장을 읽지 않는다 — 부제 글이 같은 뜻을 이미 읽을 때(일과 카드의 「참 잘했어요」)
  var completeDecorative: Bool = false
  /// 방금 채운 칸이 있다 — 머리 도장도 찍히는 움직임으로
  let animateComplete: Bool
  @ViewBuilder let subtitle: Subtitle
  @ViewBuilder let content: Content
  /// 카드 폭 — 넓으면(448 이상) 여백을 space.5 로(웹 @md:p-5)
  @State private var cardWidth: CGFloat = 0
  @Environment(\.tenseigo) private var ts

  var body: some View {
    let shape = RoundedRectangle(cornerRadius: TenseigoRadius.xl)
    let e = ts.elevation[0]
    VStack(alignment: .leading, spacing: 0) {
      HStack(alignment: .top, spacing: TenseigoSpace.s3) {
        VStack(alignment: .leading, spacing: TenseigoSpace.s1) {
          Text(title).tenseigoText(ts.type.headline, family: titleFamily).foregroundStyle(ts.colors.text)
            .accessibilityAddTraits(.isHeader)
          subtitle
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        ZStack {
          if let completeStamp {
            TStamp(stamp: completeStamp, size: TenseigoSpace.s16, animate: animateComplete, delay: completeDelay, decorative: completeDecorative)
          }
        }
        .frame(width: TenseigoSpace.s16, height: TenseigoSpace.s16)
      }
      content
    }
    .padding(TStampCardRules.cardPadding(cardWidth))
    .frame(maxWidth: .infinity, alignment: .leading)
    .onGeometryChange(for: CGFloat.self) { $0.size.width } action: { cardWidth = $0 }
    .background {
      shape.fill(ts.colors.surface).shadow(color: .black.opacity(e.opacity), radius: e.blur / 2, y: e.y)
    }
    .overlay { shape.strokeBorder(ts.colors.border, lineWidth: 1) }
    .accessibilityElement(children: .contain)
    .accessibilityLabel(label)
  }
}

/// 화면과 테스트가 같이 쓰는 규칙
enum TStampCardRules {
  /// 다 채운 뒤 머리 도장까지(ms) — 마지막 도장이 거의 찍힌 뒤
  static let completeDelay: Double = 900 // tokens-only: 웹 StampRally · RadioTaisoCard 의 완주 도장 지연(ms, 토큰 없음)
  /// 일과 카드의 다 채움 도장 지연(ms) — 웹 DailySchedule 의 delay 700
  static let scheduleCompleteDelay: Double = 700 // tokens-only: 웹 DailySchedule 머리 도장 지연(ms, 토큰 없음)
  /// 칸 안 도장 크기 — 랠리는 칸의 5/6, 출석 카드는 3/4
  static let rallyStampRatio: CGFloat = 5.0 / 6.0 // tokens-only: 웹 StampRally 의 size-5/6
  static let radioStampRatio: CGFloat = 0.75 // tokens-only: 웹 RadioTaisoCard 의 size-3/4
  /// 빈 칸 점선 굵기 — 웹 border-2
  static let slotLine: CGFloat = 2 // tokens-only: 웹 StampRally 빈 칸 border-2(테두리 굵기 토큰 없음)

  /// 넓은 카드 — 카드 폭 448 이상(웹 @md, 28rem)
  static let wideCard: CGFloat = TenseigoSpace.s16 * 7 // tokens-only: 웹 컨테이너 쿼리 @md(28rem = 448)

  static func isWide(_ cardWidth: CGFloat) -> Bool { cardWidth >= wideCard }

  /// 카드 여백 — 넓으면 space.5, 아니면 space.4(웹 p-4 @md:p-5)
  static func cardPadding(_ cardWidth: CGFloat) -> CGFloat {
    isWide(cardWidth) ? TenseigoSpace.s5 : TenseigoSpace.s4
  }

  /// 안쪽 칸 폭에서 카드 폭(여백 포함)을 되짚는다 — 좁은 여백으로 448 을 넘으면 넓은 여백으로 다시 센다
  static func cardWidth(content: CGFloat) -> CGFloat {
    let narrow = content + TenseigoSpace.s4 * 2
    return isWide(narrow) ? content + TenseigoSpace.s5 * 2 : narrow
  }

  /// 웹 컨테이너 쿼리 폭 — @sm 384 · @lg 512 · @2xl 672
  static let containerSm: CGFloat = TenseigoSpace.s16 * 6 // tokens-only: 웹 컨테이너 쿼리 @sm(24rem)
  static let containerLg: CGFloat = TenseigoSpace.s16 * 8 // tokens-only: 웹 컨테이너 쿼리 @lg(32rem)
  static let container2xl: CGFloat = TenseigoSpace.s16 * 10.5 // tokens-only: 웹 컨테이너 쿼리 @2xl(42rem)

  /// 랠리 열 수 — 카드 폭 384 이상 4 · 512 이상 5 · 672 이상 6(웹 컨테이너 쿼리 @sm · @lg · @2xl), 그 밖 3
  static func rallyColumns(width: CGFloat) -> Int {
    width >= container2xl ? 6 : width >= containerLg ? 5 : width >= containerSm ? 4 : 3
  }

  /// 출석 — 찍은 날 · 전체 · 하루도 빠지지 않음(웹 attendance 와 같다)
  static func attendance(_ days: [Bool]) -> (count: Int, total: Int, perfect: Bool) {
    let count = days.filter(\.self).count
    return (count, days.count, !days.isEmpty && count == days.count)
  }
}
