import SwiftUI

/// 옆으로 끝없이 흐르는 띠 — 후기 · 낱말을 늘어놓는다. 멈춤 버튼으로 멈추고(5초 넘게 움직이는 내용 — WCAG 2.2.2),
/// 동작 줄이기 · 화면 읽기(VoiceOver)면 흐르지 않고 한 벌만 놓여 옆으로 굴려 본다(포커스가 닿은 링크가 흘러가지 않게). 이음매를 메우는 복사본은 읽지 않고 누를 수 없다. 소개 화면용.
public struct TMarquee<Content: View>: View {
  /// start: 앞쪽(왼쪽)으로 흐름 · end: 뒤쪽으로
  public enum Direction: Sendable, CaseIterable {
    case start, end
  }

  private let label: String?
  private let speed: CGFloat
  private let direction: Direction
  private let pauseButton: Bool
  private let content: Content
  /// 한 벌의 폭 · 보이는 칸 폭 — 복사본 수와 한 바퀴 길이를 정한다
  @State private var setWidth: CGFloat = 0
  @State private var viewport: CGFloat = 0
  @State private var paused = false
  /// 멈출 때까지 흐른 거리와, 다시 흐르기 시작한 때 — 멈췄다 이어도 제자리에서 이어 간다
  @State private var travelled: CGFloat = 0
  @State private var since: Date?
  @Environment(\.tenseigo) private var ts
  @Environment(\.accessibilityVoiceOverEnabled) private var voiceOver

  /// `speed` 는 초당 pt(기본 40)
  public init(label: String? = nil, speed: CGFloat = TMarqueeDefaults.speed, direction: Direction = .start, pauseButton: Bool = true, @ViewBuilder content: () -> Content) {
    self.label = label
    self.speed = speed
    self.direction = direction
    self.pauseButton = pauseButton
    self.content = content()
  }

  /// 이음매 없이 덮으려면 한 벌이 몇 번 더 필요한지 — 보이는 폭을 다 채우고 한 벌 더. 웹처럼 첫 벌 포함 24 벌까지
  nonisolated static func copies(set: CGFloat, viewport: CGFloat) -> Int {
    guard set > 0 else { return 0 }
    let need = (viewport / set).rounded(.up) + 1
    return need.isFinite ? Int(Swift.min(need, CGFloat(maxCopies))) : maxCopies
  }

  /// 첫 벌을 뺀 복사본 상한 — 웹 Marquee MAX_COPIES(24) − 1
  nonisolated static var maxCopies: Int { 23 } // tokens-only: 웹 Marquee 의 MAX_COPIES 24 에서 첫 벌을 뺀 수

  /// 지금 밀린 거리(0 ..< 한 벌) — 앞쪽으로 흐르면 왼쪽으로(음수), 뒤쪽이면 오른쪽에서 들어온다
  nonisolated static func offset(travelled: CGFloat, set: CGFloat, direction: Direction) -> CGFloat {
    guard set > 0 else { return 0 }
    let d = travelled.truncatingRemainder(dividingBy: set)
    return direction == .start ? -d : d - set
  }

  private var one: some View {
    HStack(spacing: TenseigoSpace.s6) { content }
      .padding(.trailing, TenseigoSpace.s6)
      .fixedSize()
  }

  public var body: some View {
    HStack(spacing: TenseigoSpace.s2) {
      if still {
        ScrollView(.horizontal) { one }.scrollIndicators(.hidden)
      } else {
        TimelineView(.animation(paused: paused || setWidth == 0)) { context in
          let moved = travelled + (since.map { CGFloat(context.date.timeIntervalSince($0)) * speed } ?? 0)
          HStack(spacing: 0) {
            one.onGeometryChange(for: CGFloat.self) { $0.size.width } action: { setWidth = $0 }
            ForEach(0..<Self.copies(set: setWidth, viewport: viewport), id: \.self) { _ in
              one.accessibilityHidden(true).allowsHitTesting(false)
            }
          }
          .offset(x: Self.offset(travelled: moved, set: setWidth, direction: direction))
          // minWidth 0 — 없으면 내용 폭을 그대로 보고해 보이는 폭이 늘고, 복사본이 다시 늘어나는 고리가 된다
          .frame(minWidth: 0, maxWidth: .infinity, alignment: .leading)
        }
        .clipped()
        .onGeometryChange(for: CGFloat.self) { $0.size.width } action: { viewport = $0 }
        .onAppear { if since == nil, !paused { since = .now } }
      }
      if pauseButton, !still {
        let ui = ts.messages.ui
        TIconButton(paused ? ui.carouselPlay : ui.carouselPause, icon: paused ? .play : .pause, size: .sm) { toggle() }
      }
    }
    .accessibilityElement(children: .contain)
    .modifier(MarqueeName(label: label))
  }

  private var still: Bool { ts.reduceMotion || voiceOver }

  private func toggle() {
    if paused {
      since = .now
    } else if let since {
      travelled += CGFloat(Date.now.timeIntervalSince(since)) * speed
      self.since = nil
    }
    paused.toggle()
  }
}

private struct MarqueeName: ViewModifier {
  let label: String?

  func body(content: Content) -> some View {
    if let label { content.accessibilityLabel(label) } else { content }
  }
}

/// 띠 기본값
public enum TMarqueeDefaults {
  /// 초당 pt — 웹 Marquee 기본 속도
  public static let speed: CGFloat = 40 // tokens-only: 웹 Marquee speed 기본값(초당 px, 속도 토큰 없음)
}
