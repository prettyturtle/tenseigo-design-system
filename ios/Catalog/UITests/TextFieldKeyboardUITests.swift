import XCTest

/// 비밀번호 보기를 눌러도 키보드가 내려가지 않고, 친 글이 이어지는지 — 실기기에서 「내려갔다 올라오며 들썩인다」는 보고가 있었다
/// 화면 키보드가 떠야 하므로 시뮬레이터의 하드웨어 키보드 연결을 끄고 돌린다(ConnectHardwareKeyboard = false)
@MainActor
final class TextFieldKeyboardUITests: XCTestCase {
  func testRevealKeepsTheKeyboardAndTheText() throws {
    let app = XCUIApplication()
    app.launchArguments += ["-mode.language", "ko", "-mode.motion", "device", "-route", "component:TextField"]
    app.launch()
    let field = app.secureTextFields["비밀번호"]
    XCTAssertTrue(field.waitForExistence(timeout: 15), "비밀번호 칸이 없습니다")
    field.tap()
    let keyboard = app.keyboards.firstMatch
    guard keyboard.waitForExistence(timeout: 5) else {
      try noSoftKeyboard()
      return
    }
    field.typeText("abc12")
    let height = keyboard.frame.height

    app.buttons["비밀번호 보기"].tap()
    assertKeyboardStays(keyboard, height: height, "보기")
    app.typeText("3")
    XCTAssertEqual(app.textFields["비밀번호"].value as? String, "abc123", "보기로 바꾼 뒤 친 글이 이어지지 않습니다")

    app.buttons["비밀번호 숨기기"].tap()
    assertKeyboardStays(keyboard, height: height, "숨기기")
    app.typeText("4")
    // 가린 칸은 글자 대신 점으로 읽힌다 — 점 개수로 앞 글이 지워지지 않았는지 본다
    XCTAssertEqual((app.secureTextFields["비밀번호"].value as? String)?.count, 7, "가린 뒤 한 글자를 치자 앞 글이 지워졌습니다")
  }

  /// 칸을 누르지 않고 눈 단추만 누르면 보기만 바뀐다 — 초점이 가서 키보드가 올라오면 안 된다
  func testRevealWithoutEditingOnlyToggles() throws {
    let app = XCUIApplication()
    app.launchArguments += ["-mode.language", "ko", "-mode.motion", "device", "-route", "component:TextField"]
    app.launch()
    XCTAssertTrue(app.secureTextFields["비밀번호"].waitForExistence(timeout: 15), "비밀번호 칸이 없습니다")
    app.buttons["비밀번호 보기"].tap()
    XCTAssertTrue(app.textFields["비밀번호"].waitForExistence(timeout: 2), "보기로 바뀌지 않았습니다")
    let keyboardAfterReveal = app.keyboards.firstMatch.waitForExistence(timeout: 1.5)
    app.buttons["비밀번호 숨기기"].tap()
    XCTAssertTrue(app.secureTextFields["비밀번호"].waitForExistence(timeout: 2), "다시 가려지지 않았습니다")
    let keyboardAfterHide = app.keyboards.firstMatch.exists

    // 하드웨어 키보드가 연결된 시뮬레이터는 화면 키보드가 아예 안 떠 위의 「안 뜸」이 늘 참이다 — 칸을 눌러 뜨는 환경인지 먼저 본다
    app.secureTextFields["비밀번호"].tap()
    guard app.keyboards.firstMatch.waitForExistence(timeout: 5) else {
      try noSoftKeyboard()
      return
    }
    XCTAssertFalse(keyboardAfterReveal, "눈 단추만 눌렀는데(보기) 키보드가 올라왔습니다")
    XCTAssertFalse(keyboardAfterHide, "눈 단추만 눌렀는데(숨기기) 키보드가 올라왔습니다")
  }

  /// 화면 키보드가 안 뜨는 환경 — 내 기계에서는 건너뛰고, CI(환경 변수 CI)에서는 실패로 남겨 조용히 지나가지 않게 한다
  private func noSoftKeyboard() throws {
    let message = "화면 키보드가 뜨지 않았습니다 — 시뮬레이터의 하드웨어 키보드 연결을 끄세요(ConnectHardwareKeyboard = false)"
    if ProcessInfo.processInfo.environment["CI"] != nil {
      XCTFail(message)
      return
    }
    throw XCTSkip(message)
  }

  /// 단추를 누른 뒤 1초 동안 키보드가 한 번도 사라지지 않고 높이도 그대로인지
  private func assertKeyboardStays(_ keyboard: XCUIElement, height: CGFloat, _ step: String) {
    let end = Date().addingTimeInterval(1)
    while Date() < end {
      XCTAssertTrue(keyboard.exists, "\(step) 단추 뒤 키보드가 내려갔습니다")
      XCTAssertEqual(keyboard.frame.height, height, accuracy: 1, "\(step) 단추 뒤 키보드 높이가 바뀌었습니다")
    }
  }
}
