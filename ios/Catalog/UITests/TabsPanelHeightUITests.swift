import XCTest

/// Tabs panelHeight .selected — 짧은 탭으로 바꾸면 패널 자리가 줄어 아래 내용이 올라오고, 긴 탭으로 돌아가면 제자리로 내려간다
@MainActor
final class TabsPanelHeightUITests: XCTestCase {
  func testSelectedPanelHeightFollowsTheChosenTab() throws {
    let app = XCUIApplication()
    app.launchArguments += ["-mode.language", "ko", "-mode.motion", "device", "-route", "component:Tabs"]
    app.launch()
    let below = app.staticTexts["탭 아래 내용"]
    XCTAssertTrue(below.waitForExistence(timeout: 15), "「탭 아래 내용」이 없습니다")
    // 절 전체가 화면 안에 들어오게 — 내용이 줄어 아래 글이 올라와도 화면 밖으로 가지 않게 위쪽 절반까지 올린다
    let height = app.windows.firstMatch.frame.height
    for _ in 0..<10 where !(below.isHittable && below.frame.minY < height * 0.6) { app.swipeUp() }
    // 이 페이지에서 「요약」 · 「목록 2」 탭은 이 절에만 있다
    let summary = app.buttons["요약"].firstMatch
    let lessons = app.buttons["목록 2"].firstMatch
    XCTAssertTrue(lessons.waitForExistence(timeout: 2), "「목록」 탭이 없습니다")
    // 화면 위치가 아니라 탭 줄과 아래 글 사이 — 페이지 끝 가까이면 내용이 줄 때 굴림 위치가 당겨져 위쪽이 내려온다
    let gap = { below.frame.minY - lessons.frame.maxY }
    let tall = gap()

    lessons.tap()
    settle()
    XCTAssertLessThan(gap(), tall - 40, "짧은 탭으로 바꿨는데 아래 내용이 올라오지 않았습니다 — 고른 패널 높이만 차지해야 합니다")
    XCTAssertTrue(app.staticTexts["1과 입학식"].exists, "「목록」 패널이 보이지 않습니다")
    XCTAssertFalse(app.staticTexts["이번 주 12일 연속 공부했어요."].exists, "고르지 않은 패널이 남아 있습니다")

    summary.tap()
    settle()
    XCTAssertEqual(gap(), tall, accuracy: 1, "긴 탭으로 돌아왔는데 아래 내용이 제자리로 내려가지 않았습니다")
  }

  /// gentle 스프링(0.5초)이 멈출 때까지
  private func settle() {
    _ = XCTWaiter().wait(for: [XCTestExpectation(description: "패널 높이 스프링이 멈춤")], timeout: 1.2)
  }
}
