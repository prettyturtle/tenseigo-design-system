import XCTest

/// 위로 올려 앞쪽 대화를 불러와도 보던 말이 제자리에 있는지 — 웹은 「맨 아래에서의 거리」를 지키고, SwiftUI 는 보이는 영역 위끝의 줄을 붙잡는다.
/// 카탈로그 ChatThread 페이지는 첫 묶음은 저절로 붙고, 두 번째는 실패(「다시 시도」), 세 번째로 끝난다. 옛 말은 시각 글 「어제 n-i」로 찾는다(후리가나 대사는 글자마다 나뉘어 읽힌다)
@MainActor
final class ChatThreadUITests: XCTestCase {
  func testPrependKeepsTheReadingSpot() throws {
    let app = XCUIApplication()
    app.launchArguments += ["-mode.language", "ko", "-mode.motion", "device", "-route", "component:ChatThread"]
    app.launch()

    XCTAssertTrue(app.staticTexts["어제 1-6"].waitForExistence(timeout: 15), "첫 앞쪽 묶음이 붙지 않았습니다")
    XCTAssertFalse(app.buttons["새 메시지 보기"].exists, "앞에 붙인 옛 말인데 「새 메시지 보기」가 떴습니다")

    // 맨 위까지 올려 두 번째 묶음(실패)을 부른다
    let retry = app.buttons["다시 시도"]
    for _ in 0..<6 where !retry.exists {
      app.scrollViews.element(boundBy: 1).swipeDown()
    }
    XCTAssertTrue(retry.waitForExistence(timeout: 10), "앞쪽 묶음 실패 안내(「다시 시도」)가 없습니다")
    // 실패 줄이 생겨도 보던 말을 지키느라 그 줄은 위 막대 밑에 있다 — 한 번 더 올려 맨 위에서 누른다
    sleep(1)
    app.scrollViews.element(boundBy: 1).swipeDown()
    sleep(1)
    let reading = app.staticTexts["어제 1-2"]
    XCTAssertTrue(reading.exists, "맨 위 근처의 옛 말이 보이지 않습니다")
    let before = reading.frame.minY

    retry.tap()
    // 붙은 말은 보던 말 위(화면 밖)에 있다 — 맨 위 줄이 사라지면(끝) 다 붙은 것
    XCTAssertTrue(retry.waitForNonExistence(timeout: 10), "세 번째 묶음이 붙지 않았습니다")
    sleep(1)
    // 위에 여섯 말이 붙었다 — 붙잡지 않으면 말풍선 여섯 개만큼(수백 pt) 아래로 밀린다. 실패 안내 줄이 빠진 만큼은 움직여도 된다
    let moved = abs(reading.frame.minY - before)
    XCTAssertLessThan(moved, 120, "앞쪽 말이 붙자 보던 말이 \(Int(moved))pt 밀렸습니다")
    XCTAssertFalse(app.buttons["새 메시지 보기"].exists, "앞에 붙인 옛 말인데 「새 메시지 보기」가 떴습니다")
    // 위로 더 올리면 붙은 말이 나온다
    app.scrollViews.element(boundBy: 1).swipeDown()
    XCTAssertTrue(app.staticTexts["어제 3-6"].waitForExistence(timeout: 5), "세 번째 묶음이 위에 없습니다")
  }
}
