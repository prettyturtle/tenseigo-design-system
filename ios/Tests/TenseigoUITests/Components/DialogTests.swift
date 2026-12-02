import SwiftUI
import Testing
@testable import TenseigoUI

@Suite struct Dialog {
  @Test func variantTableMatchesTheWeb() {
    // 바깥 눌러 닫기 — 알림 · 확인 · 축하만
    #expect(TDialogVariant.allCases.filter(DialogSpec.closesOnOutside) == [.alert, .confirm, .celebration])
    #expect(TDialogVariant.allCases.filter { DialogSpec.layout($0) == .column } == [.stacked])
    #expect(DialogSpec.initialFocus(.danger) == .cancel && DialogSpec.initialFocus(.input) == .field && DialogSpec.initialFocus(.confirm) == .confirm)
  }

  @Test func cancelGoesLeftInRowsAndLastInColumns() {
    let ok = TDialogAction(value: "ok", label: "확인", role: .confirm)
    let cancel = TDialogAction(value: "cancel", label: "취소", role: .cancel)
    let other = TDialogAction(value: "discard", label: "저장 안 하고 나가기")
    #expect(DialogSpec.ordered([ok, cancel], layout: .row).map(\.value) == ["cancel", "ok"])
    #expect(DialogSpec.ordered([cancel, ok, other], layout: .column).map(\.value) == ["ok", "discard", "cancel"])
  }

  @Test func buttonLooksFollowTheRole() {
    #expect(DialogSpec.buttonVariant(.confirm, layout: .row) == .primary)
    #expect(DialogSpec.buttonVariant(.destructive, layout: .row) == .danger)
    #expect(DialogSpec.buttonVariant(.cancel, layout: .row) == .secondary)
    #expect(DialogSpec.buttonVariant(.cancel, layout: .column) == .ghost)
    #expect(DialogSpec.buttonVariant(nil, layout: .column) == .secondary)
  }

  @Test func defaultButtonsUseTheDictionary() {
    let ui = TenseigoMessages.builtin(.ko).ui
    #expect(DialogSpec.defaults(.alert, ui).map(\.label) == [ui.ok])
    #expect(DialogSpec.defaults(.danger, ui).map(\.label) == [ui.cancel, ui.delete])
    #expect(DialogSpec.defaults(.danger, ui).last?.role == .destructive)
    #expect(DialogSpec.defaults(.input, ui).map(\.label) == [ui.cancel, ui.save])
    #expect(DialogSpec.defaults(.celebration, ui).map(\.label) == [ui.continue])
  }

  @Test func firstFocusKeepsDangerSafe() {
    let list = DialogSpec.ordered(DialogSpec.defaults(.danger, TenseigoMessages.builtin(.ko).ui), layout: .row)
    #expect(DialogSurface<EmptyView>.firstFocus(list, variant: .danger) == "cancel")
    #expect(DialogSurface<EmptyView>.firstFocus(list, variant: .confirm) == "confirm")
    #expect(DialogSurface<EmptyView>.firstFocus(list, variant: .input) == nil)
  }

  @Test func cardRisesFromBelowAndShrinksAway() {
    typealias S = DialogSurface<EmptyView>
    #expect(S.card(.hidden, reduceMotion: false) == .init(scale: 0.94, offsetY: TenseigoSpace.s2, opacity: 0))
    #expect(S.card(.shown, reduceMotion: false) == .init(scale: 1, offsetY: 0, opacity: 1))
    #expect(S.card(.leaving, reduceMotion: false) == .init(scale: 0.97, offsetY: 0, opacity: 0))
    // 동작 줄이기 — 투명도만
    #expect(S.card(.hidden, reduceMotion: true) == .init(scale: 1, offsetY: 0, opacity: 0))
    #expect(S.nudgeScale == 1.025 && S.nudgeOpacity == 0.7)
  }
}

@Suite struct DialogTransitions {
  typealias M = DialogModifier<EmptyView>

  /// 열고 닫는 전이 — 사라지는 중에 다시 열면 덮개를 그대로 두고 카드만 되돌린다
  @Test func reopeningWhileLeavingKeepsTheCover() {
    #expect(M.step(open: true, covered: false, phase: .hidden) == .cover)
    #expect(M.step(open: true, covered: true, phase: .shown) == .none)
    #expect(M.step(open: true, covered: true, phase: .leaving) == .reshow)
    #expect(M.step(open: false, covered: true, phase: .shown) == .leave)
    #expect(M.step(open: false, covered: true, phase: .leaving) == .none)
    #expect(M.step(open: false, covered: false, phase: .hidden) == .none)
  }

  /// 사라지는 움직임이 끝났을 때 다시 열려 있으면 덮개를 내리지 않고 onClosed 도 부르지 않는다
  @Test func closeFinishesOnlyWhenStillClosed() {
    #expect(M.finishesClose(isPresented: false))
    #expect(!M.finishesClose(isPresented: true))
  }
}

@Suite struct DialogKeyboardAndLayout {
  typealias S = DialogSurface<EmptyView>

  /// 하드웨어 Return — 확인 단추, 위험 변형은 취소(실수로 지우지 않게). 입력 변형은 입력칸이 Return 을 받으므로 단추에 걸지 않는다(두 번 저장 방지)
  @Test func returnKeyPressesTheSafeDefault() {
    let ui = TenseigoMessages.builtin(.ko).ui
    func list(_ v: TDialogVariant) -> [TDialogAction] { DialogSpec.ordered(DialogSpec.defaults(v, ui), layout: DialogSpec.layout(v)) }
    #expect(S.defaultAction(list(.confirm), variant: .confirm) == "confirm")
    #expect(S.defaultAction(list(.danger), variant: .danger) == "cancel")
    #expect(S.defaultAction(list(.input), variant: .input) == nil)
    #expect(S.defaultAction(list(.alert), variant: .alert) == "confirm")
  }

  /// 단추 줄 — 제 폭 합이 들어가면 한 줄, 아니면 세로로 쌓는다(ViewThatFits(in: .horizontal) 와 같은 판정)
  @Test func actionsStayInARowWhileTheyFit() {
    #expect(DialogActionsLayout.fitsRow([100, 100], spacing: 8, available: 208))
    #expect(!DialogActionsLayout.fitsRow([100, 100], spacing: 8, available: 207))
    #expect(DialogActionsLayout.fitsRow([120], spacing: 8, available: 120))
  }

  /// 입력 변형의 첫 포커스는 먼저 물은 칸 하나만
  @MainActor @Test func onlyTheFirstFieldTakesFocus() {
    let input = TenseigoDialogInput()
    #expect(input.claimFirstFocus())
    #expect(!input.claimFirstFocus())
  }
}
