import XCTest

/// 위로 올려 앞쪽 대화를 불러와도 보던 말이 제자리에 있는지 — 웹은 「맨 아래에서의 거리」를 지키고, SwiftUI 는 보이는 영역 위끝의 줄을 붙잡는다.
/// 카탈로그 ChatThread 페이지는 첫 묶음(6개)은 저절로 붙고, 두 번째는 실패(「다시 시도」), 세 번째(화면 한 장보다 큰 30개)로 끝난다.
/// 옛 말은 시각 글 「어제 n-i」로 찾는다(후리가나 대사는 글자마다 나뉘어 읽힌다)
@MainActor
final class ChatThreadUITests: XCTestCase {
  func testPrependKeepsTheReadingSpot() throws {
    let app = XCUIApplication()
    app.launchArguments += ["-mode.language", "ko", "-mode.motion", "device", "-route", "component:ChatThread"]
    app.launch()

    XCTAssertTrue(app.staticTexts["어제 1-6"].waitForExistence(timeout: 15), "첫 앞쪽 묶음이 붙지 않았습니다")
    XCTAssertFalse(app.buttons["새 메시지 보기"].exists, "앞에 붙인 옛 말인데 「새 메시지 보기」가 떴습니다")
    // 대화 칸 — 옛 말을 품은 굴림 칸(모드 막대 · 예시 칩의 가로 굴림과 가른다)
    let thread = app.scrollViews.containing(NSPredicate(format: "label BEGINSWITH %@", "어제 ")).firstMatch

    // 맨 위까지 올려 두 번째 묶음(실패)을 부른다. 실패 줄이 생겨도 보던 말을 지키느라 그 줄은 위 막대 밑에 있으니 보일 때까지 더 올린다
    let retry = app.buttons["다시 시도"]
    for _ in 0..<8 where !retry.isHittable {
      thread.swipeDown(velocity: .slow)
    }
    XCTAssertTrue(retry.isHittable, "앞쪽 묶음 실패 안내(「다시 시도」)가 보이지 않습니다")
    let reading = app.staticTexts["어제 1-2"]
    XCTAssertTrue(reading.isHittable, "맨 위 근처의 옛 말이 보이지 않습니다")
    let before = settledTop(reading)

    retry.tap()
    // 「다시 시도」는 누르자마자 사라지므로 붙은 신호가 못 된다 — 보던 말 바로 위에 붙는 마지막 말(3-30)이 그려질 때까지 기다린다(화면 밖이어도 지연 목록이 가까운 줄은 그린다)
    let joined = app.staticTexts["어제 3-30"]
    XCTAssertTrue(joined.waitForExistence(timeout: 10), "세 번째 묶음이 붙지 않았습니다")
    // 30개가 붙었다 — 붙잡지 않으면 수천 pt 밀린다. 맨 위 끝에서 실패 줄이 「불러오는 중」 줄로 준 만큼은 더 올릴 곳이 없어 움직인다
    let moved = abs(settledTop(reading) - before)
    XCTAssertLessThan(moved, 120, "앞쪽 말이 붙자 보던 말이 \(Int(moved))pt 밀렸습니다")
    XCTAssertTrue(reading.isHittable, "앞쪽 말이 붙자 보던 말이 화면에서 사라졌습니다")
    XCTAssertFalse(app.buttons["새 메시지 보기"].exists, "앞에 붙인 옛 말인데 「새 메시지 보기」가 떴습니다")

    // 위로 더 올리면 붙은 말이 나온다
    for _ in 0..<3 where !joined.isHittable {
      thread.swipeDown(velocity: .slow)
    }
    XCTAssertTrue(joined.isHittable, "세 번째 묶음이 보던 말 위에 없습니다")
  }

  /// 굴림이 멈출 때까지(위치가 두 번 연달아 같을 때까지) 기다린 뒤의 위끝 — 관성 · 튕김이 끝나기 전에 재면 보정이 맞아도 틀리게 나온다
  private func settledTop(_ element: XCUIElement, timeout: TimeInterval = 5) -> CGFloat {
    var last = element.frame.minY
    let end = Date().addingTimeInterval(timeout)
    while Date() < end {
      usleep(300_000)
      let now = element.frame.minY
      if abs(now - last) < 0.5 { return now }
      last = now
    }
    return last
  }
}
