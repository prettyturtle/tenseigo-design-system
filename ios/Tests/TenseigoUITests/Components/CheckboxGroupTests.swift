import Testing
@testable import TenseigoUI

// 기대값은 웹 toggleInOrder · checkboxGroupLimit · CheckboxGroup 의 안내 글과 같다
@Suite struct CheckboxGroup {
  let order = ["listen", "speak", "read", "write"]

  @Test func keepsOptionOrderAndUnknownValues() {
    #expect(TCheckboxGroup.toggleInOrder(["read"], "listen", on: true, order: order) == ["listen", "read"])
    #expect(TCheckboxGroup.toggleInOrder(["listen", "read"], "listen", on: false, order: order) == ["read"])
    // 보기에 없는 값은 뒤에 그대로
    #expect(TCheckboxGroup.toggleInOrder(["x", "write"], "speak", on: true, order: order) == ["speak", "write", "x"])
    #expect(TCheckboxGroup.toggleInOrder([], "y", on: true, order: order) == ["y"])
    #expect(TCheckboxGroup.toggleInOrder(["read"], "read", on: true, order: order) == ["read"])
  }

  @Test func limitAgainstMinAndMax() {
    #expect(TCheckboxGroup.limit(count: 3, min: nil, max: 2) == .over)
    #expect(TCheckboxGroup.limit(count: 0, min: 1, max: 2) == .under)
    #expect(TCheckboxGroup.limit(count: 2, min: 1, max: 2) == .full)
    #expect(TCheckboxGroup.limit(count: 1, min: 1, max: 2) == nil)
    #expect(TCheckboxGroup.limit(count: 5, min: nil, max: nil) == nil)
  }

  @Test(arguments: [TenseigoLanguage.ko, .ja])
  func helpAndErrorLikeTheWeb(_ language: TenseigoLanguage) {
    let t = TenseigoMessages.builtin(language).ui
    let maxText = language == .ko ? "최대 2개까지 선택할 수 있어요" : "最大2件まで選択できます"
    let minText = language == .ko ? "1개 이상 선택해 주세요" : "1件以上選択してください"
    // 꽉 참: 안내만(오류 아님) · 넘침: 오류
    #expect(TCheckboxGroup.status(count: 2, min: nil, max: 2, touched: true, invalid: false, help: nil, text: t) == .init(limit: .full, invalid: false, help: maxText))
    #expect(TCheckboxGroup.status(count: 3, min: nil, max: 2, touched: false, invalid: false, help: nil, text: t) == .init(limit: .over, invalid: true, help: maxText))
    // 모자람은 한 번 고른 뒤에만 오류
    #expect(TCheckboxGroup.status(count: 0, min: 1, max: nil, touched: false, invalid: false, help: nil, text: t) == .init(limit: .under, invalid: false, help: nil))
    #expect(TCheckboxGroup.status(count: 0, min: 1, max: nil, touched: true, invalid: false, help: nil, text: t) == .init(limit: .under, invalid: true, help: minText))
    // 부르는 쪽 help · invalid 가 이긴다
    #expect(TCheckboxGroup.status(count: 2, min: nil, max: 2, touched: true, invalid: true, help: "안내", text: t) == .init(limit: .full, invalid: true, help: "안내"))
  }
}
