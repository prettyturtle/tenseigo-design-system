import XCTest

/// 굴림 칸 앞쪽 끝의 트리거 — 말풍선이 칸 가장자리 space.3(12) 안으로 당겨진다(아이패드 나눈 화면에서 옆 칸에 덮이지 않게)
@MainActor
final class TooltipEdgeUITests: XCTestCase {
  func testBubbleStaysInsideTheColumn() throws {
    let app = XCUIApplication()
    app.launchArguments += ["-mode.language", "ko", "-mode.motion", "device", "-route", "component:Tooltip"]
    app.launch()
    let save = app.buttons["저장"]
    XCTAssertTrue(save.waitForExistence(timeout: 15), "「저장」 버튼이 없습니다")
    // 창이 아니라 페이지의 굴림 칸과 비교한다 — 아이패드 나눈 화면에서는 칸이 창 가운데쯤에서 시작한다
    let column = app.scrollViews["catalog.scroll"].firstMatch.frame
    XCTAssertFalse(column.isEmpty, "페이지 굴림 칸을 찾지 못했습니다")
    save.press(forDuration: 1.0)
    // 덧붙이는 설명 말풍선은 읽는 요소로 남는다 — 손 뗀 뒤 1.5초 머무는 동안 잰다(느린 CI 에서 존재 확인만으로 1초가 가니 자리를 바로 읽는다)
    let bubble = app.staticTexts["오늘 기록을 기기에 저장해요"]
    XCTAssertTrue(bubble.waitForExistence(timeout: 2), "말풍선이 뜨지 않았습니다")
    let frame = bubble.frame
    XCTAssertGreaterThanOrEqual(frame.minX, column.minX + 12, "말풍선이 칸 앞쪽 밖으로 나갔습니다")
    XCTAssertLessThanOrEqual(frame.maxX, column.maxX - 12, "말풍선이 칸 뒤쪽 밖으로 나갔습니다")
  }
}
