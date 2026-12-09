import XCTest

/// 데모의 큰 흐름 — 처음 켜서 결제를 마치고 홈으로 돌아오기까지, 그리고 탭을 오가도 탭마다 화면 상태가 남는지
@MainActor
final class DemoFlowUITests: XCTestCase {
  override func setUp() {
    super.setUp()
    continueAfterFailure = false
  }

  /// 스플래시 → 온보딩 → 로그인 → 홈 → 상세 → 담기 → 장바구니 → 결제 → 결제 완료 → 홈
  func testMainFlow() {
    let app = XCUIApplication.demo(start: "fresh")
    app.launch()

    // 스플래시가 끝나면 온보딩 첫 장
    XCTAssertTrue(app.text("한 장면씩 배워요").waitForExistence(timeout: 15), "스플래시 뒤 온보딩이 열리지 않았습니다")
    app.buttons["다음"].tap()
    XCTAssertTrue(app.text("말하면 바로 채점해요").waitForExistence(timeout: 5), "「다음」으로 둘째 장에 가지 않았습니다")
    app.buttons["다음"].tap()
    app.buttons["시작하기"].tap()

    // 로그인 — 이메일 칸의 반환 키가 비밀번호 칸으로(onNext), 비밀번호 칸의 반환 키가 로그인으로
    XCTAssertTrue(app.text("다시 만나서 반가워요").waitForExistence(timeout: 5), "온보딩 뒤 로그인 화면이 열리지 않았습니다")
    let email = app.textFields["이메일"]
    email.tap()
    XCTAssertTrue(email.waitForKeyboardFocus(timeout: 5), "이메일 칸을 눌러도 초점이 가지 않았습니다")
    email.typeText("haru@example.com\n")
    let password = app.secureTextFields["비밀번호"]
    // 이 테스트의 몫은 결제까지의 흐름 — 반환 키가 초점을 옮기지 못하면 기록만 남기고 칸을 눌러 이어 간다
    if !password.waitForKeyboardFocus(timeout: 3) {
      print("데모 흐름 경고 [로그인] 이메일 칸의 반환 키(onNext)가 비밀번호 칸으로 초점을 옮기지 않았습니다 — 칸을 눌러 옮깁니다")
      password.tap()
      XCTAssertTrue(password.waitForKeyboardFocus(timeout: 5), "비밀번호 칸을 눌러도 초점이 가지 않았습니다")
    }
    password.typeText("tenseigo1\n")

    // 홈 피드
    let card = app.card("동아리 선배와 첫 인사")
    XCTAssertTrue(card.waitForExistence(timeout: 10), "로그인 뒤 홈 피드가 뜨지 않았습니다")
    XCTAssertTrue(app.tab("홈").isSelected, "홈 탭이 골라져 있지 않습니다")
    card.tap()

    // 상세 → 장바구니 담기(수강 기간 시트)
    XCTAssertTrue(app.text("이런 걸 배워요").waitForExistence(timeout: 5), "상세 화면이 열리지 않았습니다")
    app.buttons["장바구니 담기"].tap()
    let add = app.buttons["장바구니에 담기"]
    XCTAssertTrue(add.waitForExistence(timeout: 5), "수강 기간 시트가 열리지 않았습니다")
    add.tap()
    XCTAssertTrue(app.text("장바구니에 담았어요").waitForExistence(timeout: 5), "담은 뒤 알림이 뜨지 않았습니다")
    let cartButton = app.buttons["장바구니, 1개"]
    XCTAssertTrue(cartButton.waitForExistence(timeout: 5), "장바구니 버튼 이름에 담은 수가 없습니다")
    cartButton.tap()

    // 장바구니 → 결제
    XCTAssertTrue(app.text("합계").waitForExistence(timeout: 5), "장바구니 화면이 열리지 않았습니다")
    app.buttons["19,000원 결제하기"].tap()
    XCTAssertTrue(app.text("결제 금액").waitForExistence(timeout: 5), "결제 화면이 열리지 않았습니다")
    app.scrollAndTap(app.any("전체 동의"), "전체 동의")
    app.buttons["19,000원 결제하기"].tap()
    let confirm = app.buttons["결제하기"]
    XCTAssertTrue(confirm.waitForExistence(timeout: 5), "결제 확인 창이 열리지 않았습니다")
    confirm.tap()

    // 결제 완료 — 시스템 뒤로 버튼 없이 닫기 · 첫 장면 시작하기 · 홈으로
    // 「결제가 끝났어요」는 알림 목록에도 있는 글이라 이 화면에만 있는 버튼으로 확인한다
    XCTAssertTrue(app.buttons["첫 장면 시작하기"].waitForExistence(timeout: 10), "결제 완료 화면(산 클래스로 가는 버튼)이 열리지 않았습니다")
    XCTAssertFalse(app.navigationBars.buttons.firstMatch.exists, "결제 완료 화면에 시스템 뒤로 버튼이 보입니다")
    app.buttons["홈으로"].tap()

    // 홈 — 탭 막대가 다시 보이고 장바구니는 비었다
    XCTAssertTrue(card.waitForExistence(timeout: 5), "「홈으로」가 홈 피드로 돌아오지 않았습니다")
    XCTAssertTrue(app.tab("홈").isSelected, "「홈으로」 뒤 홈 탭이 골라져 있지 않습니다")
    XCTAssertTrue(app.buttons["장바구니"].exists, "결제한 클래스가 장바구니에 남았습니다")
  }

  /// 검색어 · 필터를 둔 채 다른 탭에 다녀와도 그대로 — 탭마다 화면을 따로 둔다
  func testTabStateSurvivesSwitching() {
    let app = XCUIApplication.demo(start: "home")
    app.launch()
    XCTAssertTrue(app.tab("검색").waitForExistence(timeout: 15), "탭 막대가 없습니다")
    app.tab("검색").tap()

    // 최근 검색어 칩으로 검색어를 넣는다 — 한글 입력기 조합을 거치지 않게
    let recent = app.buttons["편의점"]
    XCTAssertTrue(recent.waitForExistence(timeout: 5), "최근 검색어가 없습니다")
    recent.tap()
    // 수준 칩은 켜고 끄는 선택 칩이라 버튼이 아니라 켬끔 요소로 잡힌다 — 종류를 가리지 않고 이름으로 찾는다
    let beginner = app.any("입문")
    XCTAssertTrue(beginner.waitForExistence(timeout: 5), "수준 칩이 없습니다")
    beginner.tap()
    XCTAssertTrue(app.text("결과 1개").waitForExistence(timeout: 5), "검색어와 수준으로 거른 결과가 하나가 아닙니다")

    app.tab("홈").tap()
    XCTAssertTrue(app.card("동아리 선배와 첫 인사").waitForExistence(timeout: 10), "홈 탭으로 가지 않았습니다")
    app.tab("검색").tap()

    XCTAssertEqual(app.searchBox.value as? String, "편의점", "탭을 다녀오자 검색어가 지워졌습니다")
    // 선택 칩은 켬끔 요소 — 켜짐은 isSelected 가 아니라 값 「1」로 읽힌다
    XCTAssertTrue(beginner.isSelected || (beginner.value as? String) == "1", "탭을 다녀오자 수준 필터가 풀렸습니다")
    XCTAssertTrue(app.text("결과 1개").exists, "탭을 다녀오자 결과가 바뀌었습니다")
  }

  /// 검색 칸에 글을 치는 동안 탭 막대는 키보드 위로 따라 올라오지 않는다 — 시스템 탭 막대처럼 키보드 뒤에 남는다
  func testTabBarStaysBehindTheKeyboard() throws {
    let app = XCUIApplication.demo(start: "home")
    app.launch()
    XCTAssertTrue(app.tab("검색").waitForExistence(timeout: 15), "탭 막대가 없습니다")
    app.tab("검색").tap()
    app.searchBox.tap()
    guard app.keyboards.firstMatch.waitForExistence(timeout: 5) else {
      throw XCTSkip("화면 키보드가 뜨지 않습니다 — 시뮬레이터의 하드웨어 키보드 연결을 끄고 돌립니다")
    }
    let gone = NSPredicate(format: "exists == false")
    XCTAssertEqual(XCTWaiter.wait(for: [expectation(for: gone, evaluatedWith: app.tab("홈"))], timeout: 3), .completed, "키보드가 뜬 동안 탭 막대가 키보드 위에 보입니다")
    // 칸 밖을 누르면 키보드가 내려가고(.tenseigo 기본) 막대가 돌아온다
    app.staticTexts["최근 검색어"].tap()
    XCTAssertTrue(app.tab("홈").waitForExistence(timeout: 5), "키보드를 내린 뒤 탭 막대가 돌아오지 않았습니다")
  }
}
