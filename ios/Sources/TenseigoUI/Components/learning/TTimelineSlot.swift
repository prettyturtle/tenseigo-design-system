import SwiftUI

/// 시간표의 장면 칸 — 날짜 · 세로 선의 마디 · 장면 카드. 상태는 끝냄 · 열림(오늘) · 잠김.
/// 열린 칸은 마디 고리가 숨 쉬듯 퍼지고(동작 줄이기면 없음) 카드가 포인트 색으로 강조된다. 잠긴 칸은 누를 수 없지만 이유를 읽는다.
public struct TTimelineSlot: View {
  private let state: TTimelineSlotState
  private let month: String
  private let day: String
  private let weekday: String?
  private let title: String
  private let subtitle: String?
  private let position: TTimelineSlotPosition
  private let label: String?
  private let badge: TBadge?
  private let action: (() -> Void)?
  @Environment(\.tenseigo) private var ts

  /// `day` 는 숫자나 글자, `weekday` 가 없으면 날짜 두 줄. `badge` 는 제목 옆 표시(예: 계절 이벤트). `label` 을 비우면 날짜 · 제목 · 설명 · 상태를 이은 글. 잠긴 칸은 `action` 을 부르지 않는다
  public init(
    state: TTimelineSlotState,
    month: String,
    day: some CustomStringConvertible,
    weekday: String? = nil,
    title: String,
    subtitle: String? = nil,
    position: TTimelineSlotPosition = .middle,
    label: String? = nil,
    badge: TBadge? = nil,
    action: (() -> Void)? = nil
  ) {
    self.state = state
    self.month = month
    self.day = day.description
    self.weekday = weekday
    self.title = title
    self.subtitle = subtitle
    self.position = position
    self.label = label
    self.badge = badge
    self.action = action
  }

  public var body: some View {
    let learn = ts.messages.learn
    let locked = state == .locked
    Button { action?() } label: {
      HStack(alignment: .top, spacing: TenseigoSpace.s3) {
        date(locked: locked)
        rail
        card(locked: locked)
      }
      // 줄 높이를 카드에 맞춘 뒤 세로 선이 그 높이(카드 아래 여백까지)를 채우게 — 스크롤 안에서도 칸과 칸 사이 선이 이어진다(TTimeline 과 같다)
      .fixedSize(horizontal: false, vertical: true)
      .contentShape(Rectangle())
    }
    .buttonStyle(TPressStyle(shape: RoundedRectangle(cornerRadius: TenseigoRadius.md)))
    // 잠긴 칸은 누를 수 없음으로 읽고 눌림도 없다(웹 aria-disabled)
    .disabled(locked)
    .tenseigoFocusRing(cornerRadius: TenseigoRadius.md)
    // 열린 칸은 이름에 「오늘 열림」이 있다 — 「선택됨」으로 읽지 않는다(웹 aria-current="date")
    .accessibilityLabel(label ?? TTimelineSlotText.label(month: month, day: day, weekday: weekday, title: title, subtitle: subtitle, state: state, learn: learn))
  }

  private func date(locked: Bool) -> some View {
    VStack(alignment: .trailing, spacing: TenseigoSpace.s1) {
      Text(month).tenseigoText(ts.type.caption, family: .jp, weight: .medium).foregroundStyle(ts.colors.textSubtle)
      Text(day).tenseigoText(ts.type.headline).foregroundStyle(locked ? ts.colors.textSubtle : ts.colors.text)
      if let weekday { Text(weekday).tenseigoText(ts.type.caption, family: .jp, weight: .medium).foregroundStyle(ts.colors.textSubtle) }
    }
    .lineLimit(1)
    .frame(width: TenseigoComponent.TimelineSlot.dateWidth, alignment: .trailing)
    .padding(.top, TenseigoSpace.s3)
    .accessibilityHidden(true)
  }

  private var rail: some View {
    let node = TenseigoComponent.TimelineSlot.node
    let topCut = position == .first || position == .only
    let bottomCut = position == .last || position == .only
    return ZStack(alignment: .top) {
      if position != .only {
        // 첫 칸은 마디부터, 끝 칸은 마디까지만 선을 긋는다
        VStack(spacing: 0) {
          Rectangle().fill(topCut ? .clear : ts.colors.borderStrong).frame(width: TTimelineSlotStyle.line, height: TenseigoSpace.s5)
          Rectangle().fill(bottomCut ? .clear : ts.colors.borderStrong).frame(width: TTimelineSlotStyle.line).frame(maxHeight: .infinity)
        }
      }
      nodeView.frame(width: node, height: node).padding(.top, TenseigoSpace.s3)
    }
    .frame(width: TenseigoSpace.s5 + TenseigoSpace.s1 / 2)
    .frame(maxHeight: .infinity, alignment: .top)
    .accessibilityHidden(true)
  }

  @ViewBuilder private var nodeView: some View {
    switch state {
    case .done:
      ZStack { Circle().fill(ts.colors.accentStrong); TIcon(.check, size: .sm).scaleEffect(TTimelineSlotStyle.glyphScale).foregroundStyle(ts.colors.onAccent) }
    case .locked:
      ZStack { Circle().fill(ts.colors.surface2); TIcon(.lock, size: .sm).scaleEffect(TTimelineSlotStyle.glyphScale).foregroundStyle(ts.colors.textSubtle) }
    case .open:
      ZStack {
        Circle().fill(ts.colors.surface)
        Circle().strokeBorder(ts.colors.accentStrong, lineWidth: TTimelineSlotStyle.line)
        Circle().fill(ts.colors.accentStrong).frame(width: TenseigoSpace.s2, height: TenseigoSpace.s2)
        if !ts.reduceMotion {
          // 오늘 — 고리가 퍼지며 사라진다(한 박자 쉬고 반복)
          Circle().strokeBorder(ts.colors.accent, lineWidth: TTimelineSlotStyle.line)
            .padding(-TenseigoSpace.s1)
            .keyframeAnimator(initialValue: Pulse(), repeating: true) { view, p in
              view.scaleEffect(p.scale).opacity(p.opacity)
            } keyframes: { _ in
              KeyframeTrack(\.scale) {
                CubicKeyframe(TTimelineSlotStyle.pulseTo, duration: TenseigoDuration.deliberate * 2)
                MoveKeyframe(TTimelineSlotStyle.pulseFrom)
                LinearKeyframe(TTimelineSlotStyle.pulseFrom, duration: TenseigoDuration.deliberate)
              }
              KeyframeTrack(\.opacity) {
                CubicKeyframe(0, duration: TenseigoDuration.deliberate * 2)
                LinearKeyframe(0, duration: TenseigoDuration.deliberate)
              }
            }
        }
      }
    }
  }

  private func card(locked: Bool) -> some View {
    let open = state == .open
    let shape = RoundedRectangle(cornerRadius: TenseigoRadius.md)
    return VStack(alignment: .leading, spacing: TenseigoSpace.s1) {
      HStack(spacing: TenseigoSpace.s2) {
        Text(title)
          .tenseigoText(open ? ts.type.headline : ts.type.body, family: .jp, weight: open ? nil : .medium)
          .foregroundStyle(locked ? ts.colors.textSubtle : ts.colors.text)
        if let badge { badge }
      }
      if let subtitle { Text(subtitle).tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted) }
    }
    .multilineTextAlignment(.leading)
    .padding(open ? TenseigoSpace.s4 : TenseigoSpace.s3)
    .frame(maxWidth: .infinity, alignment: .leading)
    .background { if open { shape.fill(ts.colors.accentSoft) } }
    .overlay { if open { shape.strokeBorder(ts.colors.accentStrong.opacity(TTimelineSlotStyle.openEdge), lineWidth: 1) } }
    .padding(.bottom, TenseigoSpace.s2)
  }
}

/// 장면 상태 — 끝냄 · 열림(오늘) · 잠김
public enum TTimelineSlotState: Sendable, CaseIterable {
  case done, open, locked
}

/// 세로 선을 어디까지 그을지 — 첫 · 가운데 · 끝 · 하나뿐
public enum TTimelineSlotPosition: Sendable, CaseIterable {
  case first, middle, last, only
}

/// 읽는 이름 — 「4月 14일 火, 先輩にあいさつ, 선배에게 인사하기 · 오늘, 오늘 열림」
enum TTimelineSlotText {
  static func label(month: String, day: String, weekday: String?, title: String, subtitle: String?, state: TTimelineSlotState, learn: TenseigoMessages.Learn) -> String {
    let date = TenseigoMessages.fill(learn.slotDate, ["month": month, "day": day]) + (weekday.map { " \($0)" } ?? "")
    let stateName =
      switch state {
      case .done: learn.slotDone
      case .open: learn.slotOpen
      case .locked: learn.slotLocked
      }
    return [date, title, subtitle, stateName].compactMap(\.self).joined(separator: ", ")
  }
}

private struct Pulse {
  var scale: CGFloat = TTimelineSlotStyle.pulseFrom
  var opacity: Double = TTimelineSlotStyle.pulseOpacity
}

/// 시간표 칸 값 — 웹과 같다(토큰 없음)
enum TTimelineSlotStyle {
  static let line: CGFloat = 2 // tokens-only: 웹 TimelineSlot 세로 선 · 테두리 2px
  static let glyphScale: CGFloat = 0.75 // tokens-only: 웹 TimelineSlot 마디 안 아이콘 size-3(12) ÷ icon.sm(16)
  static let pulseFrom: CGFloat = 0.8 // tokens-only: 웹 TimelineSlot 고리 시작 크기
  static let pulseTo: CGFloat = 1.5 // tokens-only: 웹 TimelineSlot 고리 끝 크기
  static let pulseOpacity: Double = 0.7 // tokens-only: 웹 TimelineSlot 고리 시작 투명도
  static let openEdge: Double = 0.18 // tokens-only: 웹 TimelineSlot 열린 카드 테두리 accentStrong 18%
}
