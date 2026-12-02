import SwiftUI

/// 작은 상태 꼬리표 — 글자 라벨(오늘), 숫자(알림 수, 99+), 점(새 소식) 세 모양. 누를 수 없다(누르는 꼬리표는 Chip).
/// 숫자가 바뀌면 bouncy 스프링으로 톡 튄다 — 확대는 레이아웃 밖이라 이웃은 움직이지 않는다.
public struct TBadge: View {
  public enum Tone: Sendable, CaseIterable {
    case accent, soft, neutral, success, warning, danger
  }

  /// 높이 20 · 24pt(최소값 — 글자가 커지면 함께 커진다)
  public enum Size: Sendable, CaseIterable {
    case sm, md
  }

  enum Kind: Equatable {
    case text(String, icon: TIcon?)
    case count(Int, max: Int)
    case dot
  }

  private let kind: Kind
  private let tone: Tone
  private let size: Size
  private let label: String?
  /// 점 지름 · 숫자 배지 최소 지름을 크기 기본값 대신 — 모서리 배지(TIndicator)가 놓일 자리의 토큰으로 준다
  var side: CGFloat?
  @Environment(\.tenseigo) private var ts

  /// 글자 라벨 배지 — 글자를 그대로 읽는다
  public init(_ text: String, tone: Tone = .accent, size: Size = .sm, icon: TIcon? = nil) {
    self.init(kind: .text(text, icon: icon), tone: tone, size: size, label: nil)
  }

  /// 숫자 배지 — `max` 를 넘으면 「99+」. `label` 을 주면 숫자 대신 그 이름을 읽는다(예: 읽지 않은 알림 3개)
  public init(count: Int, max: Int = 99, tone: Tone = .accent, size: Size = .sm, label: String? = nil) {
    self.init(kind: .count(count, max: max), tone: tone, size: size, label: label)
  }

  /// 글자 없는 점(8pt) — `label` 이 없으면 읽지 않는다
  public static func dot(tone: Tone = .accent, label: String? = nil) -> TBadge {
    TBadge(kind: .dot, tone: tone, size: .sm, label: label)
  }

  init(kind: Kind, tone: Tone, size: Size, label: String?) {
    self.kind = kind
    self.tone = tone
    self.size = size
    self.label = label
  }

  /// 숫자 배지 글자 — max 를 넘으면 "99+", 음수는 0(웹 badgeLabel 과 같다)
  nonisolated static func countText(_ count: Int, max: Int) -> String {
    count > max ? "\(max)+" : String(Swift.max(0, count))
  }

  /// 바탕 · 글자색 — accent · danger 는 진한 칠(눈에 띄어야 하는 숫자 · 점), 나머지는 옅은 바탕 + 진한 글자(웹 lib/tones)
  nonisolated static func colors(_ tone: Tone, in c: TenseigoColors) -> (bg: Color, fg: Color) {
    switch tone {
    case .accent: (c.accentStrong, c.onAccent)
    case .soft: (c.accentSoft, c.accentStrong)
    case .neutral: (c.surface2, c.textMuted)
    case .success: (c.successSoft, c.success)
    case .warning: (c.warningSoft, c.warning)
    case .danger: (c.danger, c.onDanger)
    }
  }

  /// 최소 높이(숫자 배지는 최소 너비도)와 좌우 여백 — 숫자는 좁게 둬 한 자리면 원이 된다
  nonisolated static func metrics(_ size: Size, numeric: Bool) -> (side: CGFloat, paddingX: CGFloat) {
    switch size {
    case .sm: (TenseigoSpace.s5, numeric ? TenseigoSpace.s1 : TenseigoSpace.s2)
    case .md: (TenseigoSpace.s6, numeric ? TenseigoSpace.s2 : TenseigoSpace.s3)
    }
  }

  public var body: some View {
    let (bg, fg) = Self.colors(tone, in: ts.colors)
    switch kind {
    case .dot:
      Circle().fill(bg).frame(width: side ?? TenseigoSpace.s2, height: side ?? TenseigoSpace.s2)
        .modifier(BadgeReading(label: label, hidesWithoutLabel: true))
    case .text(let text, let icon):
      pill(Text(text), icon: icon, numeric: false, fg: fg, bg: bg)
    case .count(let count, let max):
      pill(Text(Self.countText(count, max: max)), icon: nil, numeric: true, fg: fg, bg: bg)
        .tenseigoPop(from: TBadgeMotion.countScale, trigger: count)
        .modifier(BadgeReading(label: label, hidesWithoutLabel: false))
    }
  }

  private func pill(_ text: Text, icon: TIcon?, numeric: Bool, fg: Color, bg: Color) -> some View {
    let m = Self.metrics(size, numeric: numeric)
    return HStack(spacing: TenseigoSpace.s1) {
      icon?.size(.sm)
      text.monospacedDigit().tenseigoText(ts.type.caption, weight: .bold)
    }
    .lineLimit(1)
    .fixedSize()
    .padding(.horizontal, m.paddingX)
    .frame(minWidth: numeric ? side ?? m.side : nil, minHeight: side ?? m.side)
    .foregroundStyle(fg)
    .background(bg, in: Capsule())
  }
}

/// 숫자 배지가 튀어 오르는 시작 크기 — 웹 Badge scale [1.25, 1]
enum TBadgeMotion {
  static let countScale: CGFloat = 1.25 // tokens-only: 웹 Badge 의 숫자 바뀜 확대(토큰 없음)
}

/// 숫자 · 점 배지에 이름을 주면 그림 하나로 읽는다. 이름 없는 점은 숨긴다
private struct BadgeReading: ViewModifier {
  let label: String?
  let hidesWithoutLabel: Bool

  func body(content: Content) -> some View {
    if let label {
      content.accessibilityElement(children: .ignore).accessibilityLabel(label).accessibilityAddTraits(.isImage)
    } else {
      content.accessibilityHidden(hidesWithoutLabel)
    }
  }
}

// MARK: - 톡 튀기(Badge 숫자 · IconButton 켜짐)

/// 튀기 단계 — 쉬는 중이면 그대로, 시작 순간엔 from 배(동작 줄이기는 투명도 0.4)
enum PopPhase: Equatable {
  case rest, kick

  /// 동작 줄이기의 시작 투명도 — 웹 opacity [0.4, 1]
  static let reducedFrom = 0.4 // tokens-only: 웹 Badge · IconButton 의 동작 줄이기 시작 투명도

  struct Effect: Equatable {
    var scale: CGFloat = 1
    var opacity: Double = 1
  }

  func effect(from: CGFloat, reduceMotion: Bool) -> Effect {
    guard self == .kick else { return Effect() }
    return reduceMotion ? Effect(opacity: Self.reducedFrom) : Effect(scale: from)
  }
}

extension View {
  /// trigger 가 바뀌면 from 배에서 bouncy 스프링으로 1 배로 돌아온다. 동작 줄이기는 투명도 0.4 → 1(base + standard, 웹 fade)
  func tenseigoPop(from: CGFloat, trigger: some Equatable) -> some View {
    modifier(Pop(from: from, trigger: trigger))
  }
}

private struct Pop<Trigger: Equatable>: ViewModifier {
  let from: CGFloat
  let trigger: Trigger
  @Environment(\.tenseigo) private var ts

  func body(content: Content) -> some View {
    let reduceMotion = ts.reduceMotion
    let back = reduceMotion ? TenseigoEase.standard(TenseigoDuration.base) : ts.springs.bouncy
    content.phaseAnimator([PopPhase.rest, .kick], trigger: trigger) { view, phase in
      let e = phase.effect(from: from, reduceMotion: reduceMotion)
      view.scaleEffect(e.scale).opacity(e.opacity)
    } animation: { phase in
      // 시작 크기로는 바로 — nil 은 다음 단계로 넘어가지 않을 수 있어 길이 0 의 곡선으로
      phase == .kick ? TenseigoEase.standard(0) : back
    }
  }
}
