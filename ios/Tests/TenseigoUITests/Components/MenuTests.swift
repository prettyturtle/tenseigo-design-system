import SwiftUI
import Testing
@testable import TenseigoUI

@Suite struct Menu {
  @Test func entriesCarryTheirKind() {
    let delete = TMenuEntry.item(value: "delete", label: "이 기록 지우기", icon: .trash2, danger: true)
    #expect(delete.isDanger && delete.value == "delete" && delete.icon == .trash2)
    #expect(!TMenuEntry.item(value: "save", label: "단어장에 넣기").isDanger)
    if case .separator = TMenuEntry.separator.kind {} else { Issue.record("separator") }
    if case .toggle = TMenuEntry.toggle(value: "r", label: "읽는 법", isOn: .constant(true)).kind {} else { Issue.record("toggle") }
  }

  @Test func japaneseLabelsAreTaggedForVoiceOver() {
    #expect(TMenuEntry.toggle(value: "ja", label: "日本語だけ", lang: "ja", isOn: .constant(false)).labelText.languageIdentifier == "ja")
    #expect(TMenuEntry.item(value: "a", label: "다시 듣기").labelText.languageIdentifier == nil)
  }

  /// 시스템 메뉴는 그림만 그린다 — lucide 아이콘을 템플릿 그림으로 옮기고, 같은 것은 다시 쓴다
  @MainActor @Test func iconsBecomeTemplateImages() {
    let c = TenseigoColors.resolve(.light, .spring, .app)
    let image = MenuIconImage.make(.volume2, scale: 2, color: c.text)
    #expect(image?.renderingMode == .alwaysTemplate)
    #expect(image?.size == CGSize(width: TenseigoIcon.sizeMd, height: TenseigoIcon.sizeMd))
    #expect(MenuIconImage.make(.volume2, scale: 2, color: c.text) === image)
  }
}

@Suite struct MenuSheetFocus {
  /// 시트로 연 메뉴는 VoiceOver 를 고를 수 있는 첫 항목으로 — 선 · 꺼진 항목은 건너뛴다
  @Test func firstActionSkipsSeparatorsAndDisabled() {
    let items: [TMenuEntry] = [.separator, .item(value: "a", label: "가", disabled: true), .item(value: "b", label: "나")]
    #expect(MenuRows.firstAction(items) == 2)
    #expect(MenuRows.firstAction([.separator]) == nil)
  }

  /// 키보드로 연 시트만 키보드 포커스를 옮긴다 — 손가락 · 포인터로 열면 VoiceOver 만(웹 #27)
  @Test func onlyKeyboardOpenMovesKeyboardFocus() {
    #expect(TMenu<EmptyView>.sheetFocus(openedByKeyboard: true) == .item)
    #expect(TMenu<EmptyView>.sheetFocus(openedByKeyboard: false) == .voiceOver)
  }

  /// 열 때 옮길 포커스 — 키보드로 연 메뉴는 키보드 · VoiceOver 둘 다, 손가락으로 연 메뉴와 ActionSheet 는 VoiceOver 만 첫 항목
  @Test func openTargetsPerMode() {
    let items: [TMenuEntry] = [.separator, .item(value: "a", label: "가", disabled: true), .item(value: "b", label: "나")]
    let key = MenuRows.openTargets(.item, items: items)
    #expect(key.voiceOver == 2 && key.keyboard == 2)
    let touch = MenuRows.openTargets(.voiceOver, items: items)
    #expect(touch.voiceOver == 2 && touch.keyboard == nil)
  }

  /// 키보드로 열면 고른 항목으로 — 웹 firstValue 와 같이(꺼진 항목은 고른 값이어도 건너뛴다)
  @Test func keyboardOpenPrefersTheSelectedItem() {
    let items: [TMenuEntry] = [.item(value: "new", label: "새 글"), .item(value: "old", label: "오래된 글"), .item(value: "off", label: "꺼짐", disabled: true)]
    #expect(MenuRows.openTargets(.item, items: items, selectedValue: "old").keyboard == 1)
    #expect(MenuRows.openTargets(.item, items: items, selectedValue: "off").keyboard == 0)
    #expect(MenuRows.openTargets(.item, items: items, selectedValue: "gone").keyboard == 0)
    // 손가락으로 연 메뉴는 예전대로 첫 항목에 VoiceOver
    #expect(MenuRows.openTargets(.voiceOver, items: items, selectedValue: "old").voiceOver == 0)
  }
}

@Suite struct MenuFrozenBranch {
  /// 시트로 연 동안은 화면 폭이 바뀌어도 시트 갈래 — 회전에 사라지지 않게
  @Test func openSheetKeepsItsBranch() {
    #expect(TMenu<EmptyView>.usesSheet(.auto, compact: false, frozen: true))
    #expect(!TMenu<EmptyView>.usesSheet(.auto, compact: true, frozen: false))
    #expect(TMenu<EmptyView>.usesSheet(.auto, compact: true, frozen: nil))
    #expect(!TMenu<EmptyView>.usesSheet(.popover, compact: true, frozen: nil))
  }
}
