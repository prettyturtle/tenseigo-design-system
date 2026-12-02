import SwiftUI
import Testing
@testable import TenseigoUI

@Suite struct WizardTests {
  @MainActor @Test func forwardNeedsValidationBackDoesNot() async {
    let fail: @MainActor () async -> Bool = { false }
    let pass: @MainActor () async -> Bool = { true }
    #expect(await !TWizard.canChange(from: 0, to: 1, validate: fail, guard: nil))
    #expect(await TWizard.canChange(from: 0, to: 1, validate: pass, guard: nil))
    // 뒤로는 검사하지 않는다
    #expect(await TWizard.canChange(from: 1, to: 0, validate: fail, guard: nil))
    // guard 는 앞뒤 모두
    #expect(await !TWizard.canChange(from: 1, to: 0, validate: nil, guard: { _, _ in false }))
    #expect(await TWizard.canChange(from: 0, to: 2, validate: nil, guard: { from, to in from == 0 && to == 2 }))
  }

  /// 아래 버튼은 화면 높이를 다 써 버튼이 화면 아래에 붙는다 — 내용 아래 버튼 줄은 내용 높이만
  @Test func bottomActionsFillTheHeight() {
    #expect(TWizard.fillsHeight(.bottom))
    #expect(!TWizard.fillsHeight(.inline))
  }

  @Test func indexStaysInRange() {
    #expect(TWizard.clamped(-1, count: 3) == 0 && TWizard.clamped(5, count: 3) == 2 && TWizard.clamped(1, count: 3) == 1)
    #expect(TWizard.clamped(0, count: 0) == 0)
  }

  @MainActor @Test func announcesProgress() {
    let steps = [TWizardStep(id: "a", label: "목표") { EmptyView() }, TWizardStep(id: "b", label: "생일") { EmptyView() }, TWizardStep(id: "c", label: "확인") { EmptyView() }]
    #expect(TWizard.progressText(index: 1, steps: steps, template: TenseigoMessages.builtin(.ko).ui.wizardProgress) == "3단계 중 2단계, 생일")
    let ui = TenseigoMessages.builtin(.ko).ui
    #expect(ui.wizardBack == "이전" && ui.wizardNext == "다음" && ui.wizardFinish == "완료")
  }
}
