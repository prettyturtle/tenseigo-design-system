import SwiftUI
import Testing
@testable import TenseigoUI

@Suite struct Sheet {
  typealias M = SheetModifier<EmptyView, EmptyView>

  @Test func snapPointsSortLowestFirst() {
    #expect(M.sorted([.full, .half, .fraction(0.3), .half]) == [.fraction(0.3), .half, .full])
    #expect(TSheetSnapPoint.fraction(2).ratio == 1 && TSheetSnapPoint.fraction(-1).ratio == 0)
    #expect(TSheetSnapPoint.half.detent == .medium && TSheetSnapPoint.full.detent == .large)
    #expect(M.clamp(5, count: 2) == 1 && M.clamp(-1, count: 2) == 0)
  }

  @Test func closeButtonShowsWhenAsked() {
    #expect(!M.showsClose(false, snapPoints: nil))
    #expect(M.showsClose(true, snapPoints: nil))
    // 멈출 높이가 둘 이상이면 손잡이는 높이를 바꾸므로 닫기(×)를 기본으로
    #expect(M.showsClose(false, snapPoints: [.half, .full]))
    #expect(!M.showsClose(false, snapPoints: [.half]))
  }

  @Test func fitsTheContent() {
    #expect(SheetPanel<EmptyView, EmptyView>.fit(header: 24.2, body: 100, footer: 60) == 185)
  }

  @Test func menuOpensAsSheetOnPhones() {
    typealias T = TMenu<EmptyView>
    #expect(!T.usesSheet(.popover, compact: true))
    #expect(T.usesSheet(.auto, compact: true) && !T.usesSheet(.auto, compact: false))
    #expect(T.usesSheet(.sheet, compact: false))
  }

  /// 실제로 그려 보면 — 메뉴 줄은 최소 44, 설명이 있으면 더 높다
  @MainActor @Test func menuRowsAreAtLeastTouchHigh() {
    func fit(_ v: some View) -> CGSize { UIHostingController(rootView: v).sizeThatFits(in: CGSize(width: 320, height: 500)) }
    let plain = fit(MenuRow(entry: .item(value: "a", label: "다시 듣기", icon: .volume2), marked: false, on: false) {})
    let described = fit(MenuRow(entry: .item(value: "a", label: "링크 복사", icon: .link2, description: "받은 사람은 앱에서 이 장면을 열어요"), marked: false, on: false) {})
    #expect(plain.height == TenseigoSize.touch)
    #expect(described.height > TenseigoSize.touch)
  }
}

@Suite struct SheetHandleCycle {
  /// 손잡이 누름은 다음 높이로 — 마지막 다음은 처음(웹 cycleSnap 과 같은 표)
  @Test func handleCyclesThroughSnapPoints() {
    #expect((0..<3).map { SheetSnapCycle.next($0, count: 3) } == [1, 2, 0])
    #expect((0..<2).map { SheetSnapCycle.next($0, count: 2) } == [1, 0])
    #expect(SheetSnapCycle.next(0, count: 1) == 0)
  }

  /// 이름은 누르면 높아지면 펼치기, 낮아지면 접기
  @Test func handleLabelFollowsTheDirection() {
    let ui = TenseigoMessages.builtin(.ko).ui
    #expect(SheetSnapCycle.label(0, count: 2, ui: ui) == ui.sheetExpand)
    #expect(SheetSnapCycle.label(1, count: 2, ui: ui) == ui.sheetCollapse)
    #expect(SheetSnapCycle.label(1, count: 3, ui: ui) == ui.sheetExpand)
  }

  /// VoiceOver 위 · 아래 쓸기는 한 단계씩, 끝에서 멈춘다
  @Test func adjustableStepsStopAtTheEnds() {
    #expect(SheetSnapCycle.step(1, by: 1, count: 2) == 1)
    #expect(SheetSnapCycle.step(0, by: -1, count: 2) == 0)
    #expect(SheetSnapCycle.step(0, by: 1, count: 3) == 1)
  }
}

@Suite struct SheetWideAndTyping {
  typealias M = SheetModifier<EmptyView, EmptyView>
  typealias P = SheetPanel<EmptyView, EmptyView>

  /// 넓은 화면의 가운데 창은 손잡이가 없으니 닫히는 시트면 닫기(×)
  @Test func wideSheetsShowCloseInsteadOfHandle() {
    #expect(M.showsClose(false, snapPoints: nil, regular: true, dismissible: true))
    #expect(!M.showsClose(false, snapPoints: nil, regular: true, dismissible: false))
    #expect(!M.showsClose(false, snapPoints: nil, regular: false, dismissible: true))
  }

  /// 글을 치는 동안은 높이를 붙잡는다 — 아직 재지 않았으면 잰 값
  @Test func heightHoldsWhileTyping() {
    #expect(P.nextFit(current: 420, measured: 260, editing: true) == 420)
    #expect(P.nextFit(current: 420, measured: 260, editing: false) == 260)
    #expect(P.nextFit(current: 0, measured: 260, editing: true) == 260)
  }

  /// 읽어 주는 이름 — 제목이 먼저, 없으면 label
  @Test func nameIsTitleThenLabel() {
    #expect(P.name(title: "듣기 설정", label: "설정") == "듣기 설정")
    #expect(P.name(title: nil, label: "채점 결과") == "채점 결과")
  }

  /// 넓은 화면이면 행동 목록 · 알림을 팝오버로 — 열 때 고른 모양은 닫힐 때까지
  @Test func actionSheetBecomesPopoverOnWideScreens() {
    #expect(ActionSheetModifier.usesPopover(adapts: true, contained: false, regular: true, frozen: nil))
    #expect(!ActionSheetModifier.usesPopover(adapts: true, contained: true, regular: true, frozen: nil))
    #expect(!ActionSheetModifier.usesPopover(adapts: false, contained: false, regular: true, frozen: nil))
    #expect(!ActionSheetModifier.usesPopover(adapts: true, contained: false, regular: false, frozen: nil))
    #expect(ActionSheetModifier.usesPopover(adapts: true, contained: false, regular: false, frozen: true))
    #expect(!ActionSheetModifier.usesPopover(adapts: true, contained: false, regular: true, frozen: false))
  }
}
