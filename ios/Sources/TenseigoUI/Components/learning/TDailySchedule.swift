import SwiftUI

/// 일과 한 칸 — id 가 morning · class · after 면 이름 · 하는 일은 사전 문구, 넘긴 글자가 이긴다
public struct TScheduleSlot: Identifiable, Sendable {
  public let id: String
  public let done: Bool
  public let label: String?
  public let hint: String?

  public init(id: String, done: Bool, label: String? = nil, hint: String? = nil) {
    self.id = id
    self.done = done
    self.label = label
    self.hint = hint
  }
}

/// 오늘의 일과 카드 — 하루를 학교 시간표처럼 아침 조회(복습) · 수업(새 장면) · 방과 후(단어장) 세 칸으로 보이고, 칸을 채우면 済 도장이 찍힌다.
/// 다 채우면 머리에 よくできました 도장과 「참 잘했어요」. `onSelect` 를 주면 칸을 눌러 그 일로 간다(선택 진동).
public struct TDailySchedule: View {
  /// 한 줄 칸 수 — 웹 grid-cols-3
  nonisolated static let columns = 3 // tokens-only: 웹 DailySchedule 의 grid-cols-3
  private let slots: [TScheduleSlot]
  private let latest: String?
  private let title: String?
  private let doneLabel: String?
  private let stamp: TStampDefinition
  private let onSelect: ((String) -> Void)?
  @State private var picks = 0
  @Environment(\.tenseigo) private var ts

  /// `latest` 는 방금 채운 칸 id — 그 칸만 도장 찍히는 움직임(다 채웠으면 머리 도장도)
  public init(slots: [TScheduleSlot], latest: String? = nil, title: String? = nil, doneLabel: String? = nil, stamp: TStampDefinition = .sumi, onSelect: ((String) -> Void)? = nil) {
    self.slots = slots
    self.latest = latest
    self.title = title
    self.doneLabel = doneLabel
    self.stamp = stamp
    self.onSelect = onSelect
  }

  /// 칸의 이름 · 하는 일 — 아는 id 는 사전 문구, 넘긴 글자가 이긴다
  nonisolated static func text(_ slot: TScheduleSlot, ui: TenseigoMessages.UI) -> (label: String, hint: String?) {
    let known: (String, String)? =
      switch slot.id {
      case "morning": (ui.scheduleMorning, ui.scheduleMorningHint)
      case "class": (ui.scheduleClass, ui.scheduleClassHint)
      case "after": (ui.scheduleAfter, ui.scheduleAfterHint)
      default: nil
      }
    return (slot.label ?? known?.0 ?? slot.id, slot.hint ?? known?.1)
  }

  public var body: some View {
    let ui = ts.messages.ui
    let a = TStampCardRules.attendance(slots.map(\.done))
    let heading = title ?? ui.scheduleTitle
    // 머리 도장은 부제 「참 잘했어요」 와 같은 뜻이라 읽지 않는다(웹 completeStamp.decorative)
    TStampCardFrame(label: heading, title: heading, completeStamp: a.perfect ? .yokudekimashita : nil, completeDelay: TStampCardRules.scheduleCompleteDelay, completeDecorative: true, animateComplete: latest != nil) {
      Text(a.perfect ? (doneLabel ?? ui.scheduleAllDone) : TenseigoMessages.fill(ui.scheduleProgress, ["n": a.count, "total": a.total]))
        .tenseigoText(ts.type.caption, weight: a.perfect ? .semibold : nil)
        .foregroundStyle(a.perfect ? ts.colors.correct : ts.colors.textMuted)
    } content: {
      // 세 칸씩 줄을 바꾼다 — 칸이 넷 이상이어도 좁아지지 않게(웹 grid-cols-3 gap-3)
      LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: TenseigoSpace.s3, alignment: .top), count: TDailySchedule.columns), alignment: .leading, spacing: TenseigoSpace.s3) {
        ForEach(slots) { s in cell(s) }
      }
      .padding(.top, TenseigoSpace.s3)
    }
    .tenseigoHaptic(.selection, trigger: picks)
    .onChange(of: a.count) { _, _ in
      AccessibilityNotification.Announcement(a.perfect ? (doneLabel ?? ui.scheduleAllDone) : TenseigoMessages.fill(ui.scheduleProgress, ["n": a.count, "total": a.total])).post()
    }
  }

  @ViewBuilder private func cell(_ s: TScheduleSlot) -> some View {
    let ui = ts.messages.ui
    let text = Self.text(s, ui: ui)
    let name = "\(text.label)\(text.hint.map { " (\($0))" } ?? ""), \(s.done ? ui.scheduleDone : ui.scheduleTodo)"
    let body = VStack(spacing: 0) {
      Text(text.label).tenseigoText(ts.type.label).foregroundStyle(ts.colors.text).lineLimit(1)
      if let hint = text.hint { Text(hint).tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted).lineLimit(1) }
      ZStack {
        RoundedRectangle(cornerRadius: TenseigoRadius.md).fill(ts.colors.bg)
        if s.done {
          GeometryReader { g in
            TStamp(stamp: stamp, size: g.size.width * TStampCardRules.radioStampRatio, animate: s.id == latest, decorative: true)
              .frame(width: g.size.width, height: g.size.height)
          }
        }
      }
      .aspectRatio(1, contentMode: .fit)
      .padding(.top, TenseigoSpace.s2)
    }
    .frame(maxWidth: .infinity)
    if let onSelect {
      Button {
        picks += 1
        onSelect(s.id)
      } label: { body.contentShape(Rectangle()) }
        .buttonStyle(TPressStyle(shape: RoundedRectangle(cornerRadius: TenseigoRadius.md)))
        .tenseigoFocusRing(cornerRadius: TenseigoRadius.md)
        .accessibilityLabel(name)
    } else {
      body.accessibilityElement(children: .ignore).accessibilityLabel(name)
    }
  }
}
