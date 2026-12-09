import XCTest

/// 데모의 주요 화면마다 접근성 검사 — 모드 두 가지(밝게 · 봄, 어둡게 · 가을). 화면은 실제로 눌러 들어가 연다
// hako-debt: 모드마다 앱을 새로 띄우고 흐름을 처음부터 다시 걷는다. 화면이 늘어 한 번에 10분을 넘기면 화면마다 실행 인자로 바로 여는 방식(카탈로그의 -route)으로 바꾼다
@MainActor
final class DemoAccessibilityUITests: XCTestCase {
  override func setUp() {
    super.setUp()
    continueAfterFailure = true
  }

  /// 로그인한 뒤의 화면 — 홈 · 검색 · 알림 · 내 정보 · 설정 · 상세 · 장바구니 · 결제 · 결제 완료
  func testSignedInScreens() {
    for mode in DemoAudit.modes {
      XCTContext.runActivity(named: "\(mode.theme) · \(mode.season)") { _ in
        let app = XCUIApplication.demo(start: "home", theme: mode.theme, season: mode.season)
        app.launch()
        let card = app.card("동아리 선배와 첫 인사")
        guard card.waitForExistence(timeout: 15) else { return XCTFail("홈 피드가 뜨지 않았습니다") }
        DemoAudit.run(app, "홈")

        app.tab("검색").tap()
        if app.searchBox.waitForExistence(timeout: 5) { DemoAudit.run(app, "검색") } else { XCTFail("검색 화면이 열리지 않았습니다") }

        app.tab("알림").tap()
        if app.buttons["모두 읽음으로 표시"].waitForExistence(timeout: 5) { DemoAudit.run(app, "알림") } else { XCTFail("알림 화면이 열리지 않았습니다") }

        app.tab("내 정보").tap()
        let settings = app.buttons.matching(NSPredicate(format: "label BEGINSWITH %@", "설정")).firstMatch
        guard settings.waitForExistence(timeout: 5) else { return XCTFail("내 정보 화면이 열리지 않았습니다") }
        DemoAudit.run(app, "내 정보")

        settings.tap()
        if app.text("화면 모드").waitForExistence(timeout: 5) { DemoAudit.run(app, "설정") } else { XCTFail("설정 화면이 열리지 않았습니다") }
        app.buttons["뒤로"].tap()

        app.tab("홈").tap()
        guard card.waitForExistence(timeout: 5) else { return XCTFail("홈 탭으로 돌아가지 않았습니다") }
        card.tap()
        guard app.text("이런 걸 배워요").waitForExistence(timeout: 5) else { return XCTFail("상세 화면이 열리지 않았습니다") }
        DemoAudit.run(app, "상세", bottomCTA: ["바로 구매", "장바구니 담기"])

        app.buttons["장바구니 담기"].tap()
        let add = app.buttons["장바구니에 담기"]
        guard add.waitForExistence(timeout: 5) else { return XCTFail("수강 기간 시트가 열리지 않았습니다") }
        DemoAudit.run(app, "수강 기간 시트")
        add.tap()
        let cartButton = app.buttons["장바구니, 1개"]
        guard cartButton.waitForExistence(timeout: 5) else { return XCTFail("담은 수가 장바구니 버튼에 없습니다") }
        cartButton.tap()
        guard app.text("합계").waitForExistence(timeout: 5) else { return XCTFail("장바구니 화면이 열리지 않았습니다") }
        // 상세에서 띄운 「장바구니에 담았어요」 토스트가 결제 버튼 위에서 사라지는 중이면 검사가 반쯤 비친 색을 잰다 — 닫힌 뒤에 본다
        if !app.buttons["장바구니 보기"].waitForNonExistence(timeout: 10) { XCTFail("담은 뒤 토스트가 닫히지 않았습니다") }
        DemoAudit.run(app, "장바구니")

        app.buttons["19,000원 결제하기"].tap()
        guard app.text("결제 금액").waitForExistence(timeout: 5) else { return XCTFail("결제 화면이 열리지 않았습니다") }
        DemoAudit.run(app, "결제")

        app.scrollAndTap(app.any("전체 동의"), "전체 동의")
        app.buttons["19,000원 결제하기"].tap()
        let confirm = app.buttons["결제하기"]
        guard confirm.waitForExistence(timeout: 5) else { return XCTFail("결제 확인 창이 열리지 않았습니다") }
        confirm.tap()
        guard app.buttons["첫 장면 시작하기"].waitForExistence(timeout: 10) else { return XCTFail("결제 완료 화면이 열리지 않았습니다") }
        DemoAudit.run(app, "결제 완료")
      }
    }
  }

  /// 로그인 전의 화면 — 온보딩 · 로그인 · 가입
  func testSignedOutScreens() {
    for mode in DemoAudit.modes {
      XCTContext.runActivity(named: "\(mode.theme) · \(mode.season)") { _ in
        let fresh = XCUIApplication.demo(start: "fresh", theme: mode.theme, season: mode.season)
        fresh.launch()
        if fresh.text("한 장면씩 배워요").waitForExistence(timeout: 15) { DemoAudit.run(fresh, "온보딩") } else { XCTFail("온보딩이 열리지 않았습니다") }

        let app = XCUIApplication.demo(start: "login", theme: mode.theme, season: mode.season)
        app.launch()
        guard app.text("다시 만나서 반가워요").waitForExistence(timeout: 15) else { return XCTFail("로그인 화면이 열리지 않았습니다") }
        DemoAudit.run(app, "로그인")

        app.buttons["가입하기"].tap()
        guard app.textFields["닉네임"].waitForExistence(timeout: 5) else { return XCTFail("가입 화면이 열리지 않았습니다") }
        DemoAudit.run(app, "가입")
      }
    }
  }
}
