import Testing
@testable import TenseigoUI

@Suite struct Checkbox {
  @Test func pressTogglesAndIndeterminateTurnsOn() {
    #expect(TCheckbox.next(checked: false, indeterminate: false))
    #expect(!TCheckbox.next(checked: true, indeterminate: false))
    // 일부(―)에서 누르면 켜짐 — 켜져 있어도 끄지 않는다(웹 Checkbox)
    #expect(TCheckbox.next(checked: false, indeterminate: true))
    #expect(TCheckbox.next(checked: true, indeterminate: true))
  }

  @Test func checkDrawsAsAStrokeOrFadesWhenMotionIsReduced() {
    #expect(CheckboxBox.mark(checked: true, reduceMotion: false) == .init(trim: 1, opacity: 1))
    #expect(CheckboxBox.mark(checked: false, reduceMotion: false) == .init(trim: 0, opacity: 0))
    // 동작 줄이기: 획은 늘 다 그은 채로 두고 투명도만
    #expect(CheckboxBox.mark(checked: false, reduceMotion: true) == .init(trim: 1, opacity: 0))
    #expect(CheckboxBox.mark(checked: true, reduceMotion: true) == .init(trim: 1, opacity: 1))
  }

  @Test func boxSizesComeFromTokens() {
    #expect(TenseigoComponent.Checkbox.size == 22 && TenseigoComponent.Checkbox.radius == 6)
    #expect(ChoiceGeometry.ring == 2)
  }
}

@Suite struct CheckboxMixedText {
  @Test func mixedValueIsInBothDictionaries() {
    #expect(TenseigoMessages.builtin(.ko).ui.checkboxMixed == "일부 선택됨")
    #expect(TenseigoMessages.builtin(.ja).ui.checkboxMixed == "一部選択")
  }
}
