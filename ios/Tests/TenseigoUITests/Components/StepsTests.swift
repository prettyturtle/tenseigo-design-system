import SwiftUI
import Testing
@testable import TenseigoUI

@Suite struct StepsTests {
  @Test func statusFromCurrent() {
    #expect((0..<4).map { TSteps.status(index: $0, current: 1) } == [.complete, .current, .upcoming, .upcoming])
    // steps.count 면 모두 끝냄
    #expect((0..<3).map { TSteps.status(index: $0, current: 3) } == [.complete, .complete, .complete])
  }

  @Test func markerColors() {
    let c = TenseigoColors.resolve(.dark, .summer, .app)
    #expect(TSteps.markerColors(.complete, colors: c) == (c.accentStrong, c.onAccent))
    #expect(TSteps.markerColors(.current, colors: c) == (c.surface, c.accentStrong))
    #expect(TSteps.markerColors(.upcoming, colors: c) == (c.surface2, c.textMuted))
  }

  @Test func readsStateAfterTheLabel() {
    let ui = TenseigoMessages.builtin(.ko).ui
    #expect(TSteps.accessibilityText(label: "목표", status: .complete, messages: ui) == "목표 (끝냄)")
    #expect(TSteps.accessibilityText(label: "수준", status: .current, messages: ui) == "수준 (지금 단계)")
    #expect(TSteps.accessibilityText(label: "시작", status: .upcoming, messages: ui) == "시작")
    #expect(TenseigoMessages.fill(ui.stepBack, ["n": 1, "label": "목표"]) == "1단계 목표로 돌아가기")
  }

  /// 가로 선은 한 줄 — 지금 단계 원까지 차오르고, 범위 밖 값은 끝에서 멈춘다
  @Test func horizontalLineFillsToTheCurrentStep() {
    #expect([0, 1, 2, 3].map { TSteps.fill(current: $0, count: 4) } == [0, 1.0 / 3, 2.0 / 3, 1] as [CGFloat])
    #expect(TSteps.fill(current: 9, count: 4) == 1 && TSteps.fill(current: -1, count: 4) == 0)
    #expect(TSteps.fill(current: 0, count: 1) == 0)
  }
}
