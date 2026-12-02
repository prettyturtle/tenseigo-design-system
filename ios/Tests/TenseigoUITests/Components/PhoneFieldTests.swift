import Testing
@testable import TenseigoUI

// 기대값은 웹 phoneDigits · formatKrPhone · isValidKrPhone · editKrPhone 과 같다
@Suite struct PhoneField {
  @Test func digitsAndFormat() {
    let input = ["01012345678", "021234567", "0212345678", "0311234567", "03112345678", "15881234", "050712345678", "+82 10-1234-5678", "010123456789", "0101"]
    #expect(input.map(TPhoneField.digits) == ["01012345678", "021234567", "0212345678", "0311234567", "03112345678", "15881234", "050712345678", "01012345678", "01012345678", "0101"])
    #expect(input.map(TPhoneField.format) == ["010-1234-5678", "02-123-4567", "02-1234-5678", "031-123-4567", "031-1234-5678", "1588-1234", "0507-1234-5678", "010-1234-5678", "010-1234-5678", "010-1"])
  }

  @Test func validity() {
    let input = ["010-1234-5678", "01112345678", "0212345678", "0311234567", "07012345678", "15881234", "0101234567", "021234"]
    #expect(input.map { TPhoneField.isValid($0) } == [true, true, true, true, true, true, false, false])
    #expect(input.map { TPhoneField.isValid($0, mobileOnly: true) } == [true, true, false, false, false, false, false, false])
  }

  @Test func editKeepsCaretOnDigits() {
    let a = TPhoneField.mask.edit(prevDigits: "0101234567", raw: "010-123-45678", caret: 13)
    #expect(a.digits == "01012345678" && a.formatted == "010-1234-5678" && a.caret == 13)
    // 다 찬 번호에 끼워 친 숫자는 받지 않는다
    let b = TPhoneField.mask.edit(prevDigits: "01012345678", raw: "010-1234-56789", caret: 14)
    #expect(b.digits == "01012345678" && b.formatted == "010-1234-5678" && b.caret == 13)
  }
}

@Suite struct PhoneFieldWidth {
  /// 전각 숫자(일본어 입력기)는 반각으로 — 웹 phoneDigits 와 같다
  @Test func fullWidthDigitsMatchTheWeb() {
    #expect(TPhoneField.digits("０１０－１２３４－５６７８") == "01012345678")
    #expect(TPhoneField.format("０２１２３４５６７") == "02-123-4567")
    #expect(TPhoneField.isValid("０１０１２３４５６７８", mobileOnly: true))
  }

  /// 앞으로 지우기(Delete) — 지운 뒤에도 커서가 제자리. 하이픈만 지우면 뒤 숫자를 지운다
  @Test func forwardDeleteRemovesTheNextDigit() {
    #expect(DigitMask.isForwardDelete(prevCount: 13, rawCount: 12, caretBefore: 3, caretAfter: 3))
    #expect(!DigitMask.isForwardDelete(prevCount: 13, rawCount: 12, caretBefore: 4, caretAfter: 3))
    #expect(!DigitMask.isForwardDelete(prevCount: 13, rawCount: 12, caretBefore: nil, caretAfter: 3))
    // 010-|1234-5678 에서 Delete 로 하이픈을 지우면 1 이 지워진다
    let e = TPhoneField.mask.edit(prevDigits: "01012345678", raw: "0101234-5678", caret: 3, forward: true)
    #expect(e.digits == "0102345678")
  }
}
