import XCTest

/// ChatComposer refocusOnSend .never — 칸에 커서가 있을 때 보내면 칸에서 커서가 빠져 키보드가 내려간다
@MainActor
final class ChatComposerRefocusUITests: XCTestCase {
  func testNeverReleasesTheFieldAfterSending() throws {
    XCTAssertEqual(try sendFromFocusedField(mode: nil), .completed, "보냈는데 칸에 커서가 남아 있습니다 — refocusOnSend .never 면 빠져야 합니다")
  }

  /// 기본(.always)은 전과 같다 — 칸에 커서가 있을 때 칩으로 보내도 커서가 남는다
  func testAlwaysKeepsTheField() throws {
    XCTAssertEqual(try sendFromFocusedField(mode: ".always"), .timedOut, "refocusOnSend .always 인데 보낸 뒤 칸에서 커서가 빠졌습니다")
  }

  /// 칸에 커서를 두고 바로 위 「はい」 칩으로 보낸 뒤, 칸에서 커서가 빠지기를 3초 기다린 결과
  private func sendFromFocusedField(mode: String?) throws -> XCTWaiter.Result {
    let app = XCUIApplication()
    app.launchArguments += ["-mode.language", "ko", "-mode.motion", "device", "-route", "component:ChatComposer"]
    app.launch()
    let field = app.descendants(matching: .any).matching(
      NSPredicate(format: "label == %@ AND (elementType == %d OR elementType == %d)", "보낸 뒤 커서를 빼는 칸", XCUIElement.ElementType.textView.rawValue, XCUIElement.ElementType.textField.rawValue)
    ).firstMatch
    XCTAssertTrue(field.waitForExistence(timeout: 15), "「보낸 뒤 커서 빼기」 칸이 없습니다")
    for _ in 0..<8 where !(field.isHittable && field.frame.minY < app.windows.firstMatch.frame.height * 0.5) { app.swipeUp() }
    if let mode { app.buttons[mode].firstMatch.tap() }

    field.tap()
    let focused = NSPredicate(format: "hasKeyboardFocus == true")
    wait(for: [XCTNSPredicateExpectation(predicate: focused, object: field)], timeout: 3)
    // 이 칸 바로 위의 「はい」 칩 — 같은 칩이 「바로 보내기」 절에도 있다
    func chipAbove() throws -> XCUIElement {
      let chips = app.buttons.matching(identifier: "はい").allElementsBoundByIndex.filter { $0.frame.maxY <= field.frame.minY }
      return try XCTUnwrap(chips.max { $0.frame.maxY < $1.frame.maxY }, "칸 위의 「はい」 칩이 없습니다")
    }
    // 칩이 위 막대(반투명 모드 막대) 밑이면 누름이 막대로 간다 — 막대 아래로 나올 때까지 조금씩 내린다(iOS 26)
    let bar = app.buttons.matching(NSPredicate(format: "label BEGINSWITH %@", "밝기")).firstMatch
    let middle = app.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.5))
    for _ in 0..<4 where try chipAbove().frame.minY < bar.frame.maxY + 8 {
      middle.press(forDuration: 0.05, thenDragTo: middle.withOffset(CGVector(dx: 0, dy: 80)))
    }
    try chipAbove().tap()

    let released = NSPredicate(format: "hasKeyboardFocus == false")
    return XCTWaiter().wait(for: [XCTNSPredicateExpectation(predicate: released, object: field)], timeout: 3)
  }
}
