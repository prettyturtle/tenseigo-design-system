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
