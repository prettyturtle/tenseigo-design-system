import UIKit
import XCTest

/// 손으로 만지는 동작 — 슬라이더 끌기 · 누르기 · 세로 쓸기, 그리고 뒤로 버튼이 있는 막대의 밀어서 뒤로.
/// 단위 테스트는 판정 함수만 고정한다 — 몸짓끼리 실제로 어떻게 겨루는지는 여기서 본다
@MainActor
final class GestureUITests: XCTestCase {
  override func setUp() {
    super.setUp()
    continueAfterFailure = false
  }

  private func launch(_ route: String) -> XCUIApplication {
    let app = XCUIApplication()
    app.launchArguments += ["-mode.language", "ko", "-mode.motion", "device", "-route", route]
    app.launch()
    return app
  }

  /// 화면 좌표의 한 점
  private func point(_ app: XCUIApplication, _ x: CGFloat, _ y: CGFloat) -> XCUICoordinate {
    app.coordinate(withNormalizedOffset: .zero).withOffset(CGVector(dx: x, dy: y))
  }

  /// 슬라이더 — 세로 쓸기는 값을 바꾸지 않고(바깥 스크롤 몫), 길을 누르면 그 자리 값으로, 가로로 끌면 따라간다
  func testSliderTapDragAndVerticalSwipe() throws {
    let app = launch("component:Slider")
    // SwiftUI 의 조절 동작(accessibilityAdjustableAction) 요소는 판에 따라 slider 가 아닌 종류로 잡힌다 — 종류를 묻지 않고 이름으로
    let slider = app.descendants(matching: .any).matching(NSPredicate(format: "label == %@ AND value != nil", "소리 크기")).firstMatch
    XCTAssertTrue(slider.waitForExistence(timeout: 15), "소리 크기 슬라이더가 없습니다")
    let start = slider.value as? String
    XCTAssertEqual(start, "60%")

    // 읽기 요소는 이름 줄 + 길 전체다 — 길은 아래쪽 누름 높이(44) 칸, 그 가운데 줄을 누른다
    var f = slider.frame
    var trackY: CGFloat { f.maxY - 22 }

    // ① 세로 쓸기 — 길 위에서 시작해도 값은 그대로
    point(app, f.minX + f.width * 0.5, trackY).press(forDuration: 0.05, thenDragTo: point(app, f.minX + f.width * 0.5, trackY - 200), withVelocity: .fast, thenHoldForDuration: 0)
    XCTAssertEqual(slider.value as? String, start, "세로로 쓸었는데 값이 바뀌었습니다")

    // ② 길 누르기 — 누른 자리 값으로(왼쪽 가까이 → 60 보다 작게)
    f = slider.frame
    point(app, f.minX + f.width * 0.1, trackY).tap()
    let tapped = slider.value as? String
    XCTAssertNotEqual(tapped, start, "길을 눌렀는데 값이 바뀌지 않았습니다")

    // ③ 가로 끌기 — 오른쪽 끝 가까이로
    f = slider.frame
    point(app, f.minX + f.width * 0.1, trackY).press(forDuration: 0.05, thenDragTo: point(app, f.minX + f.width * 0.9, trackY))
    let dragged = slider.value as? String
    XCTAssertNotEqual(dragged, tapped, "가로로 끌었는데 값이 바뀌지 않았습니다")
  }

  /// 뒤로 버튼이 있는 막대가 떠 있는 둘째 화면 — 왼쪽 가장자리에서 밀면 이전 화면으로
  func testEdgeSwipeGoesBack() throws {
    try skipOnSplitCatalog()
    let app = launch("component:TopBar")
    let title = app.staticTexts["先輩に挨拶"]
    XCTAssertTrue(title.waitForExistence(timeout: 15), "TopBar 페이지가 열리지 않았습니다")
    let w = app.frame.width, y = app.frame.height * 0.6
    point(app, 1, y).press(forDuration: 0.05, thenDragTo: point(app, w * 0.85, y), withVelocity: .fast, thenHoldForDuration: 0)
    assertGone(title, "가장자리에서 밀었는데 이전 화면으로 돌아가지 않았습니다")
  }

  /// iOS 26 — 화면 한가운데 빈 곳에서 오른쪽으로 밀어도 이전 화면으로(버튼 · 카드 같은 누름은 밀기를 붙잡지 않는다)
  func testCenterSwipeGoesBack() throws {
    guard #available(iOS 26.0, *) else { throw XCTSkip("한가운데 밀기는 iOS 26 부터") }
    try skipOnSplitCatalog()
    let app = launch("component:TopBar")
    let title = app.staticTexts["先輩に挨拶"]
    XCTAssertTrue(title.waitForExistence(timeout: 15), "TopBar 페이지가 열리지 않았습니다")
    let w = app.frame.width, y = app.frame.height * 0.6
    point(app, w * 0.3, y).press(forDuration: 0.05, thenDragTo: point(app, w * 0.95, y), withVelocity: .fast, thenHoldForDuration: 0)
    assertGone(title, "한가운데서 밀었는데 이전 화면으로 돌아가지 않았습니다")
  }

  // MARK: 실험 화면 — 시스템 막대를 숨긴 TAppScreen + TTopBar(onBack:) 의 둘째 화면(-route lab:swipeBack)

  private struct Lab {
    let app: XCUIApplication
    var title: XCUIElement { app.staticTexts["밀어서 뒤로 실험"] }
    var slider: XCUIElement { app.descendants(matching: .any).matching(NSPredicate(format: "label == %@ AND value != nil", "실험 슬라이더")).firstMatch }
    /// 그리는 칸 — 이름 줄까지 묶은 바깥 칸(값 없음)이 아니라 「실험 서명 — 안내」 이름과 값을 가진 안쪽 칸
    var pad: XCUIElement { app.images.matching(NSPredicate(format: "label BEGINSWITH %@", "실험 서명 —")).firstMatch }
    /// 카드 단추는 읽는 법(せんぱい)으로 불린다 — 한자는 안쪽 글이라 단추 이름에 없다
    var card: XCUIElement { app.buttons.matching(NSPredicate(format: "label BEGINSWITH %@", "せんぱい")).firstMatch }
    /// 막대 아래 빈 곳의 높이 — 막대 제목 아래 끝과 슬라이더 위 끝 사이 가운데
    var emptyY: CGFloat { (title.frame.maxY + slider.frame.minY) / 2 }
  }

  private func openLab() -> Lab {
    let lab = Lab(app: launch("lab:swipeBack"))
    XCTAssertTrue(lab.title.waitForExistence(timeout: 15), "실험 화면이 열리지 않았습니다")
    XCTAssertTrue(lab.slider.waitForExistence(timeout: 5), "실험 슬라이더가 없습니다")
    return lab
  }

  /// 오른쪽으로 빠르게 민다 — 끝나도 그 자리에 머물지 않는다
  private func swipeRight(_ app: XCUIApplication, from x: CGFloat, to endX: CGFloat, y: CGFloat) {
    point(app, x, y).press(forDuration: 0.05, thenDragTo: point(app, endX, y), withVelocity: .fast, thenHoldForDuration: 0)
  }

  /// 요소가 화면 안에 다 들어오게 왼쪽 여백(부품이 없는 곳)을 위로 끌어 굴린다
  private func reveal(_ element: XCUIElement, in app: XCUIApplication) {
    let h = app.frame.height
    for _ in 0..<6 where element.frame.maxY > h * 0.85 {
      point(app, 6, h * 0.75).press(forDuration: 0.05, thenDragTo: point(app, 6, h * 0.35))
    }
  }

  /// 아직 그 화면에 머무는지 — 밀기 뒤 넘어가는 움직임이 끝날 만큼 기다린 다음
  private func assertStays(_ lab: Lab, _ message: String) {
    let gone = expectation(for: NSPredicate(format: "exists == false"), evaluatedWith: lab.title)
    XCTAssertEqual(XCTWaiter().wait(for: [gone], timeout: 1.5), .timedOut, message)
  }

  /// ① 빈 곳 가장자리 밀기 → 이전 화면으로
  func testLabEdgeSwipeOnEmptyAreaGoesBack() throws {
    let lab = openLab()
    swipeRight(lab.app, from: 1, to: lab.app.frame.width * 0.85, y: lab.emptyY)
    assertGone(lab.title, "시스템 막대를 숨긴 화면에서 가장자리 밀기로 돌아가지 않았습니다")
  }

  /// ② iOS 26 — 빈 곳 한가운데 밀기 → 이전 화면으로
  func testLabCenterSwipeOnEmptyAreaGoesBack() throws {
    guard #available(iOS 26.0, *) else { throw XCTSkip("한가운데 밀기는 iOS 26 부터") }
    let lab = openLab()
    let w = lab.app.frame.width
    swipeRight(lab.app, from: w * 0.3, to: w * 0.95, y: lab.emptyY)
    assertGone(lab.title, "시스템 막대를 숨긴 화면에서 한가운데 밀기로 돌아가지 않았습니다")
  }

  /// ③ 슬라이더 위 오른쪽 밀기 → 화면은 그대로, 값이 바뀐다
  func testLabSwipeOnSliderMovesTheValue() throws {
    let lab = openLab()
    let before = lab.slider.value as? String
    let f = lab.slider.frame
    swipeRight(lab.app, from: f.minX + f.width * 0.2, to: f.minX + f.width * 0.9, y: f.maxY - 22)
    assertStays(lab, "슬라이더 위에서 밀었는데 이전 화면으로 돌아갔습니다")
    XCTAssertNotEqual(lab.slider.value as? String, before, "슬라이더 위에서 밀었는데 값이 바뀌지 않았습니다")
  }

  /// ④ 플래시카드 위 오른쪽 밀기 → 화면은 그대로(카드 넘기기 몫)
  func testLabSwipeOnFlashcardStays() throws {
    let lab = openLab()
    XCTAssertTrue(lab.card.waitForExistence(timeout: 5), "플래시카드가 없습니다")
    reveal(lab.card, in: lab.app)
    let f = lab.card.frame
    swipeRight(lab.app, from: f.minX + f.width * 0.3, to: lab.app.frame.width * 0.98, y: f.midY)
    assertStays(lab, "플래시카드 위에서 밀었는데 이전 화면으로 돌아갔습니다")
    XCTAssertTrue(lab.app.staticTexts["답한 카드 1"].waitForExistence(timeout: 3), "플래시카드가 밀기를 받지 못했습니다(넘겨지지 않음)")
  }

  /// ⑤ 서명 칸 위 오른쪽 긋기 → 화면은 그대로, 서명이 남는다
  func testLabStrokeOnSignaturePadStays() throws {
    let lab = openLab()
    XCTAssertTrue(lab.pad.waitForExistence(timeout: 5), "서명 칸이 없습니다")
    reveal(lab.pad, in: lab.app)
    let before = lab.pad.value as? String
    let f = lab.pad.frame
    swipeRight(lab.app, from: f.minX + f.width * 0.2, to: f.minX + f.width * 0.9, y: f.midY)
    assertStays(lab, "서명 칸 위에서 그었는데 이전 화면으로 돌아갔습니다")
    XCTAssertNotEqual(lab.pad.value as? String, before, "서명 칸 위에서 그었는데 서명이 남지 않았습니다")
  }

  /// 아이패드 · 맥 카탈로그는 부품 페이지를 사이드바 세 칸의 오른쪽 칸에 연다 — 밀어서 돌아갈 이전 화면이 없다. 밀어서 뒤로는 실험 화면(lab) 테스트가 덮는다
  private func skipOnSplitCatalog() throws {
    if UIDevice.current.userInterfaceIdiom == .pad { throw XCTSkip("아이패드 카탈로그는 세 칸 구조라 부품 페이지에 뒤로 갈 화면이 없다") }
  }

  private func assertGone(_ element: XCUIElement, _ message: String) {
    let gone = expectation(for: NSPredicate(format: "exists == false"), evaluatedWith: element)
    XCTAssertEqual(XCTWaiter().wait(for: [gone], timeout: 3), .completed, message)
  }
}
