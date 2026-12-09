import XCTest

/// 시트로 연 메뉴의 처음 포커스 — 손가락으로 열면 첫 항목에 키보드 포커스(고리)가 가지 않고, 키보드로 열면 간다(웹 #27)
/// 하드웨어 키보드가 붙은 시뮬레이터에서만 포커스 체계가 켜져 이 확인이 실제로 걸린다(CI 는 키보드를 떼고 돌아 건너뛴다)
@MainActor
final class MenuSheetFocusUITests: XCTestCase {
  private func openPage() -> (XCUIApplication, XCUIElement) {
    let app = XCUIApplication()
    app.launchArguments += ["-mode.language", "ko", "-mode.motion", "device", "-route", "component:Menu"]
    app.launch()
    let trigger = app.buttons["공유"]
    XCTAssertTrue(trigger.waitForExistence(timeout: 15), "「공유」 버튼이 없습니다")
    for _ in 0..<8 where !trigger.isHittable { app.swipeUp() }
    return (app, trigger)
  }

  private func firstItem(_ app: XCUIApplication) -> XCUIElement {
    let first = app.buttons.matching(NSPredicate(format: "label BEGINSWITH '링크 복사'")).firstMatch
    XCTAssertTrue(first.waitForExistence(timeout: 5), "메뉴 시트가 열리지 않았습니다")
    // 포커스를 옮기는 늦춤(duration.base)보다 넉넉히 기다린다
    _ = XCTWaiter.wait(for: [XCTestExpectation(description: "움직임")], timeout: 1)
    return first
  }

  func testTapOpenLeavesFirstItemUnfocused() throws {
    let (app, trigger) = openPage()
    trigger.tap()
    XCTAssertFalse(firstItem(app).hasFocus, "손가락으로 연 시트인데 첫 항목에 포커스가 갔습니다")
  }

  func testKeyboardOpenFocusesFirstItem() throws {
    let (app, trigger) = openPage()
    for _ in 0..<40 where !trigger.hasFocus { app.typeKey("\t", modifierFlags: []) }
    guard trigger.hasFocus else { throw XCTSkip("키보드 포커스 체계가 꺼져 있습니다(하드웨어 키보드 없음)") }
    app.typeKey(" ", modifierFlags: [])
    XCTAssertTrue(firstItem(app).hasFocus, "키보드로 연 시트인데 첫 항목에 포커스가 가지 않았습니다")
  }
}
