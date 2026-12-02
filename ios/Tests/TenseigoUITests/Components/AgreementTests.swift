import Testing
@testable import TenseigoUI

// 기대값은 웹 allRequiredAgreed · masterState · toggleAll 과 같다
@Suite struct Agreement {
  let items = [
    TAgreementItem(id: "terms", label: "이용약관", required: true),
    TAgreementItem(id: "privacy", label: "개인정보 처리방침", required: true),
    TAgreementItem(id: "ads", label: "광고 수신"),
  ]

  @Test func requiredAgreement() {
    #expect(!TAgreement.allRequiredAgreed(items, []))
    #expect(!TAgreement.allRequiredAgreed(items, ["terms", "ads"]))
    #expect(TAgreement.allRequiredAgreed(items, ["privacy", "terms"]))
  }

  @Test func masterIsAllSomeOrNone() {
    #expect(TAgreement.masterState(items, []) == .none)
    #expect(TAgreement.masterState(items, ["ads", "other"]) == .some)
    #expect(TAgreement.masterState(items, ["terms", "privacy", "ads"]) == .all)
  }

  @Test func toggleAllKeepsOutsideIds() {
    #expect(TAgreement.toggleAll(items, ["other", "ads"], on: true) == ["other", "terms", "privacy", "ads"])
    #expect(TAgreement.toggleAll(items, ["other", "ads"], on: false) == ["other"])
  }

  @Test func toggleOneItem() {
    #expect(TAgreement.toggle(["terms"], "ads", on: true) == ["terms", "ads"])
    #expect(TAgreement.toggle(["terms", "ads"], "terms", on: false) == ["ads"])
    #expect(TAgreement.toggle(["terms"], "terms", on: true) == ["terms"])
  }
}
