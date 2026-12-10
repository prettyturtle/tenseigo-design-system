import XCTest

/// 가운데 강조 원은 막대 위로 솟아도 원 전체가 눌린다 — 칸 위끝보다 위(원의 솟은 부분)를 눌러 고정한다
final class TabBarCenterUITests: XCTestCase {
  override func setUp() {
    continueAfterFailure = false
  }

  func testRaisedCircleIsTappable() {
    let app = XCUIApplication()
    app.launchArguments = ["-route", "component:TabBar"]
    app.launch()
    app.swipeUp()

    // 동작 탭 — 솟은 부분을 누르면 action 만 부르고 고른 상태가 되지 않는다
    let write = app.buttons["일기 쓰기"].firstMatch
    XCTAssertTrue(write.waitForExistence(timeout: 5))
    raised(write).tap()
    XCTAssertTrue(app.staticTexts["누른 횟수: 1"].waitForExistence(timeout: 3))
    XCTAssertFalse(write.isSelected)

    // 가운데 강조 탭 — 솟은 부분을 누르면 그 탭을 고른다
    app.swipeDown()
    let label = app.staticTexts["가운데 막대 고른 탭: home"]
    XCTAssertTrue(label.waitForExistence(timeout: 3))
    // 그 막대의 「수업」 — 글 바로 위에 있는 것
    let above = app.buttons.matching(identifier: "수업").allElementsBoundByIndex.filter { $0.frame.maxY <= label.frame.minY }
    let center = try! XCTUnwrap(above.max { $0.frame.maxY < $1.frame.maxY })
    raised(center).tap()
    XCTAssertTrue(app.staticTexts["가운데 막대 고른 탭: lesson"].waitForExistence(timeout: 3))
  }

  /// 칸 위끝에서 12pt 위 — 막대 밖이고 원 안
  private func raised(_ element: XCUIElement) -> XCUICoordinate {
    element.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0)).withOffset(CGVector(dx: 0, dy: -12))
  }
}
