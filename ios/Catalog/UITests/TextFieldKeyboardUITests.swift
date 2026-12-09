import UIKit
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

    app.buttons["비밀번호 보기"].firstMatch.tap()
    assertKeyboardStays(keyboard, height: height, "보기")
    app.typeText("3")
    XCTAssertEqual(app.textFields["비밀번호"].value as? String, "abc123", "보기로 바꾼 뒤 친 글이 이어지지 않습니다")

    app.buttons["비밀번호 숨기기"].tap()
    assertKeyboardStays(keyboard, height: height, "숨기기")
    app.typeText("4")
    // 가린 칸은 글자 대신 점으로 읽힌다 — 점 개수로 앞 글이 지워지지 않았는지 본다
    XCTAssertEqual((app.secureTextFields["비밀번호"].value as? String)?.count, 7, "가린 뒤 한 글자를 치자 앞 글이 지워졌습니다")
  }

  /// 반환 키 「다음」이 바깥 .focused 로 다음 칸에 초점을 넘긴다 — 문서 사이트 「다음 칸으로」 예제와 같은 꼴
  func testNextMovesFocusToTheNextField() throws {
    let app = XCUIApplication()
    app.launchArguments += ["-mode.language", "ko", "-mode.motion", "device", "-route", "component:TextField"]
    app.launch()
    let email = app.textFields["로그인 이메일"]
    for _ in 0..<8 where !(email.exists && email.isHittable) { app.swipeUp() }
    XCTAssertTrue(email.waitForExistence(timeout: 5), "로그인 이메일 칸이 없습니다")
    email.tap()
    guard app.keyboards.firstMatch.waitForExistence(timeout: 5) else {
      try noSoftKeyboard()
      return
    }
    email.typeText("haru@example.com\n")
    let pw = app.secureTextFields["로그인 비밀번호"]
    let focused = NSPredicate(format: "hasKeyboardFocus == true")
    let moved = XCTWaiter.wait(for: [expectation(for: focused, evaluatedWith: pw)], timeout: 3) == .completed
    if !moved {
      // 어디로 갔는지 남긴다 — 이메일 칸에 남았는지, 키보드가 내려갔는지
      let shot = XCTAttachment(screenshot: app.screenshot())
      shot.lifetime = .keepAlways
      add(shot)
      print("다음 칸 진단: 키보드 \(app.keyboards.firstMatch.exists) · 이메일 초점 \((email.value(forKey: "hasKeyboardFocus") as? Bool) ?? false) · 이메일 값 \(email.value ?? "")")
    }
    XCTAssertTrue(moved, "「다음」을 눌러도 비밀번호 칸으로 초점이 넘어가지 않습니다")
  }

  /// 칸을 누르지 않고 눈 단추만 누르면 보기만 바뀐다 — 초점이 가서 키보드가 올라오면 안 된다
  func testRevealWithoutEditingOnlyToggles() throws {
    let app = XCUIApplication()
    app.launchArguments += ["-mode.language", "ko", "-mode.motion", "device", "-route", "component:TextField"]
    app.launch()
    XCTAssertTrue(app.secureTextFields["비밀번호"].waitForExistence(timeout: 15), "비밀번호 칸이 없습니다")
    app.buttons["비밀번호 보기"].firstMatch.tap()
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

  /// 키보드 위 아래 버튼 — 마법사의 「아래 버튼」 화면에서 이름 칸에 초점을 주면 TBottomCTA 단추와 키보드 사이에 space.3(12) 이상
  func testBottomButtonKeepsAGapAboveTheKeyboard() throws {
    let app = XCUIApplication()
    app.launchArguments += ["-mode.language", "ko", "-mode.motion", "device", "-route", "component:Wizard"]
    app.launch()
    let open = app.buttons.matching(NSPredicate(format: "label BEGINSWITH %@", "화면으로 열기")).firstMatch
    XCTAssertTrue(open.waitForExistence(timeout: 15), "「화면으로 열기」가 없습니다")
    for _ in 0..<6 where !open.isHittable { app.swipeUp() }
    open.tap()
    let field = app.textFields["이름"].firstMatch
    XCTAssertTrue(field.waitForExistence(timeout: 5), "이름 칸이 없습니다")
    field.tap()
    let keyboard = app.keyboards.firstMatch
    guard keyboard.waitForExistence(timeout: 5) else {
      try noSoftKeyboard()
      return
    }
    // 키보드가 다 올라온 뒤에 잰다
    let next = app.buttons["다음"].firstMatch
    XCTAssertTrue(next.waitForExistence(timeout: 2), "다음 단추가 없습니다")
    _ = XCTWaiter().wait(for: [XCTestExpectation(description: "키보드가 다 올라옴")], timeout: 1)
    XCTAssertLessThanOrEqual(next.frame.maxY, keyboard.frame.minY - 12, "아래 버튼이 키보드에 붙었습니다 — 키보드 위 여백은 space.3(12) 이상이어야 합니다")
  }

  /// 입력 중 빈 곳(절 설명 글)을 누르면 키보드가 내려간다 — `.tenseigo` 의 바깥 누름 내림(기본 켜짐)
  func testTapOutsideDismissesTheKeyboard() throws {
    let app = XCUIApplication()
    app.launchArguments += ["-mode.language", "ko", "-mode.motion", "device", "-route", "component:TextField"]
    app.launch()
    let field = app.textFields["이름"].firstMatch
    XCTAssertTrue(field.waitForExistence(timeout: 15), "이름 칸이 없습니다")
    field.tap()
    let keyboard = app.keyboards.firstMatch
    guard keyboard.waitForExistence(timeout: 5) else {
      try noSoftKeyboard()
      return
    }
    app.staticTexts["조합이 끝난 값으로만 검사합니다. 두 글자보다 짧으면 오류로 바뀌고 한 번 흔들립니다."].tap()
    let gone = expectation(for: NSPredicate(format: "exists == false"), evaluatedWith: keyboard)
    XCTAssertEqual(XCTWaiter().wait(for: [gone], timeout: 3), .completed, "입력 중 빈 곳을 눌렀는데 키보드가 내려가지 않았습니다")
  }

  /// 입력 중 칸 밖 단추를 누르면 키보드가 내려가고 단추도 눌린다 — 인식기가 터치를 가로채지 않는다(마법사 아래 버튼 「다음」)
  func testTapOnAButtonDismissesTheKeyboardAndRunsIt() throws {
    let app = XCUIApplication()
    app.launchArguments += ["-mode.language", "ko", "-mode.motion", "device", "-route", "component:Wizard"]
    app.launch()
    let open = app.buttons.matching(NSPredicate(format: "label BEGINSWITH %@", "화면으로 열기")).firstMatch
    XCTAssertTrue(open.waitForExistence(timeout: 15), "「화면으로 열기」가 없습니다")
    for _ in 0..<6 where !open.isHittable { app.swipeUp() }
    open.tap()
    let field = app.textFields["이름"].firstMatch
    XCTAssertTrue(field.waitForExistence(timeout: 5), "이름 칸이 없습니다")
    field.tap()
    let keyboard = app.keyboards.firstMatch
    guard keyboard.waitForExistence(timeout: 5) else {
      try noSoftKeyboard()
      return
    }
    field.typeText("Sakura")
    app.buttons["다음"].firstMatch.tap()
    XCTAssertTrue(app.staticTexts["Sakura 님으로 시작합니다."].waitForExistence(timeout: 3), "다음 단추가 눌리지 않았습니다")
    let gone = expectation(for: NSPredicate(format: "exists == false"), evaluatedWith: keyboard)
    XCTAssertEqual(XCTWaiter().wait(for: [gone], timeout: 3), .completed, "입력 중 단추를 눌렀는데 키보드가 내려가지 않았습니다")
  }

  /// 지우기(×) 단추는 키보드 유지 구역 — 글만 지우고 키보드는 그대로, 이어서 칠 수 있다
  func testClearKeepsTheKeyboard() throws {
    let app = XCUIApplication()
    app.launchArguments += ["-mode.language", "ko", "-mode.motion", "device", "-route", "component:TextField"]
    app.launch()
    let field = app.textFields["이름"].firstMatch
    XCTAssertTrue(field.waitForExistence(timeout: 15), "이름 칸이 없습니다")
    field.tap()
    let keyboard = app.keyboards.firstMatch
    guard keyboard.waitForExistence(timeout: 5) else {
      try noSoftKeyboard()
      return
    }
    field.typeText("ab")
    let height = keyboard.frame.height
    let clear = app.buttons["이름 지우기"].firstMatch
    XCTAssertTrue(clear.waitForExistence(timeout: 2), "지우기 단추가 없습니다")
    clear.tap()
    assertKeyboardStays(keyboard, height: height, "지우기")
    // 빈 칸의 value 는 자리표시를 돌려준다
    let value = field.value as? String ?? ""
    XCTAssertTrue(value.isEmpty || value == field.placeholderValue, "지우기 뒤에 글이 남았습니다: \(value)")
    app.typeText("c")
    // 오류 상태인 칸은 값 뒤에 「, 오류」를 붙여 읽는다(F13) — 친 글만 본다
    XCTAssertEqual((field.value as? String)?.components(separatedBy: ", ").first, "c", "지우기 뒤 친 글이 칸에 들어가지 않습니다")
  }

  /// 시트 안 칸을 편집하다 시트의 빈 곳(설명 글)을 누르면 키보드가 내려간다 — 시트 아래 화면의 유지 구역이 시트 위 누름을 막지 않는다
  func testTapInsideASheetDismissesTheKeyboard() throws {
    let app = XCUIApplication()
    app.launchArguments += ["-mode.language", "ko", "-mode.motion", "device", "-route", "component:Sheet"]
    app.launch()
    let open = app.buttons["의견 남기기"].firstMatch
    XCTAssertTrue(open.waitForExistence(timeout: 15), "「의견 남기기」가 없습니다")
    for _ in 0..<6 where !open.isHittable { app.swipeUp() }
    open.tap()
    let field = app.textFields["의견"].firstMatch
    XCTAssertTrue(field.waitForExistence(timeout: 5), "시트의 의견 칸이 없습니다")
    field.tap()
    let keyboard = app.keyboards.firstMatch
    guard keyboard.waitForExistence(timeout: 5) else {
      try noSoftKeyboard()
      return
    }
    app.staticTexts["이 장면에서 어려웠던 점을 남겨 주세요."].tap()
    let gone = expectation(for: NSPredicate(format: "exists == false"), evaluatedWith: keyboard)
    XCTAssertEqual(XCTWaiter().wait(for: [gone], timeout: 3), .completed, "시트의 빈 곳을 눌렀는데 키보드가 내려가지 않았습니다")
    XCTAssertTrue(field.exists, "빈 곳을 누르자 시트가 닫혔습니다")
  }

  /// 칸을 길게 눌러 붙여넣기 — 편집 메뉴를 누른 건 바깥 누름이 아니다(글이 들어가고 키보드는 그대로)
  func testLongPressPasteKeepsTheKeyboard() throws {
    UIPasteboard.general.string = "사쿠라"
    let app = XCUIApplication()
    app.launchArguments += ["-mode.language", "ko", "-mode.motion", "device", "-route", "component:TextField"]
    app.launch()
    let field = app.textFields["이름"].firstMatch
    XCTAssertTrue(field.waitForExistence(timeout: 15), "이름 칸이 없습니다")
    field.tap()
    let keyboard = app.keyboards.firstMatch
    guard keyboard.waitForExistence(timeout: 5) else {
      try noSoftKeyboard()
      return
    }
    let height = keyboard.frame.height
    field.press(forDuration: 1)
    // 편집 메뉴 글은 기기 언어를 따른다
    let label = NSPredicate(format: "label IN %@", ["Paste", "붙여넣기"])
    let item = app.menuItems.matching(label).firstMatch.waitForExistence(timeout: 3)
      ? app.menuItems.matching(label).firstMatch
      : app.buttons.matching(label).firstMatch
    XCTAssertTrue(item.waitForExistence(timeout: 2), "편집 메뉴에 붙여넣기가 없습니다")
    item.tap()
    allowPasteIfAsked(app)
    assertKeyboardStays(keyboard, height: height, "붙여넣기")
    XCTAssertEqual(field.value as? String, "사쿠라", "붙여넣은 글이 칸에 들어가지 않았습니다")
  }

  /// 「붙여넣기 허용」 경고가 뜨면 허용 — 앱이 아니라 시스템이 띄우므로 앱과 SpringBoard 둘 다 본다
  private func allowPasteIfAsked(_ app: XCUIApplication) {
    let allow = NSPredicate(format: "label IN %@", ["Allow Paste", "붙여넣기 허용"])
    for host in [app, XCUIApplication(bundleIdentifier: "com.apple.springboard")] {
      let button = host.alerts.buttons.matching(allow).firstMatch
      if button.waitForExistence(timeout: 1) {
        button.tap()
        return
      }
    }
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

  /// 자리표시를 주지 않은 칸은 비어 보여야 한다 — SwiftUI 는 prompt 가 없으면 이름을 자리표시로 그린다(인증 번호 첫 칸 위에 「인증 번호」가 겹친 결함)
  func testFieldsWithoutPlaceholderShowNothing() throws {
    let app = XCUIApplication()
    app.launchArguments += ["-mode.language", "ko", "-route", "component:TextField"]
    app.launch()
    XCTAssertTrue(app.secureTextFields["비밀번호"].waitForExistence(timeout: 15), "TextField 페이지가 열리지 않았습니다")
    for name in ["로마자로 답하기", "인증 번호", "사업자 번호", "보낼 금액"] {
      let field = app.textFields[name]
      for _ in 0..<8 where !field.isHittable { app.swipeUp() }
      XCTAssertTrue(field.exists, "\(name) 칸이 없습니다")
      XCTAssertEqual(field.placeholderValue ?? "", "", "\(name) 칸에 이름이 자리표시로 그려졌습니다")
      if name == "인증 번호", let dir = ProcessInfo.processInfo.environment["SHOT_DIR"] {
        try? XCUIScreen.main.screenshot().pngRepresentation.write(to: URL(fileURLWithPath: dir).appendingPathComponent("code-field.png"))
      }
    }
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
