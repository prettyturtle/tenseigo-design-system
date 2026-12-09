import SwiftUI

/// TRadioTaisoCard 의 날짜 칸 — 상태는 부르는 쪽이 가진다
public struct TRadioTaisoDay: Sendable {
  /// 칸에 쓰는 날짜(예: 21)
  public let label: String
  /// 읽어 주는 날짜(예: 7월 21일)
  public let date: String
  public let stamped: Bool
  /// 토 · 일 — 날짜 글자 색만 바꾼다(읽기에는 날짜가 있다)
  public let weekend: Bool

  public init(label: String, date: String, stamped: Bool, weekend: Bool = false) {
    self.label = label
    self.date = date
    self.stamped = stamped
    self.weekend = weekend
  }
}

/// 여름방학 라디오 체조 출석 카드 — 7칸 줄 날짜 격자에 해님(또는 出) 도장이 쌓이고, 하루도 빠지지 않으면 머리에 皆勤 도장이 찍힌다(900ms 뒤).
/// `latest` 칸만 찍히는 움직임 · 성공 진동, 나머지는 다 찍힌 모양. 출석 수가 바뀌면 조용히 읽어 준다.
public struct TRadioTaisoCard: View {
  /// 칸 안 도장 크기 — 안쪽 여백(양쪽 space.1)을 뺀 상자의 3/4(웹 size-3/4 는 안쪽 상자 기준)
  nonisolated static func stampSide(cell: CGFloat) -> CGFloat {
    Swift.max(0, cell - TenseigoSpace.s1 * 2) * TStampCardRules.radioStampRatio
  }

  /// 출석 도장 — 해님 · 出
  public enum Stamp: Sendable, CaseIterable {
    case taiso, shusseki

    var definition: TStampDefinition { self == .taiso ? .taiso : .shusseki }
  }

  private let days: [TRadioTaisoDay]
  private let title: String?
  private let owner: String?
  private let latest: Int?
  private let stamp: Stamp
  /// 칸 묶음 폭 — 카드 폭을 되짚어 넓은 카드의 간격을 정한다
  @State private var gridWidth: CGFloat = 0
  @Environment(\.tenseigo) private var ts

  /// `title` 을 비우면 사전의 radioTaisoTitle(「なつやすみ ラジオ体操」 — 두 언어 모두 일본어 원제)
  public init(days: [TRadioTaisoDay], title: String? = nil, owner: String? = nil, latest: Int? = nil, stamp: Stamp = .taiso) {
    self.days = days
    self.title = title
    self.owner = owner
    self.latest = latest
    self.stamp = stamp
  }

  public var body: some View {
    let learn = ts.messages.learn
    let a = TStampCardRules.attendance(days.map(\.stamped))
    let name = title ?? ts.messages.ui.radioTaisoTitle
    TStampCardFrame(
      label: TenseigoMessages.fill(learn.radioOf, ["title": name]),
      title: name,
      titleFamily: .jp,
      completeStamp: a.perfect ? .kaikin : nil,
      animateComplete: latest != nil
    ) {
      HStack(spacing: 0) {
        if let owner {
          Text("\(owner) · ").tenseigoText(ts.type.caption, weight: .semibold).foregroundStyle(ts.colors.text)
        }
        Text("\(learn.radioAttend) ").tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted)
        Text(String(a.count)).tenseigoText(ts.type.caption, weight: .semibold).monospacedDigit().foregroundStyle(ts.colors.text)
        Text(" " + TenseigoMessages.fill(learn.radioTotal, ["total": a.total])).tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted)
      }
      .accessibilityElement(children: .combine)
    } content: {
      // 넓은 카드(448 이상)는 칸 사이 · 날짜 여백을 space.2 로(웹 @md:gap-2 · @md:left-2)
      let gap = TStampCardRules.isWide(TStampCardRules.cardWidth(content: gridWidth)) ? TenseigoSpace.s2 : TenseigoSpace.s1
      LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: gap), count: 7), spacing: gap) {
        ForEach(Array(days.enumerated()), id: \.offset) { i, day in cell(day, index: i, inset: gap) }
      }
      .onGeometryChange(for: CGFloat.self) { $0.size.width } action: { gridWidth = $0 }
      .padding(.top, TenseigoSpace.s3)
    }
    .onChange(of: a.count) { _, now in
      AccessibilityNotification.Announcement("\(learn.radioAttend) \(now) \(TenseigoMessages.fill(learn.radioTotal, ["total": a.total]))").post()
    }
  }

  private func cell(_ day: TRadioTaisoDay, index: Int, inset: CGFloat) -> some View {
    let learn = ts.messages.learn
    // 칸은 정사각형이 기본이고, 큰 글자에서 날짜가 칸보다 커지면 칸이 아래로 늘어난다(계약 largeText — 고정 높이 없음)
    return ZStack(alignment: .topLeading) {
      Color.clear.aspectRatio(1, contentMode: .fit)
      Text(day.label)
        .tenseigoText(ts.type.caption)
        .monospacedDigit()
        // 7칸 격자라 칸 폭이 정해져 있다 — 두 자리 날짜가 말줄임되지 않는 크기까지(TStampRally 번호 · TCalendar 날짜 칸과 같은 상한)
        .dynamicTypeSize(...DynamicTypeSize.xxxLarge)
        .foregroundStyle(day.weekend ? ts.colors.accentStrong : ts.colors.textSubtle)
        .padding(.top, TenseigoSpace.s1)
        .padding(.leading, inset)
    }
      .background(ts.colors.bg, in: RoundedRectangle(cornerRadius: TenseigoRadius.md))
      .overlay {
        GeometryReader { g in
          if day.stamped {
            // 도장은 오른쪽 아래 — 좁아도 날짜가 보인다
            // 안쪽 여백(space.1)을 먼저 두고 칸 크기 틀에 오른쪽 아래로 — 반대 순서면 여백이 칸 밖에 붙어 도장이 삐져나간다(웹 p-1 place-items-end)
            TStamp(stamp: stamp.definition, size: TRadioTaisoCard.stampSide(cell: g.size.width), animate: index == latest, decorative: true)
              .padding(TenseigoSpace.s1)
              .frame(width: g.size.width, height: g.size.height, alignment: .bottomTrailing)
          }
        }
      }
      .accessibilityElement(children: .ignore)
      .accessibilityLabel("\(day.date) \(day.stamped ? learn.radioAttend : learn.stampNotYet)")
  }
}
