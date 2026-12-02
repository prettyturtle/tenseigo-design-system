import Testing
@testable import TenseigoUI

// 기대값은 웹 Result 의 looks · defaults 와 같다
@Suite struct Result {
  @Test func looksPerVariant() {
    #expect(TResult.Variant.allCases.map { TResult.look($0).icon.name } == [.circleCheck, .circleAlert, .searchX, .lock, .partyPopper])
    #expect(TResult.Variant.allCases.map { TResult.look($0).tone } == [.success, .danger, .neutral, .neutral, .accent])
  }

  @Test(arguments: [TenseigoLanguage.ko, .ja])
  func defaultTextsFromTheDictionary(_ language: TenseigoLanguage) {
    let ui = TenseigoMessages.builtin(language).ui
    #expect(TResult.texts(.success, title: nil, description: nil, ui: ui) == (ui.resultSuccess, nil))
    #expect(TResult.texts(.error, title: nil, description: nil, ui: ui) == (ui.resultError, ui.resultErrorDescription))
    #expect(TResult.texts(.forbidden, title: nil, description: nil, ui: ui) == (ui.resultForbidden, ui.resultForbiddenDescription))
    // 제목을 직접 주면 기본 설명은 붙지 않는다
    #expect(TResult.texts(.error, title: "저장하지 못했어요", description: nil, ui: ui) == ("저장하지 못했어요", nil))
    #expect(TResult.texts(.notFound, title: nil, description: "주소를 확인해 주세요.", ui: ui) == (ui.resultNotFound, "주소를 확인해 주세요."))
  }

  @Test func koreanDefaultsMatchTheWeb() {
    let ui = TenseigoMessages.builtin(.ko).ui
    #expect(ui.resultSuccess == "완료했어요" && ui.resultError == "화면을 불러오지 못했어요")
  }
}
