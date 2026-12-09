import XCTest

/// 아이패드 · 맥의 세 칸(사이드바 · 가운데 · 페이지) — 실행 인자로 연 페이지가 고름에 반영되는지, 칸을 오가도 사이드바가 그대로인지, 실험 덮개가 다시 열리지 않는지
@MainActor
final class WideLayoutUITests: XCTestCase {
  override func setUpWithError() throws {
    try super.setUpWithError()
    continueAfterFailure = false
    guard UIDevice.current.userInterfaceIdiom == .pad else { throw XCTSkip("세 칸 구조는 아이패드 · 맥에서만") }
    // 세로에서는 시스템이 사이드바를 접어 둔다(단추로 꺼냄) — 세 칸이 다 보이는 가로에서 본다
    XCUIDevice.shared.orientation = .landscapeLeft
  }

  override func tearDown() {
    XCUIDevice.shared.orientation = .portrait
    super.tearDown()
  }

  private func launch(_ route: String? = nil) -> XCUIApplication {
    let app = XCUIApplication()
    app.launchArguments += ["-mode.language", "ko", "-mode.motion", "device"]
    if let route { app.launchArguments += ["-route", route] }
    app.launch()
    return app
  }

  /// 목록 줄 — 줄 안의 글이 따로 잡히든(분류 이름) 한 덩어리로 합쳐지든(「알림, 3 / 10」) 찾는다
  private func row(_ app: XCUIApplication, _ name: String) -> XCUIElement {
    let inside = app.cells.containing(NSPredicate(format: "label == %@", name)).firstMatch
    if inside.waitForExistence(timeout: 5) { return inside }
    return app.cells.matching(NSPredicate(format: "label BEGINSWITH %@", name)).firstMatch
  }

  /// ① -route component:Badge — 사이드바는 「알림」 분류, 오른쪽은 Badge 페이지
  func testLaunchRouteSelectsTheCategory() {
    let app = launch("component:Badge")
    XCTAssertTrue(app.navigationBars["Badge"].waitForExistence(timeout: 15), "Badge 페이지가 오른쪽 칸에 열리지 않았습니다")
    let alerts = row(app, "알림")
    XCTAssertTrue(alerts.waitForExistence(timeout: 5), "사이드바에 「알림」 분류가 없습니다")
    XCTAssertTrue(alerts.isSelected, "사이드바가 Badge 의 분류(알림)를 가리키지 않습니다")
  }

  /// ② 사이드바 「입력」 → 가운데 TextField → 오른쪽 TextField 페이지
  func testSidebarToComponentToPage() {
    let app = launch()
    let inputs = row(app, "입력")
    XCTAssertTrue(inputs.waitForExistence(timeout: 15), "사이드바에 「입력」 분류가 없습니다")
    inputs.tap()
    let field = row(app, "TextField")
    XCTAssertTrue(field.waitForExistence(timeout: 5), "가운데 칸에 TextField 가 없습니다")
    field.tap()
    XCTAssertTrue(app.navigationBars["TextField"].waitForExistence(timeout: 5), "TextField 페이지가 오른쪽 칸에 열리지 않았습니다")
  }

  /// ③ -route lab:swipeBack — 실험 화면에서 뒤로, 「실험 닫기」로 닫은 뒤 다시 열리지 않는다
  func testLabCoverStaysClosed() {
    let app = launch("lab:swipeBack")
    let title = app.staticTexts["밀어서 뒤로 실험"]
    XCTAssertTrue(title.waitForExistence(timeout: 15), "실험 화면이 열리지 않았습니다")
    app.buttons["뒤로"].firstMatch.tap()
    let close = app.buttons["실험 닫기"]
    XCTAssertTrue(close.waitForExistence(timeout: 5), "실험 닫기 단추가 없습니다")
    close.tap()
    XCTAssertTrue(app.searchFields.firstMatch.waitForExistence(timeout: 5), "덮개가 닫힌 뒤 사이드바가 보이지 않습니다")
    // 닫힌 뒤 2초 동안 실험 화면이 다시 뜨지 않는다
    let end = Date().addingTimeInterval(2)
    while Date() < end {
      XCTAssertFalse(title.exists, "닫은 실험 화면이 다시 열렸습니다")
    }
  }

  /// ④ 기초 「색」 → 분류 「입력」 → 다시 「색」 — 칸을 갈아 끼우지 않으므로 사이드바 찾기 칸이 그대로
  func testSwitchingKeepsTheSidebar() {
    let app = launch()
    let color = row(app, "색")
    XCTAssertTrue(color.waitForExistence(timeout: 15), "사이드바에 「색」이 없습니다")
    color.tap()
    row(app, "입력").tap()
    row(app, "색").tap()
    XCTAssertTrue(app.searchFields.firstMatch.waitForExistence(timeout: 5), "칸을 오간 뒤 사이드바 찾기 칸이 사라졌습니다")
  }
}
