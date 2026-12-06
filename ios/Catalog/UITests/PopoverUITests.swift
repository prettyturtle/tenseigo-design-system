import XCTest

/// 떠 있는 패널 — 시스템 팝오버 대신 직접 그리는 표시. 칸 아래 목록은 칸 폭 · 칸 앞쪽에 붙고, 바깥을 누르면 닫힌다
@MainActor
final class PopoverUITests: XCTestCase {
  func testMultiSelectListHangsUnderTheField() throws {
    let app = XCUIApplication()
    app.launchArguments += ["-mode.language", "ko", "-mode.motion", "device", "-route", "component:MultiSelect"]
    app.launch()
    let field = app.buttons.matching(NSPredicate(format: "label BEGINSWITH '상태'")).firstMatch
    XCTAssertTrue(field.waitForExistence(timeout: 15), "「상태」 칸이 없습니다")
    let box = field.frame
    field.tap()

    let draft = app.buttons["초안"]
    XCTAssertTrue(draft.waitForExistence(timeout: 3), "목록이 열리지 않았습니다")
    settle()
    shot("multiselect-open")
    // 칸 아래에서 시작하고, 목록 줄(누르는 자리)은 패널 폭 = 칸 폭을 채운다 — 칸 앞쪽 끝 · 뒤쪽 끝이 같다
    XCTAssertGreaterThan(draft.frame.minY, box.maxY, "목록이 칸 아래에 붙지 않았습니다")
    XCTAssertEqual(draft.frame.minX, box.minX, accuracy: 2, "목록이 칸 앞쪽에 맞지 않았습니다")
    XCTAssertEqual(draft.frame.maxX, box.maxX, accuracy: 2, "목록이 칸 폭을 채우지 않았습니다")

    // 고르면 목록은 열린 채
    draft.tap()
    XCTAssertTrue(app.buttons["배포됨"].exists, "고르자 목록이 닫혔습니다")

    // 바깥을 누르면 닫힌다
    app.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.95)).tap()
    let gone = NSPredicate(format: "exists == false")
    XCTAssertEqual(XCTWaiter.wait(for: [expectation(for: gone, evaluatedWith: app.buttons["배포됨"])], timeout: 3), .completed, "바깥을 눌러도 목록이 닫히지 않았습니다")
    XCTAssertTrue(field.exists, "닫은 뒤 칸이 사라졌습니다")
  }

  func testPopoverOpensAndClosesOutside() throws {
    let app = XCUIApplication()
    app.launchArguments += ["-mode.language", "ko", "-mode.motion", "device", "-route", "component:Popover", "-mode.theme", "dark"]
    app.launch()
    let trigger = app.buttons.matching(NSPredicate(format: "label CONTAINS '先輩' OR label CONTAINS '뜻'")).firstMatch
    XCTAssertTrue(trigger.waitForExistence(timeout: 15), "여는 버튼이 없습니다")
    let closes = app.buttons.matching(identifier: "닫기")
    let before = closes.count
    trigger.tap()
    settle()
    shot("popover-open")
    // 열리면 바깥 자리가 「닫기」 단추로 하나 더 생긴다
    XCTAssertEqual(closes.count, before + 1, "패널이 열리지 않았습니다")
    app.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.95)).tap()
    settle()
    XCTAssertEqual(closes.count, before, "바깥을 눌러도 패널이 닫히지 않았습니다")
  }

  func testDatePickerHangsFromTheFieldStart() throws {
    let app = XCUIApplication()
    app.launchArguments += ["-mode.language", "ko", "-mode.motion", "device", "-route", "component:DatePicker"]
    app.launch()
    let field = app.buttons.matching(NSPredicate(format: "label BEGINSWITH '생일'")).firstMatch
    XCTAssertTrue(field.waitForExistence(timeout: 15), "생일 칸이 없습니다")
    let box = field.frame
    field.tap()
    settle()
    shot("datepicker-open")
    let panel = app.otherElements.matching(NSPredicate(format: "label == '생일 — 달력'")).firstMatch
    XCTAssertTrue(panel.waitForExistence(timeout: 3), "달력이 열리지 않았습니다")
    // 칸 겹침 — 칸 아래에 붙고 칸 폭 안에 든다. 읽기 영역은 면의 안쪽 여백을 뺀 자리라 끝을 정확히 맞추는 확인은 목록(위 테스트) · FieldPanelWidth 단위 테스트가 맡는다
    XCTAssertGreaterThan(panel.frame.minY, box.maxY, "달력이 칸 아래에 붙지 않았습니다")
    XCTAssertGreaterThanOrEqual(panel.frame.minX, box.minX, "달력이 칸 앞쪽보다 밖으로 나갔습니다")
    XCTAssertLessThanOrEqual(panel.frame.maxX, box.maxX, "달력이 칸 뒤쪽보다 밖으로 나갔습니다")
  }

  private func settle() {
    _ = XCTWaiter.wait(for: [XCTestExpectation(description: "움직임")], timeout: 0.6)
  }

  /// TEST_RUNNER_SHOT_DIR 을 주면 그 폴더에 화면을 남긴다 — 사람이 모양을 볼 때
  private func shot(_ name: String) {
    guard let dir = ProcessInfo.processInfo.environment["SHOT_DIR"] else { return }
    try? XCUIScreen.main.screenshot().pngRepresentation.write(to: URL(fileURLWithPath: dir).appendingPathComponent("\(name).png"))
  }
}
