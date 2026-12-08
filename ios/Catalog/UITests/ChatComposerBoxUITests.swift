import XCTest

/// ChatComposer box — 글이 줄을 바꾸면 위 칸 / 아래 도구 줄로 나뉘어 상자가 높아지고, 글을 다 지우면 처음 한 줄 높이로 돌아온다
/// 하드웨어 키보드가 연결돼 있어도 typeText 는 그대로 친다
@MainActor
final class ChatComposerBoxUITests: XCTestCase {
  func testLongTextStacksAndClearingReturnsToOneLine() throws {
    let app = XCUIApplication()
    app.launchArguments += ["-mode.language", "ko", "-mode.motion", "device", "-route", "component:ChatComposer"]
    app.launch()
    // 여러 줄 칸은 textView 로 잡히기도 해 둘 다 찾는다
    let field = app.descendants(matching: .any).matching(
      NSPredicate(format: "label == %@ AND (elementType == %d OR elementType == %d)", "상자에 보낼 말", XCUIElement.ElementType.textView.rawValue, XCUIElement.ElementType.textField.rawValue)
    ).firstMatch
    XCTAssertTrue(field.waitForExistence(timeout: 15), "「상자」 칸이 없습니다")
    for _ in 0..<8 where !field.isHittable { app.swipeUp() }
    // 「상자」 섹션이 페이지에서 처음 나오는 상자라 그 앞 도구가 첫 「사진 추가」다
    let photo = app.buttons["사진 추가"].firstMatch
    XCTAssertTrue(photo.waitForExistence(timeout: 2), "앞 도구(사진 추가)가 없습니다")

    let before = span(field, photo)
    // 칸 기준 자리 — 키보드가 뜨면 화면이 통째로 밀려 올라가기도 한다(iOS 26)
    let photoTop = photo.frame.minY - field.frame.minY
    XCTAssertLessThan(photo.frame.minY, field.frame.maxY, "빈 칸인데 도구가 칸 아래에 있습니다 — 처음은 한 줄이어야 합니다")

    field.tap()
    let long = "This is a long sentence that keeps going until it wraps onto a second line in the box"
    field.typeText(long)
    settle()
    XCTAssertGreaterThan(span(field, photo), before + 20, "긴 글을 쳤는데 상자가 높아지지 않았습니다")
    XCTAssertGreaterThanOrEqual(photo.frame.minY, field.frame.maxY - 1, "두 줄인데 앞 도구가 칸 아래 줄로 내려가지 않았습니다")

    field.typeText(String(repeating: XCUIKeyboardKey.delete.rawValue, count: long.count))
    // CI 러너가 느리면 지우기 일부가 늦게 들거나 빠진다 — 칸에 친 글이 남아 있으면 남은 만큼 더 지운다
    for _ in 0..<3 {
      let left = (field.value as? String) ?? ""
      guard !left.isEmpty, long.hasPrefix(left) else { break }
      field.typeText(String(repeating: XCUIKeyboardKey.delete.rawValue, count: left.count))
    }
    // 스프링이 멈출 때까지 — 고정 1초는 느린 러너에서 모자랐다(최대 5초)
    for _ in 0..<10 where abs(span(field, photo) - before) > 1 { settle(0.5) }
    XCTAssertEqual(span(field, photo), before, accuracy: 1, "글을 다 지웠는데 처음 한 줄 높이로 돌아오지 않았습니다")
    XCTAssertEqual(photo.frame.minY - field.frame.minY, photoTop, accuracy: 1, "글을 다 지웠는데 앞 도구가 제자리로 돌아오지 않았습니다")
  }

  /// 칸과 앞 도구를 함께 감싸는 높이 — 한 줄이면 도구 높이, 두 줄이면 칸 위부터 도구 아래까지
  private func span(_ a: XCUIElement, _ b: XCUIElement) -> CGFloat {
    max(a.frame.maxY, b.frame.maxY) - min(a.frame.minY, b.frame.minY)
  }

  /// gentle 스프링이 멈출 때까지
  private func settle(_ seconds: TimeInterval = 1) {
    _ = XCTWaiter().wait(for: [XCTestExpectation(description: "상자 높이 스프링이 멈춤")], timeout: seconds)
  }
}
