import Foundation
import Testing
@testable import TenseigoUI

@Suite struct ChecklistTests {
  @Test func progressCountsDone() {
    let items = [TChecklistItem(id: "a", label: "검사 통과", done: true), TChecklistItem(id: "b", label: "음성"), TChecklistItem(id: "c", label: "공개일", done: true)]
    #expect(TChecklistRules.progress(items) == (2, 3))
    #expect(TChecklistRules.progress([]) == (0, 0))
  }

  @Test func readOnlyRowsReadTheirState() {
    let ui = TenseigoMessages.builtin(.ko).ui
    #expect(TChecklistRules.accessibilityText(TChecklistItem(id: "a", label: "검사 통과", done: true), messages: ui) == "검사 통과 (끝냄)")
    #expect(TChecklistRules.accessibilityText(TChecklistItem(id: "b", label: "음성", description: "12개 중 11개"), messages: ui) == "음성 (아직 안 함), 12개 중 11개")
    #expect(TenseigoMessages.fill(ui.checklistProgressOf, ["done": 2, "total": 3]) == "3개 중 2개 끝냄")
  }
}

@Suite struct ChecklistLinks {
  /// 글로 받은 주소는 걸러 http · https · mailto 만 링크로
  @Test func stringHrefIsFiltered() {
    #expect(TChecklistItem(id: "a", label: "가", untrustedHref: "https://tenseigo.app/guide").href?.host() == "tenseigo.app")
    #expect(TChecklistItem(id: "b", label: "나", untrustedHref: "javascript:alert(1)").href == nil)
    #expect(TChecklistItem(id: "c", label: "다", untrustedHref: "myapp://pay").href == nil)
  }
}
