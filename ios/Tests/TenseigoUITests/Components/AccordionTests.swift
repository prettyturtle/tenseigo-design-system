import SwiftUI
import Testing
@testable import TenseigoUI

@Suite struct AccordionTests {
  @Test func singleKeepsOneOpenAndMultipleAdds() {
    #expect(TAccordion.toggled([], id: "a", type: .single) == ["a"])
    #expect(TAccordion.toggled(["a"], id: "b", type: .single) == ["b"])
    #expect(TAccordion.toggled(["a"], id: "b", type: .multiple) == ["a", "b"])
    // 열린 걸 누르면 닫는다
    #expect(TAccordion.toggled(["a", "b"], id: "a", type: .multiple) == ["b"])
    #expect(TAccordion.toggled(["a"], id: "a", type: .single) == [])
  }

  @Test func paddingPerVariant() {
    #expect(TAccordion.metrics(.divided) == .init(titleX: TenseigoSpace.s1, content: EdgeInsets(top: 0, leading: TenseigoSpace.s1, bottom: TenseigoSpace.s4, trailing: TenseigoSpace.s8)))
    #expect(TAccordion.metrics(.card).titleX == TenseigoSpace.s4)
    // flush 는 내용 여백 없이 가장자리까지
    #expect(TAccordion.metrics(.flush) == .init(titleX: TenseigoSpace.s4, content: EdgeInsets()))
    #expect(TenseigoComponent.Accordion.minHeight == 56)
  }

  /// 열림에 따라 읽어 줄 사전 키를 고른다 — 열림 「펼쳐짐」 · 닫힘 「접힘」, 일본어도 같은 키
  @Test func stateTextFollowsOpen() {
    for language in [TenseigoLanguage.ko, .ja] {
      let ui = TenseigoMessages.builtin(language).ui
      #expect(TAccordion.stateText(open: true, ui) == ui.accordionExpanded)
      #expect(TAccordion.stateText(open: false, ui) == ui.accordionCollapsed)
    }
    #expect(TAccordion.stateText(open: true, TenseigoMessages.builtin(.ko).ui) == "펼쳐짐")
    #expect(TAccordion.stateText(open: false, TenseigoMessages.builtin(.ko).ui) == "접힘")
  }
}
