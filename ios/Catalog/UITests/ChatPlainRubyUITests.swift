import XCTest

/// 한국어 글 안의 후리가나(plainRuby) — 화면 읽기가 문장을 조각 앞뒤에서 끊지 않고 한 요소로 읽는지, 읽기 가나는 읽지 않는지
@MainActor
final class ChatPlainRubyUITests: XCTestCase {
  func testMixedLineIsOneElement() throws {
    let app = XCUIApplication()
    app.launchArguments += ["-mode.language", "ko", "-mode.motion", "device", "-route", "component:ChatThread"]
    app.launch()
    let more = app.buttons["더 보기"]
    XCTAssertTrue(more.waitForExistence(timeout: 15), "「더 보기」 메뉴가 없습니다")
    more.tap()
    app.buttons["설명 섞기"].tap()

    let sentence = "자기소개에서는 먼저 「名前」를 말해요. 이름이라는 뜻이에요.\n아래 대사를 듣고 따라 해 보세요."
    let line = app.descendants(matching: .any).matching(NSPredicate(format: "label == %@", sentence)).firstMatch
    XCTAssertTrue(line.waitForExistence(timeout: 5), "후리가나가 섞인 설명이 한 요소로 읽히지 않습니다")
    shot("chat-plain-ruby")
    // 조각만 따로 떨어진 요소 · 읽기 가나가 없어야 한다
    let pieces = app.descendants(matching: .any).matching(NSPredicate(format: "label == '名前' OR label CONTAINS 'なまえ' OR label == '「' OR label BEGINSWITH '」를'"))
    XCTAssertEqual(pieces.count, 0, "문장이 후리가나 조각 앞뒤로 나뉘어 읽힙니다")
    // 학습자가 친 글(plainRuby: false)은 { | } 를 글 그대로
    XCTAssertTrue(app.descendants(matching: .any).matching(NSPredicate(format: "label CONTAINS '{뭐|라고}'")).firstMatch.exists, "plainRuby: false 인 말이 글 그대로가 아닙니다")

    try app.performAccessibilityAudit(for: [.contrast, .textClipped, .dynamicType, .elementDetection]) { issue in
      // 이 테스트는 섞은 설명 줄만 본다 — 페이지의 다른 줄은 카탈로그 페이지 검사가 맡는다
      // 요소를 짚지 못한 결과는 이 줄의 것인지 알 수 없다(iOS 26 의 글자 인식 — ios/Catalog/A11Y-AUDIT.md 규칙 20)
      guard let e = issue.element else { return issue.auditType == .elementDetection }
      return !e.label.hasPrefix("자기소개에서는")
    }

    // 후리가나 대사(TRubyText)도 대화 줄 안에서 글자 칸이 따로 읽히지 않는다 — 펼친 뒤
    let reveals = app.buttons.matching(identifier: "글자로 보기")
    XCTAssertGreaterThan(reveals.count, 0, "「글자로 보기」 가 없습니다")
    reveals.element(boundBy: reveals.count - 1).tap()
    XCTAssertTrue(app.descendants(matching: .any).matching(NSPredicate(format: "label == 'わたしの名前はミンジです。'")).firstMatch.waitForExistence(timeout: 3), "펼친 대사가 한 요소로 읽히지 않습니다")
    let glyphs = app.descendants(matching: .any).matching(NSPredicate(format: "label == '名' OR label == 'の' OR label == 'ミ' OR label == '前'"))
    XCTAssertEqual(glyphs.count, 0, "후리가나 대사의 글자 칸이 따로 읽힙니다")

    // 글 문단 모양(튜터)에서도 섞은 설명은 한 요소
    app.switches["튜터 모양"].tap()
    XCTAssertTrue(line.waitForExistence(timeout: 3), "글 문단 모양에서 섞은 설명이 한 요소로 읽히지 않습니다")
    XCTAssertEqual(pieces.count, 0, "글 문단 모양에서 문장이 나뉘어 읽힙니다")
  }

  /// SHOT_DIR 을 주면 그 폴더에 화면을 남긴다 — 사람이 모양을 볼 때
  private func shot(_ name: String) {
    guard let dir = ProcessInfo.processInfo.environment["SHOT_DIR"] else { return }
    try? XCUIScreen.main.screenshot().pngRepresentation.write(to: URL(fileURLWithPath: dir).appendingPathComponent("\(name).png"))
  }
}
