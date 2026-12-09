import XCTest

/// 연이어 열기 — 앞 창이 다 닫힌 뒤(onClosed)에 연 다음 창이 실제로 뜬다
@MainActor
final class DialogChainUITests: XCTestCase {
  func testNextDialogOpensFromOnClosed() throws {
    let app = XCUIApplication()
    app.launchArguments += ["-mode.language", "ko", "-mode.motion", "device", "-route", "component:Dialog"]
    app.launch()
    let start = app.buttons["저장하고 알리기"]
    XCTAssertTrue(start.waitForExistence(timeout: 15), "「저장하고 알리기」 가 없습니다")
    for _ in 0..<8 where !start.isHittable { app.swipeUp() }
    start.tap()
    let ok = app.buttons.matching(identifier: "확인")
    XCTAssertTrue(ok.firstMatch.waitForExistence(timeout: 5), "앞 창이 뜨지 않았습니다")
    ok.firstMatch.tap()
    XCTAssertTrue(app.staticTexts["저장했어요"].waitForExistence(timeout: 5), "앞 창이 닫힌 뒤 다음 창이 뜨지 않았습니다")
  }
}
