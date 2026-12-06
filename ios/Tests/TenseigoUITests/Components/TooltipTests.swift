import SwiftUI
import Testing
@testable import TenseigoUI

@Suite struct Tooltip {
  @Test func bubbleWrapsOnlyPastTheMaxWidth() {
    // 짧으면 내용 폭 그대로, 길면 최대 폭에서 줄을 바꾼다
    #expect(CappedWidth.size(ideal: CGSize(width: 80, height: 18), max: 216) { _ in .zero } == CGSize(width: 80, height: 18))
    #expect(CappedWidth.size(ideal: CGSize(width: 400, height: 18), max: 216) { CGSize(width: $0, height: 36) } == CGSize(width: 216, height: 36))
  }

  @Test func timingComesFromTokensAndTheContract() {
    #expect(TenseigoComponent.Tooltip.longPress == 0.5 && TenseigoComponent.Tooltip.maxWidth == 240)
    #expect(TooltipModifier.linger == 1.5 && TooltipModifier.enterScale == 0.96)
  }

  /// 길게 눌러 띄운 누름은 한 번만 건너뛴다 — 손을 뗀 뒤 버튼이 받지 않았으면 문을 닫아 다음 누름을 막지 않는다
  @MainActor @Test func pressGateSkipsOnlyOnce() {
    let gate = TenseigoPressGate()
    #expect(!gate.consume())
    gate.arm()
    #expect(gate.consume() && !gate.consume())
    gate.arm()
    gate.disarm()
    #expect(!gate.consume())
  }

  /// 실제로 그려 보면 — 툴팁을 달아도 대상 크기는 그대로(말풍선은 레이아웃 밖)
  @MainActor @Test func tooltipKeepsTheTargetSize() {
    func fit(_ v: some View) -> CGSize { UIHostingController(rootView: v).sizeThatFits(in: CGSize(width: 300, height: 300)) }
    let target = Color.red.frame(width: 44, height: 44)
    #expect(fit(target.tTooltip("천천히 듣기")) == fit(target))
  }

  // 말풍선은 감싼 굴림 칸의 가장자리 space.3 안으로 당긴다(계약) — 나눈 화면에서 칸 밖으로 나가면 옆 칸에 덮인다
  @Test func bubbleStaysInsideTheScrollArea() {
    let m = TenseigoSpace.s3
    // 칸 왼쪽 끝의 44 트리거(칸 안 x 16), 200 폭 말풍선 — 가운데면 왼쪽으로 -78 나가니 칸 왼끝 + 12 까지 민다
    #expect(TooltipModifier.shift(trigger: 44, bubble: 200, room: -16...384, margin: m) == -16 + m + 78)
    // 오른쪽 끝이면 왼쪽으로 당긴다
    #expect(TooltipModifier.shift(trigger: 44, bubble: 200, room: -340...60, margin: m) == (60 - m - 200) + 78)
    // 넉넉하면 그대로, 굴림 칸 밖이거나 아직 재지 않았으면 그대로
    #expect(TooltipModifier.shift(trigger: 44, bubble: 200, room: -200...200, margin: m) == 0)
    #expect(TooltipModifier.shift(trigger: 44, bubble: 200, room: nil, margin: m) == 0)
    #expect(TooltipModifier.shift(trigger: 44, bubble: 0, room: -16...384, margin: m) == 0)
    // 칸보다 넓으면 앞쪽에 맞춘다
    #expect(TooltipModifier.shift(trigger: 44, bubble: 500, room: -16...384, margin: m) == -16 + m + 228)
    // 칸보다 넓고 트리거가 뒤쪽 끝이어도 앞쪽에 맞춘다
    #expect(TooltipModifier.shift(trigger: 44, bubble: 500, room: -340...60, margin: m) == -340 + m + 228)
  }
}
