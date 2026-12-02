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
}
