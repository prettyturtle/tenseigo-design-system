import SwiftUI

/// 레벨 업 축하 순간 — 하나마루의 꽃잎 고리가 찍히고, 가운데 숫자가 이전 레벨에서 새 레벨로 넘어가며, 작은 조각이 한 번 흩날린다(반복하지 않음, 성공 진동).
/// 축하 확인 창 · 레벨 화면 안에 놓는 내용 부품이다. 동작 줄이기에서는 조각 없이 다 그려진 모양이 투명도로만 나타난다.
public struct TLevelUp: View {
  private let level: Int
  private let from: Int?
  private let title: String?
  private let ja: String?
  private let subtitle: String?
  private let action: AnyView?
  private let replay: Int
  @Environment(\.tenseigo) private var ts

  /// `from` 은 이전 레벨(기본 level − 1), `title` 을 비우면 「레벨 업!」, `replay` 를 바꾸면 축하를 처음부터 다시
  public init<A: View>(level: Int, from: Int? = nil, title: String? = nil, ja: String? = nil, subtitle: String? = nil, @ViewBuilder action: () -> A = { EmptyView() }, replay: Int = 0) {
    self.level = level
    self.from = from
    self.title = title
    self.ja = ja
    self.subtitle = subtitle
    self.action = A.self == EmptyView.self ? nil : AnyView(action())
    self.replay = replay
  }

  /// 조각 14개 — 각도 · 거리 · 색 차례를 미리 정해 늘 같은 모양으로 한 번 흩날린다(웹 BITS 와 같은 값)
  nonisolated static let bits: [(x: CGFloat, y: CGFloat, rotate: Double, tone: Int)] = (0..<14).map { i in
    let a = Double(i) / 14 * .pi * 2 + (i % 2 == 1 ? 0.18 : -0.12)
    let r = 78 + Double((i * 37) % 5) * 9
    return (CGFloat(cos(a) * r), CGFloat(sin(a) * r * 0.8), Double(i % 3 == 0 ? -1 : 1) * Double(90 + i * 23), i % 3)
  }

  /// 꽃잎 고리 — 하나마루의 두 번째 획(꽃잎)만, 바로 긋는다
  nonisolated static var petals: TStampDefinition { petals(from: .hanamaru) }

  /// 도장 자료를 못 읽어 획이 모자라면(빈 도장) 그대로 돌려준다 — 없는 획을 꺼내다 앱이 죽지 않게
  nonisolated static func petals(from h: TStampDefinition) -> TStampDefinition {
    guard h.strokes.count > 1 else { return h }
    let s = h.strokes[1]
    return TStampDefinition(id: "levelUp", label: h.label, strokes: [.init(d: s.d, width: s.width, fine: s.fine, duration: s.duration, delay: 0)], tone: h.tone, tilt: h.tilt, viewBox: h.viewBox)
  }

  public var body: some View {
    let learn = ts.messages.learn
    let heading = title ?? learn.levelUp
    VStack(spacing: TenseigoSpace.s4) {
      Celebration(level: level, from: from ?? level - 1).id(replay)
      VStack(spacing: TenseigoSpace.s1) {
        if let ja { Text(ja).tenseigoText(ts.type.headline, family: .jp).foregroundStyle(ts.colors.text) }
        Text(heading).tenseigoText(ts.type.title).foregroundStyle(ts.colors.text)
        if let subtitle { Text(subtitle).tenseigoText(ts.type.body).foregroundStyle(ts.colors.textMuted) }
      }
      .multilineTextAlignment(.center)
      if let action {
        TFlowLayout(spacing: TenseigoSpace.s2, alignment: .center) { action }
          .padding(.top, TenseigoSpace.s1)
      }
    }
    .padding(.horizontal, TenseigoSpace.s6)
    .padding(.top, TenseigoSpace.s8)
    .padding(.bottom, TenseigoSpace.s6)
    .frame(maxWidth: .infinity)
    .background(LinearGradient(colors: [ts.colors.wash, ts.colors.surface], startPoint: .top, endPoint: .bottom), in: RoundedRectangle(cornerRadius: TenseigoRadius.xl))
    .overlay(RoundedRectangle(cornerRadius: TenseigoRadius.xl).strokeBorder(ts.colors.border, lineWidth: 1))
    .clipShape(RoundedRectangle(cornerRadius: TenseigoRadius.xl))
    .accessibilityElement(children: .contain)
    .accessibilityLabel(TenseigoMessages.fill(learn.levelOf, ["title": heading, "n": level]))
    .task(id: replay) {
      // 나타나자마자 알린다(웹과 같다) — 다시 보기(replay)에도 다시 알린다
      AccessibilityNotification.Announcement(TenseigoMessages.fill(learn.levelReached, ["n": level, "subtitle": subtitle ?? ""])).post()
    }
  }
}

/// 도장 · 조각 · 숫자 — replay 마다 새로 그려 처음부터 다시
private struct Celebration: View {
  let level: Int
  let from: Int
  @State private var rolled = false
  @State private var burst = false
  /// 숫자가 나타났는가 — 처음엔 숨겼다가 burstAt 에 1.3배에서 내려앉는다(동작 줄이기는 투명도만)
  @State private var shown = false
  @Environment(\.tenseigo) private var ts

  var body: some View {
    let side = TenseigoComponent.LevelUp.badge
    let stampAt = TenseigoDuration.base
    let burstAt = stampAt + TenseigoDuration.slow
    ZStack {
      if !ts.reduceMotion {
        ForEach(Array(TLevelUp.bits.enumerated()), id: \.offset) { i, b in
          Capsule()
            .fill([ts.colors.accent, ts.colors.accentStrong, ts.colors.correct][b.tone])
            .frame(width: TenseigoSpace.s2, height: TenseigoSpace.s3)
            .keyframeAnimator(initialValue: Bit(), trigger: burst) { view, p in
              view.rotationEffect(.degrees(p.rotate)).scaleEffect(p.scale).offset(x: p.x, y: p.y).opacity(p.opacity)
            } keyframes: { _ in
              let d = TenseigoDuration.deliberate * TLevelUpStyle.burstStretch
              // 조각마다 instant/8 씩 늦게 출발해 흩날리고(웹 delay i × instant/8), 곡선은 ease.enter
              let wait = TLevelUpStyle.stagger(i)
              let curve = TLevelUpStyle.enter
              KeyframeTrack(\.x) {
                LinearKeyframe(0, duration: wait)
                LinearKeyframe(burst ? b.x : 0, duration: d, timingCurve: curve)
              }
              KeyframeTrack(\.y) {
                LinearKeyframe(0, duration: wait)
                LinearKeyframe(burst ? b.y : 0, duration: d / 2, timingCurve: curve)
                LinearKeyframe(burst ? b.y + TenseigoSpace.s6 : 0, duration: d / 2, timingCurve: curve)
              }
              KeyframeTrack(\.opacity) {
                LinearKeyframe(0, duration: wait)
                LinearKeyframe(burst ? 1 : 0, duration: d / 2)
                LinearKeyframe(0, duration: d / 2)
              }
              KeyframeTrack(\.scale) {
                LinearKeyframe(TLevelUpStyle.bitFrom, duration: wait)
                LinearKeyframe(1, duration: d, timingCurve: curve)
              }
              KeyframeTrack(\.rotate) {
                LinearKeyframe(0, duration: wait)
                LinearKeyframe(burst ? b.rotate : 0, duration: d, timingCurve: curve)
              }
            }
        }
      }
      TStamp(stamp: TLevelUp.petals, size: side, delay: stampAt * 1000, decorative: true)
      Text(String(rolled ? level : from))
        .tenseigoText(ts.type.display)
        .foregroundStyle(ts.colors.text)
        .monospacedDigit()
        .contentTransition(ts.reduceMotion ? .opacity : .numericText(value: Double(rolled ? level : from)))
        .opacity(shown ? 1 : 0)
        .scaleEffect(shown || ts.reduceMotion ? 1 : TLevelUpStyle.numberFrom)
    }
    .frame(width: side, height: side)
    .accessibilityHidden(true)
    .tenseigoHaptic(.success, trigger: rolled) { _, new in new }
    .task {
      if ts.reduceMotion {
        // 동작 줄이기 — 다 그려진 숫자가 투명도로 나타난다(웹 fade)
        rolled = true
        withAnimation(TenseigoEase.standard(TenseigoDuration.base)) { shown = true }
        return
      }
      // 조각이 흩날리는 순간 숫자가 1.3배에서 내려앉고 이전 레벨에서 새 레벨로 넘어간다
      try? await Task.sleep(for: .seconds(burstAt))
      guard !Task.isCancelled else { return }
      burst = true
      withAnimation(ts.springs.bouncy) { shown = true }
      withAnimation(TenseigoEase.standard(TenseigoDuration.deliberate)) { rolled = true }
    }
  }
}

private struct Bit {
  var x: CGFloat = 0
  var y: CGFloat = 0
  var opacity: Double = 0
  var scale: CGFloat = TLevelUpStyle.bitFrom
  var rotate: Double = 0
}

/// 레벨 업 값 — 웹과 같다(토큰 없음)
enum TLevelUpStyle {
  static let burstStretch: Double = 1.6 // tokens-only: 웹 LevelUp 조각 시간 deliberate × 1.6
  static let bitFrom: CGFloat = 0.4 // tokens-only: 웹 LevelUp 조각 시작 크기
  static let numberFrom: CGFloat = 1.3 // tokens-only: 웹 LevelUp 숫자 등장 크기(scale 1.3 → 1)
  /// ease.enter(0, 0, 0, 1) — 키프레임 곡선으로 쓰려고 UnitCurve 로 옮긴 같은 곡선
  static let enter = UnitCurve.bezier(startControlPoint: .zero, endControlPoint: .bottomLeading)

  /// i 번째 조각의 출발 늦춤 — instant/8 씩
  nonisolated static func stagger(_ i: Int) -> Double {
    Double(i) * TenseigoDuration.instant / 8 // tokens-only: 웹 LevelUp 조각 늦춤 instant/8
  }
}
