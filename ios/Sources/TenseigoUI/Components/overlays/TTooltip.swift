import SwiftUI

/// 툴팁이 덧붙이는 뜻 — label 은 트리거 이름을 눈으로 보여 줄 뿐(읽지 않음), description 은 덧붙이는 설명으로 읽는다
public enum TTooltipKind: Sendable {
  case label, description
}

/// 툴팁이 뜨는 쪽 — 자리가 모자라도 뒤집지 않는다(아래 참고)
public enum TTooltipPlacement: Sendable {
  case top, bottom
}

extension View {
  /// 짧은 이름표. iPad 포인터를 올리면 시스템 도움말(.help)로, 손가락은 길게 눌러(tooltip.longPress) 말풍선으로 띄우고 손을 뗀 뒤 1.5초 머문다.
  /// 툴팁만이 정보를 얻는 길이 되면 안 된다 — 같은 뜻을 트리거의 읽어 주는 이름에도 준다. 길게 눌러 띄운 누름은 트리거를 누른 것으로 치지 않는다.
  public func tTooltip(_ text: String, kind: TTooltipKind = .label, placement: TTooltipPlacement = .top) -> some View {
    modifier(TooltipModifier(text: text, kind: kind, placement: placement))
  }
}

/// 길게 눌러 툴팁을 띄운 누름이 손을 뗄 때 버튼 누름으로 이어지지 않게 하는 문 — .tTooltip 이 트리거에 넣고, 버튼 부품이 action 첫머리에서 `consume()` 한다
@MainActor final class TenseigoPressGate {
  private(set) var suppressNext = false

  /// 다음 한 번의 버튼 누름을 건너뛰게 한다
  func arm() { suppressNext = true }

  /// 건너뛸 누름이면 true 를 돌려주고 문을 닫는다
  func consume() -> Bool {
    defer { suppressNext = false }
    return suppressNext
  }

  /// 손을 뗐는데 버튼이 누름을 받지 않았으면(손가락이 밖으로 나감) 다음 진짜 누름을 막지 않게 닫는다
  func disarm() { suppressNext = false }
}

extension EnvironmentValues {
  /// 툴팁을 단 트리거 안에서만 있다 — 버튼 부품이 읽는다
  @Entry var tenseigoPressGate: TenseigoPressGate? = nil
}

struct TooltipModifier: ViewModifier {
  let text: String
  let kind: TTooltipKind
  let placement: TTooltipPlacement
  @State private var shown = false
  /// 손을 뗀 횟수 — 바뀔 때마다 머무는 시간을 새로 센다
  @State private var released = 0
  @State private var gate = TenseigoPressGate()
  /// 트리거 기준으로 본 감싼 굴림 칸의 보이는 가로 범위 — 말풍선을 칸 가장자리 안으로 당길 때. 세로 굴림에는 바뀌지 않게 가로만 잰다
  @State private var room: ClosedRange<CGFloat>?
  @State private var bubbleWidth: CGFloat = 0
  @State private var triggerWidth: CGFloat = 0
  @Environment(\.tenseigo) private var ts

  /// 손을 뗀 뒤 머무는 시간 — 계약 값(웹 Tooltip 과 같다)
  static let linger: Double = 1.5 // tokens-only: 계약의 「손 뗀 뒤 1.5초 머묾」(머무는 시간 토큰 없음)
  /// 나타날 때 시작 크기 — 웹 0.96
  static let enterScale: CGFloat = 0.96 // tokens-only: 계약의 「0.96 → 1」(떠오르는 크기 토큰 없음)

  func body(content: Content) -> some View {
    content
      .environment(\.tenseigoPressGate, gate)
      .help(text)
      .modifier(DescriptionHint(text: kind == .description ? text : nil))
      // 트리거 버튼과 함께 인식해 짧은 누름은 그대로 트리거가 받는다. 길게 눌러 띄우면 문을 걸어 손을 뗄 때의 버튼 누름을 건너뛰게 한다(버튼 부품이 consume)
      .gesture(TooltipLongPress(duration: TenseigoComponent.Tooltip.longPress, began: {
        gate.arm()
        if !shown { show() }
      }, ended: { released += 1 }))
      .overlay(alignment: placement == .top ? .top : .bottom) {
        // 대상 가장자리의 높이 0 띠에 말풍선을 붙여 레이아웃 밖으로 내보낸다 — 위면 띠 위로, 아래면 띠 아래로 space.1 떨어져
        // 대상 가운데에 맞추되 감싼 굴림 칸(아이패드 나눈 화면이면 그 칸)의 가장자리 space.3 안으로 당긴다 — 칸 밖으로 나가면 옆 칸에 덮여 가려진다
        // hako-debt: 굴림 칸 밖(고정 막대 등)의 트리거는 당기지 않고, 왼쪽에서 오른쪽으로 쓰는 말만 따져 봤다 — 잦거나 RTL 을 지원하면 창 기준 좌표 · 쓰는 방향으로도 당긴다
        Color.clear.frame(height: 0)
          .overlay(alignment: placement == .top ? .bottom : .top) {
            if shown {
              TooltipBubble(text: text)
                .fixedSize()
                // 폭은 뜬 뒤에 재므로 첫 프레임은 당기지 않은 자리지만 투명도 0 근처라 보이지 않는다(겹 안의 alignmentGuide 는 이 높이 0 띠에서 먹지 않았다)
                .onGeometryChange(for: CGFloat.self) { $0.size.width } action: { bubbleWidth = $0 }
                .offset(x: Self.shift(trigger: triggerWidth, bubble: bubbleWidth, room: room, margin: TenseigoSpace.s3), y: placement == .top ? -TenseigoSpace.s1 : TenseigoSpace.s1)
                .transition(Self.transition(placement: placement, reduceMotion: ts.reduceMotion))
                .accessibilityHidden(kind == .label)
            }
          }
          .allowsHitTesting(false)
      }
      .onGeometryChange(for: TooltipRoom.self) { g in
        TooltipRoom(width: g.size.width, room: g.bounds(of: .scrollView).map { $0.minX...$0.maxX })
      } action: {
        triggerWidth = $0.width
        room = $0.room
      }
      // 말풍선이 뒤 형제 위에 그려지게 트리거를 한 겹 올린다
      // hako-debt: 형제끼리의 z 순서만 올린다 — 부모 칸이 clipShape · ScrollView 로 자르면 말풍선도 잘린다. 잦으면 오버레이 창(전역 층)으로 띄운다
      .zIndex(1)
      .tenseigoHaptic(.selection, trigger: shown) { _, new in new }
      .task(id: released) {
        guard released > 0 else { return }
        // 버튼이 손 뗀 순간의 누름을 받을 틈을 준 뒤 문을 닫는다
        try? await Task.sleep(for: .seconds(TenseigoDuration.fast))
        gate.disarm()
        guard shown else { return }
        try? await Task.sleep(for: .seconds(Self.linger - TenseigoDuration.fast))
        guard !Task.isCancelled else { return }
        withAnimation(TenseigoEase.exit(TenseigoDuration.fast)) { shown = false }
      }
  }

  /// 말풍선을 가로로 옮길 거리 — 대상 가운데에 둔 말풍선이 보이는 영역(트리거 기준 좌표) 가장자리 margin 안에 들게. 영역보다 넓으면 앞쪽에 맞춘다
  nonisolated static func shift(trigger: CGFloat, bubble: CGFloat, room: ClosedRange<CGFloat>?, margin: CGFloat) -> CGFloat {
    guard let room, bubble > 0 else { return 0 }
    let left = (trigger - bubble) / 2
    let minX = room.lowerBound + margin
    let maxX = room.upperBound - margin
    if left + bubble > maxX { return Swift.max(minX, maxX - bubble) - left }
    return Swift.max(0, minX - left)
  }

  private func show() {
    withAnimation(ts.reduceMotion ? TenseigoEase.standard(TenseigoDuration.fast) : ts.springs.snappy) { shown = true }
  }

  /// 앵커 쪽에서 0.96 → 1 로 떠오른다. 동작 줄이기는 투명도만
  static func transition(placement: TTooltipPlacement, reduceMotion: Bool) -> AnyTransition {
    reduceMotion ? .opacity : .scale(scale: enterScale, anchor: placement == .top ? .bottom : .top).combined(with: .opacity)
  }
}

private struct TooltipRoom: Equatable {
  let width: CGFloat
  let room: ClosedRange<CGFloat>?
}

/// 덧붙이는 설명일 때만 hint 를 건다 — 빈 hint 를 걸면 트리거가 이미 가진 hint 를 지운다
private struct DescriptionHint: ViewModifier {
  let text: String?

  func body(content: Content) -> some View {
    if let text { content.accessibilityHint(text) } else { content }
  }
}

/// 길게 누름 — UIKit 인식기로, 인정되면 닿은 손가락을 취소한다(cancelsTouchesInView). 트리거 버튼과 함께 인식해 짧은 누름을 막지 않는다
struct TooltipLongPress: UIGestureRecognizerRepresentable {
  let duration: Double
  let began: () -> Void
  let ended: () -> Void

  func makeUIGestureRecognizer(context: Context) -> UILongPressGestureRecognizer {
    let g = UILongPressGestureRecognizer()
    g.minimumPressDuration = duration
    g.cancelsTouchesInView = true
    g.delegate = context.coordinator
    return g
  }

  func handleUIGestureRecognizerAction(_ recognizer: UILongPressGestureRecognizer, context: Context) {
    switch recognizer.state {
    case .began: began()
    case .ended, .cancelled: ended()
    default: break
    }
  }

  func makeCoordinator(converter: CoordinateSpaceConverter) -> Coordinator { Coordinator() }

  final class Coordinator: NSObject, UIGestureRecognizerDelegate {
    func gestureRecognizer(_: UIGestureRecognizer, shouldRecognizeSimultaneouslyWith _: UIGestureRecognizer) -> Bool { true }
  }
}

/// 먹색 작은 면 — primary 바탕 · onPrimary 글자 · caption 500 · 최대 tooltip.maxWidth
struct TooltipBubble: View {
  let text: String
  @Environment(\.tenseigo) private var ts

  var body: some View {
    let e = ts.elevation[1]
    CappedWidth(max: TenseigoComponent.Tooltip.maxWidth - TenseigoSpace.s3 * 2) {
      Text(text).tenseigoText(ts.type.caption, weight: .medium)
    }
    .foregroundStyle(ts.colors.onPrimary)
    .padding(.horizontal, TenseigoSpace.s3)
    .padding(.vertical, TenseigoSpace.s1)
    .background(ts.colors.primary, in: RoundedRectangle(cornerRadius: TenseigoRadius.sm))
    .shadow(color: .black.opacity(e.opacity), radius: e.blur / 2, y: e.y)
  }
}

/// 내용 폭이 최대를 넘으면 그 폭에서 줄을 바꾸고, 아니면 내용 폭 그대로(웹 w-max · max-w)
struct CappedWidth: Layout {
  let max: CGFloat

  func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize {
    guard let child = subviews.first else { return .zero }
    return Self.size(ideal: child.sizeThatFits(.unspecified), max: max) { child.sizeThatFits(ProposedViewSize(width: $0, height: nil)) }
  }

  func placeSubviews(in bounds: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
    subviews.first?.place(at: bounds.origin, proposal: ProposedViewSize(bounds.size))
  }

  static func size(ideal: CGSize, max: CGFloat, measure: (CGFloat) -> CGSize) -> CGSize {
    ideal.width <= max ? ideal : measure(max)
  }
}
