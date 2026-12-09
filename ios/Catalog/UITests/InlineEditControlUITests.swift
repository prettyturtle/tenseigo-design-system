import XCTest

/// 밖에서 열고 닫기(isEditing) — 앱이 열면 칸에 포커스와 글자 전체 선택, 앱이 닫으면 저장 없이 닫고 알리지 않는다
@MainActor
final class InlineEditControlUITests: XCTestCase {
  func testAppOpensWithEverythingSelectedAndClosesWithoutSaving() throws {
    let app = XCUIApplication()
    app.launchArguments += ["-mode.language", "ko", "-mode.motion", "device", "-route", "component:InlineEdit"]
    app.launch()
    let open = app.buttons["수정"].firstMatch
    XCTAssertTrue(open.waitForExistence(timeout: 15), "「수정」이 없습니다")
    // 화면 키보드가 올라와도 아래 「닫기」가 가리지 않게 절을 화면 위쪽으로 올린다
    let height = app.windows.firstMatch.frame.height
    for _ in 0..<8 where !(open.isHittable && open.frame.minY < height / 3) { app.swipeUp() }
    let notice = app.staticTexts["마지막 알림: 없음"]
    XCTAssertTrue(notice.exists, "마지막 알림 글이 없습니다")

    open.tap()
    let field = app.textFields["장면 이름"]
    XCTAssertTrue(field.waitForExistence(timeout: 5), "「수정」을 눌렀는데 입력칸이 열리지 않았습니다")
    let focused = NSPredicate(format: "hasKeyboardFocus == true")
    let focus = XCTNSPredicateExpectation(predicate: focused, object: field)
    XCTAssertEqual(XCTWaiter().wait(for: [focus], timeout: 5), .completed, "앱이 연 입력칸에 포커스가 없습니다")
    // 글자 전체가 선택돼 있으면 한 글자를 치면 그 글자만 남는다
    _ = XCTWaiter().wait(for: [XCTestExpectation(description: "전체 선택이 걸림")], timeout: 1)
    app.typeText("x")
    XCTAssertEqual(field.value as? String, "x", "앱이 연 편집에서 글자 전체가 선택되지 않았습니다")

    let close = app.buttons["닫기"].firstMatch
    XCTAssertTrue(close.isHittable, "「닫기」가 가려져 누를 수 없습니다")
    close.tap()
    let reader = app.buttons["장면 이름 수정"]
    XCTAssertTrue(reader.waitForExistence(timeout: 5), "「닫기」 뒤 읽기 단추로 돌아오지 않았습니다")
    XCTAssertFalse(field.exists, "「닫기」 뒤에도 입력칸이 남아 있습니다")
    XCTAssertEqual(reader.value as? String, "역에서 길 묻기", "「닫기」가 고친 글을 저장했습니다 — 저장 없이 닫아야 합니다")
    XCTAssertTrue(app.staticTexts["마지막 알림: 없음"].exists, "앱이 열고 닫은 것을 알렸습니다 — 알리지 않아야 합니다")
  }

  /// 메뉴(휴대폰에서는 시트)에서 「이름 수정」 — 시트는 고른 뒤에 내려가므로, 다 내려간 뒤에도 칸에 포커스와 전체 선택이 남아야 한다
  func testMenuOpensEditingThatSurvivesTheSheetClosing() throws {
    let app = XCUIApplication()
    app.launchArguments += ["-mode.language", "ko", "-mode.motion", "device", "-route", "component:InlineEdit"]
    app.launch()
    let more = app.buttons["도쿄 여행 준비 더 보기"].firstMatch
    XCTAssertTrue(more.waitForExistence(timeout: 15), "「더 보기」가 없습니다")
    let height = app.windows.firstMatch.frame.height
    for _ in 0..<8 where !(more.isHittable && more.frame.minY < height / 3) { app.swipeUp() }
    more.tap()
    let rename = app.buttons["이름 수정"].firstMatch
    XCTAssertTrue(rename.waitForExistence(timeout: 5), "메뉴에 「이름 수정」이 없습니다")
    rename.tap()

    let field = app.textFields["대화 이름"]
    XCTAssertTrue(field.waitForExistence(timeout: 5), "「이름 수정」을 골랐는데 입력칸이 열리지 않았습니다")
    // 메뉴가 다 닫힌 뒤에 본다
    _ = XCTWaiter().wait(for: [XCTestExpectation(description: "메뉴가 닫힘")], timeout: 1)
    XCTAssertTrue(field.exists, "메뉴가 닫히며 편집이 닫혔습니다")
    XCTAssertEqual(field.value(forKey: "hasKeyboardFocus") as? Bool, true, "메뉴가 닫힌 뒤 입력칸에 포커스가 없습니다")
    app.typeText("x")
    XCTAssertEqual(field.value as? String, "x", "메뉴로 연 편집에서 글자 전체가 선택되지 않았습니다")

    // 닫기 — 화면 키보드면 키보드 위 「취소」, 하드웨어 키보드면 Esc
    let cancel = app.toolbars.buttons["취소"].firstMatch
    if cancel.exists { cancel.tap() } else { app.typeText(XCUIKeyboardKey.escape.rawValue) }
    XCTAssertTrue(more.waitForExistence(timeout: 5), "취소 뒤 목록 줄로 돌아오지 않았습니다")
    XCTAssertTrue(app.staticTexts["도쿄 여행 준비"].exists, "취소했는데 이름이 바뀌었습니다")
  }
}
