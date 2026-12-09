import SwiftUI

/// 연속 학습 일수 — 오늘 목표를 채우면 불꽃이 켜지고, 일수가 늘어나는 순간 불꽃이 톡 튀며 숫자가 넘어간다(성공 진동).
/// badge(작은 알약 — 머리 막대) · card(일수 + 이번 주 요일 칸 — 홈 · 결과 화면) 두 모양. 동작 줄이기면 숫자만 교차 페이드.
public struct TStreakCounter: View {
  public enum Variant: Sendable, CaseIterable {
    case badge, card
  }

  /// 요일 칸 — 학습함 · 빠짐 · 아직 · 보건실 쉬는 날(빠진 날을 표로 메움 — 연속은 이어진다)
  public enum Day: Sendable, CaseIterable {
    case done, missed, pending, rest
  }

  /// 요일 이름 기본값 — 일본 학교식 月火水木金土日(학습 자료라 화면 언어와 상관없다)
  nonisolated public static let defaultWeekLabels = ["月", "火", "水", "木", "金", "土", "日"]

  private let days: Int
  private let todayDone: Bool
  private let variant: Variant
  private let week: [Day]?
  private let weekLabels: [String]
  private let today: Int?
  @State private var grew = 0
  @Environment(\.tenseigo) private var ts

  /// `week` 는 이번 주 7칸(월요일부터, card 에서만), `today` 는 오늘 칸 번호(0 = 월)
  public init(days: Int, todayDone: Bool = false, variant: Variant = .badge, week: [Day]? = nil, weekLabels: [String] = TStreakCounter.defaultWeekLabels, today: Int? = nil) {
    self.days = days
    self.todayDone = todayDone
    self.variant = variant
    self.week = week
    self.weekLabels = weekLabels
    self.today = today
  }

  /// 읽는 이름 — 「5일 연속 학습, 오늘 목표 달성」
  nonisolated static func label(days: Int, todayDone: Bool, learn: TenseigoMessages.Learn) -> String {
    TenseigoMessages.fill(learn.streakLabel, ["n": days]) + (todayDone ? learn.streakToday : "")
  }

  /// 요일 칸 읽기 — 「水, 학습함」
  nonisolated static func dayText(_ day: Day, label: String, messages: TenseigoMessages) -> String {
    let state =
      switch day {
      case .done: messages.learn.dayDone
      case .missed: messages.learn.dayMissed
      case .pending: messages.learn.dayPending
      case .rest: messages.ui.restDay
      }
    return "\(label), \(state)"
  }

  /// 숫자 자리 폭 — 두 자리 이상을 지켜 9 → 10 에서도 옆 글자가 밀리지 않는다
  nonisolated static func placeholder(_ days: Int) -> String {
    String(repeating: "0", count: Swift.max(2, String(days).count))
  }

  public var body: some View {
    let learn = ts.messages.learn
    Group {
      switch variant {
      case .badge:
        HStack(spacing: TenseigoSpace.s1) {
          flame(.sm)
          count
          Text(learn.streakUnit)
        }
        .tenseigoText(ts.type.caption, weight: .bold)
        .foregroundStyle(todayDone ? ts.colors.accentStrong : ts.colors.textMuted)
        .padding(.horizontal, TenseigoSpace.s3)
        .frame(minHeight: TenseigoSpace.s8)
        .background(todayDone ? ts.colors.accentSoft : ts.colors.surface2, in: Capsule())
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(Self.label(days: days, todayDone: todayDone, learn: learn))
      case .card:
        card
      }
    }
    .animation(TenseigoEase.standard(TenseigoDuration.base), value: todayDone)
    .onChange(of: days) { old, new in if new > old { grew += 1 } }
    .tenseigoHaptic(.success, trigger: days) { old, new in new > old }
  }

  private var card: some View {
    let learn = ts.messages.learn
    let shape = RoundedRectangle(cornerRadius: TenseigoRadius.lg)
    return VStack(alignment: .leading, spacing: TenseigoSpace.s3) {
      HStack(spacing: TenseigoSpace.s2) {
        flame(.lg)
        count.tenseigoText(ts.type.title).foregroundStyle(ts.colors.text)
        Text(learn.streakDays).tenseigoText(ts.type.label).foregroundStyle(ts.colors.textMuted)
      }
      .accessibilityElement(children: .ignore)
      .accessibilityLabel(Self.label(days: days, todayDone: todayDone, learn: learn))
      if let week {
        HStack(spacing: TenseigoSpace.s2) {
          ForEach(Array(week.prefix(7).enumerated()), id: \.offset) { i, day in
            VStack(spacing: TenseigoSpace.s1) {
              Text(i < weekLabels.count ? weekLabels[i] : "").tenseigoText(ts.type.caption, family: .jp).foregroundStyle(ts.colors.textSubtle)
              dayCell(day, isToday: i == today)
            }
            .frame(maxWidth: .infinity)
            .accessibilityElement(children: .ignore)
            .accessibilityLabel(Self.dayText(day, label: i < weekLabels.count ? weekLabels[i] : "", messages: ts.messages))
          }
        }
        .accessibilityElement(children: .contain)
        .accessibilityLabel(learn.thisWeek)
        if week.prefix(7).contains(.rest) {
          HStack(spacing: TenseigoSpace.s1) {
            TIcon(.bandage, size: .sm).foregroundStyle(ts.colors.accentStrong)
              .frame(width: TenseigoSpace.s5, height: TenseigoSpace.s5)
              .background(ts.colors.accentSoft, in: Circle())
            Text(ts.messages.ui.restDay).tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted)
          }
          .accessibilityHidden(true)
        }
      }
    }
    .padding(TenseigoSpace.s4)
    .background(ts.colors.surface, in: shape)
    .overlay(shape.strokeBorder(ts.colors.border, lineWidth: 1))
  }

  private func dayCell(_ day: Day, isToday: Bool) -> some View {
    let side = TenseigoSpace.s8
    return ZStack {
      switch day {
      case .rest: Circle().fill(ts.colors.accentSoft); TIcon(.bandage, size: .sm).foregroundStyle(ts.colors.accentStrong)
      case .done:
        Circle().fill(ts.colors.accentStrong)
        // 웹 size-4 stroke-width:3 — 보통 아이콘(굵기 2)보다 굵은 ✓
        BoldCheck().stroke(ts.colors.onAccent, style: StrokeStyle(lineWidth: TStreakStyle.checkStroke * TIcon.Size.sm.points / 24, lineCap: .round, lineJoin: .round))
          .frame(width: TIcon.Size.sm.points, height: TIcon.Size.sm.points)
      case .missed, .pending:
        Circle().fill(ts.colors.surface2)
        if isToday { Circle().strokeBorder(ts.colors.accentStrong, lineWidth: TStreakStyle.todayRing) }
      }
    }
    .frame(width: side, height: side)
  }

  /// 불꽃 — 오늘 달성이면 강조색으로 채움, 일수가 늘면 0.6배에서 bouncy 로 튄다
  private func flame(_ size: TIcon.Size) -> some View {
    let side = size.points
    return ZStack {
      if todayDone {
        IconFillShape(name: .flame).fill(.foreground).opacity(TStreakStyle.flameFill)
      }
      TIcon(.flame, size: size)
    }
    .frame(width: side, height: side)
    .foregroundStyle(todayDone ? ts.colors.accentStrong : ts.colors.textSubtle)
    .tenseigoPop(from: TStreakStyle.popFrom, trigger: grew)
    .modifier(FlameTilt(trigger: grew))
    .accessibilityHidden(true)
  }

  /// 숫자 — 늘어나면 넘어가는 글자, 자리 폭은 두 자리 이상
  private var count: some View {
    ZStack(alignment: .trailing) {
      Text(Self.placeholder(days)).opacity(0)
      Text(String(days))
        .contentTransition(ts.reduceMotion ? .opacity : .numericText(value: Double(days)))
        .animation(ts.reduceMotion ? TenseigoEase.standard(TenseigoDuration.base) : ts.springs.snappy, value: days)
    }
    .monospacedDigit()
  }
}

/// 연속 일수 값 — 웹과 같다(토큰 없음)
/// lucide check 경로를 칸 크기에 맞춘 모양 — 굵기를 직접 정하려고 TIcon 대신 선으로 긋는다
private struct BoldCheck: Shape {
  func path(in rect: CGRect) -> Path {
    TIconGlyph.of(.check).stroke.applying(CGAffineTransform(scaleX: rect.width / 24, y: rect.height / 24))
  }
}

/// 불꽃이 늘 때 −8° 에서 바로 서듯 돈다(웹 rotate −8 → 0). 동작 줄이기면 돌지 않는다
private struct FlameTilt: ViewModifier {
  let trigger: Int
  @Environment(\.tenseigo) private var ts

  func body(content: Content) -> some View {
    if ts.reduceMotion {
      content
    } else {
      content.keyframeAnimator(initialValue: 0.0, trigger: trigger) { view, angle in
        view.rotationEffect(.degrees(angle))
      } keyframes: { _ in
        MoveKeyframe(TStreakStyle.popTilt)
        CubicKeyframe(0, duration: TenseigoDuration.slow)
      }
    }
  }
}

enum TStreakStyle {
  static let popTilt: Double = -8 // tokens-only: 웹 StreakCounter 불꽃 튀기 시작 기울기(−8°)
  static let checkStroke: CGFloat = 3 // tokens-only: 웹 StreakCounter 학습함 ✓ 의 stroke-width 3
  static let popFrom: CGFloat = 0.6 // tokens-only: 웹 StreakCounter 불꽃 튀기 시작 크기
  static let flameFill: Double = 0.25 // tokens-only: 웹 StreakCounter 불꽃 채움 fillOpacity
  static let todayRing: CGFloat = 1.5 // tokens-only: 웹 StreakCounter 오늘 칸 테두리 1.5
}
