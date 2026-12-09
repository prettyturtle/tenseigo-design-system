import SwiftUI

/// TTimeline 의 항목 하나 — 시각 칸 글자는 서버가 정한 그대로(부품이 기기 시각 · 시간대로 다시 쓰지 않는다)
public struct TTimelineItem: Identifiable, Sendable {
  /// 점 색 — 옅은 바탕 + 같은 계열 글자
  public enum Tone: Sendable, CaseIterable {
    case neutral, accent, success, warning, danger
  }

  public let id: String
  public let time: String?
  public let icon: TIcon?
  /// 점 아이콘의 뜻(예: 배포) — 비우면 장식으로 숨긴다
  public let iconLabel: String?
  public let tone: Tone
  public let title: String
  public let description: String?

  public init(id: String, time: String? = nil, icon: TIcon? = nil, iconLabel: String? = nil, tone: Tone = .neutral, title: String, description: String? = nil) {
    self.id = id
    self.time = time
    self.icon = icon
    self.iconLabel = iconLabel
    self.tone = tone
    self.title = title
    self.description = description
  }
}

/// 세로 타임라인 — 시각 · 점 · 내용 세 칸을 항목마다 두고 점 사이를 세로 줄로 잇는다(배송 · 주문 기록, 학습 기록, 활동 기록).
/// 항목을 아래에 덧붙여도 위 줄은 움직이지 않는다. 글자가 커지면 내용 칸만 줄을 바꿔 길어지고 점 · 시각 칸 폭은 그대로다.
public struct TTimeline: View {
  private let label: String?
  private let items: [TTimelineItem]
  @Environment(\.tenseigo) private var ts

  public init(label: String? = nil, items: [TTimelineItem]) {
    self.label = label
    self.items = items
  }

  public var body: some View {
    let timed = TTimelineRules.showsTime(items)
    let m = TTimelineRules.self
    VStack(alignment: .leading, spacing: 0) {
      ForEach(Array(items.enumerated()), id: \.element.id) { i, item in
        let last = !TTimelineRules.connects(index: i, count: items.count)
        HStack(alignment: .top, spacing: m.columnGap) {
          if timed {
            Text(item.time ?? "")
              .tenseigoText(ts.type.caption)
              .monospacedDigit()
              .foregroundStyle(ts.colors.textSubtle)
              .multilineTextAlignment(.trailing)
              .frame(width: m.timeWidth, alignment: .trailing)
              .padding(.top, TenseigoSpace.s1)
          }
          dot(item)
            .frame(maxHeight: .infinity, alignment: .top)
            .overlay(alignment: .top) {
              if !last {
                // 다음 점까지 — 항목 아래 틈까지 넘어간다
                Rectangle().fill(ts.colors.border).frame(width: 1)
                  .padding(.top, m.dot)
                  .padding(.bottom, -m.rowGap)
                  .accessibilityHidden(true)
              }
            }
          VStack(alignment: .leading, spacing: 0) {
            Text(item.title).tenseigoText(ts.type.body).foregroundStyle(ts.colors.text)
            if let description = item.description {
              Text(description).tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textSubtle)
            }
          }
          .padding(.top, TenseigoSpace.s1 / 2)
          .frame(maxWidth: .infinity, alignment: .leading)
        }
        .fixedSize(horizontal: false, vertical: true)
        .padding(.bottom, last ? 0 : m.rowGap)
        .accessibilityElement(children: .combine)
      }
    }
    .accessibilityElement(children: .contain)
    // 이름을 주지 않으면 「타임라인」 — 이름 없는 묶음이 되지 않게
    .accessibilityLabel(label ?? ts.messages.ui.timelineLabel)
  }

  private func dot(_ item: TTimelineItem) -> some View {
    let p = TTimelineRules.palette(item.tone, colors: ts.colors)
    return ZStack {
      Circle().fill(p.bg)
      if let icon = item.icon {
        if let label = item.iconLabel { icon.size(.sm).label(label) } else { icon.size(.sm) }
      } else {
        Circle().fill(p.fg).frame(width: TenseigoSpace.s2, height: TenseigoSpace.s2).accessibilityHidden(true)
      }
    }
    .foregroundStyle(p.fg)
    .frame(width: TTimelineRules.dot, height: TTimelineRules.dot)
  }
}

/// 화면과 테스트가 같이 쓰는 규칙 — 점 28 · 시각 칸 48 · 칸 사이 10 · 줄 사이 14 는 간격 눈금의 반 칸(웹도 spacing 배수로 적는다)
enum TTimelineRules {
  /// 시각 칸을 둘지 — 한 항목이라도 시각이 있으면 모든 줄에 같은 폭으로(내용 칸 시작이 맞게)
  static func showsTime(_ items: [TTimelineItem]) -> Bool {
    items.contains { $0.time != nil }
  }

  /// 이 점에서 다음 점으로 줄을 이을지 — 마지막 항목은 잇지 않는다
  static func connects(index: Int, count: Int) -> Bool {
    index < count - 1
  }

  static var dot: CGFloat { TenseigoSpace.s1 * 7 }
  static var timeWidth: CGFloat { TenseigoSpace.s12 }
  static var columnGap: CGFloat { TenseigoSpace.s1 * 2.5 }
  static var rowGap: CGFloat { TenseigoSpace.s1 * 3.5 }

  static func palette(_ tone: TTimelineItem.Tone, colors c: TenseigoColors) -> (bg: Color, fg: Color) {
    switch tone {
    case .neutral: (c.surface2, c.textMuted)
    case .accent: (c.accentSoft, c.accentStrong)
    case .success: (c.successSoft, c.success)
    case .warning: (c.warningSoft, c.warning)
    case .danger: (c.dangerSoft, c.danger)
    }
  }
}
