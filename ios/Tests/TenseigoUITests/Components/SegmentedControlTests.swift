import SwiftUI
import Testing
@testable import TenseigoUI

@Suite struct SegmentedControl {
  let options = [TSegmentOption(value: "a", label: "가", disabled: true), TSegmentOption(value: "b", label: "나"), TSegmentOption(value: "c", label: "다")]

  @Test func defaultsToTheFirstEnabledOption() {
    #expect(TSegmentedControl.defaultValue(options) == "b")
    #expect(TSegmentedControl.defaultValue([TSegmentOption(value: 1, label: "1", disabled: true)]) == 1)
    #expect(TSegmentedControl<String>.defaultValue([]) == nil)
  }

  @Test func unknownValueSelectsTheFirstSegment() {
    #expect(TSegmentedControl.selectedIndex(of: "c", in: options) == 2)
    #expect(TSegmentedControl.selectedIndex(of: "zz", in: options) == 0)
  }

  @Test func sizesComeFromTokens() {
    #expect(TSegmentedControl<String>.minHeight(.md) == 30 && TSegmentedControl<String>.minHeight(.lg) == 36)
    // 옆 여백 md 12 · lg 16 = space.1 + 줄어드는 몫
    #expect(TSegmentedControl<String>.sidePadding(.md) + TenseigoSpace.s1 == 12)
    #expect(TSegmentedControl<String>.sidePadding(.lg) + TenseigoSpace.s1 == 16)
  }

  @Test func columnsShareTheWidestOrTheGivenWidth() {
    // 넓이를 안 주면 가장 넓은 칸
    #expect(EqualColumns.columnWidth(proposed: nil, ideals: [40, 90, 60], block: false) == 90)
    // 넓으면 그대로, 좁으면 나눠 쓴다(글이 줄을 바꾼다)
    #expect(EqualColumns.columnWidth(proposed: 600, ideals: [40, 90, 60], block: false) == 90)
    #expect(EqualColumns.columnWidth(proposed: 150, ideals: [40, 90, 60], block: false) == 50)
    // block 은 늘 주어진 넓이를 채운다
    #expect(EqualColumns.columnWidth(proposed: 600, ideals: [40, 90, 60], block: true) == 200)
    #expect(EqualColumns.columnWidth(proposed: 100, ideals: [], block: true) == 0)
  }

  /// 실제로 그려 보면 — 칸은 같은 너비, 좁으면 줄을 바꿔 높아진다
  @MainActor @Test func narrowWidthWrapsInsteadOfClipping() {
    let host = UIHostingController(rootView: TSegmentedControl("글자 표시", options: [TSegmentOption(value: 1, label: "히라가나"), TSegmentOption(value: 2, label: "한자+후리가나 함께 보기")], size: .lg, block: true))
    let wide = host.sizeThatFits(in: CGSize(width: 600, height: 500))
    let narrow = host.sizeThatFits(in: CGSize(width: 160, height: 500))
    #expect(wide.height == TenseigoComponent.Segmented.heightLg + TenseigoComponent.Segmented.padding * 2)
    #expect(wide.width == 600)
    #expect(narrow.width == 160 && narrow.height > wide.height)
  }
}

@Suite struct SegmentedControlKeys {
  let options = [TSegmentOption(value: "a", label: "가", disabled: true), TSegmentOption(value: "b", label: "나"), TSegmentOption(value: "c", label: "다")]

  /// 화살표는 다음 · 앞 활성 칸으로, 꺼진 칸은 건너뛰고 끝에서 처음으로 돈다
  @Test func arrowKeysPickTheNextEnabledSegment() {
    #expect(TSegmentedControl.keyTarget(.rightArrow, current: 1, options: options) == 2)
    #expect(TSegmentedControl.keyTarget(.rightArrow, current: 2, options: options) == 1)
    #expect(TSegmentedControl.keyTarget(.leftArrow, current: 1, options: options) == 2)
    #expect(TSegmentedControl.keyTarget(.downArrow, current: 1, options: options) == 2)
    #expect(TSegmentedControl.keyTarget(.return, current: 1, options: options) == nil)
  }
}
