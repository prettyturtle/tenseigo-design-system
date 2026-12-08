import XCTest

/// 데모 앱 UI 테스트 공용 — 개발 빌드 실행 인자로 시작 화면 · 모드를 고정하고(DemoApp.swift 의 DemoLaunch), 이름으로 요소를 찾는다
@MainActor
extension XCUIApplication {
  /// `start` 는 fresh(스플래시부터) · login(로그인 화면) · home(로그인한 홈)
  static func demo(start: String, theme: String = "light", season: String = "spring") -> XCUIApplication {
    let app = XCUIApplication()
    app.launchArguments += ["-demo.start", start, "-demo.theme", theme, "-demo.season", season, "-demo.language", "ko"]
    return app
  }

  /// 아래 탭 — 배지가 있으면 이름 뒤에 수가 붙으므로 앞부분으로 찾는다
  func tab(_ label: String) -> XCUIElement {
    buttons.matching(NSPredicate(format: "label BEGINSWITH %@", label)).firstMatch
  }

  /// 클래스 카드 — 카드 전체가 버튼이고 이름에 제목 · 설명이 이어진다
  func card(_ title: String) -> XCUIElement {
    buttons.matching(NSPredicate(format: "label CONTAINS %@", title)).firstMatch
  }

  /// 글이 든 요소 — 묶어 읽는 줄(「합계, 19,000원」)이나 알림 안의 글도 찾도록 종류를 가리지 않고 이름에 든 것으로
  func text(_ fragment: String) -> XCUIElement {
    descendants(matching: .any).matching(NSPredicate(format: "label CONTAINS %@", fragment)).firstMatch
  }

  /// 종류를 가리지 않고 이름이 같은 요소(약관 동의 체크박스처럼 종류가 부품마다 다른 것)
  func any(_ label: String) -> XCUIElement {
    descendants(matching: .any).matching(NSPredicate(format: "label == %@", label)).firstMatch
  }

  /// 검색 칸 — 찾기 변형은 textField · searchField 둘 중 하나로 잡힌다
  var searchBox: XCUIElement {
    descendants(matching: .any).matching(
      NSPredicate(format: "label == %@ AND (elementType == %d OR elementType == %d)", "검색", XCUIElement.ElementType.textField.rawValue, XCUIElement.ElementType.searchField.rawValue)
    ).firstMatch
  }

  /// 화면 밖이면 올려 가며 찾아 누른다
  func scrollAndTap(_ element: XCUIElement, _ name: String, file: StaticString = #filePath, line: UInt = #line) {
    guard element.waitForExistence(timeout: 5) else {
      XCTFail("「\(name)」이(가) 없습니다", file: file, line: line)
      return
    }
    for _ in 0..<8 where !element.isHittable { swipeUp() }
    element.tap()
  }
}

@MainActor
extension XCUIElement {
  /// 키보드 초점이 이 칸에 올 때까지 기다린다 — typeText 는 초점이 없는 칸에 치면 바로 실패한다
  func waitForKeyboardFocus(timeout: TimeInterval) -> Bool {
    let focused = XCTNSPredicateExpectation(predicate: NSPredicate(format: "hasKeyboardFocus == true"), object: self)
    return XCTWaiter().wait(for: [focused], timeout: timeout) == .completed
  }
}

/// 접근성 검사 — 걸러 내는 규칙은 카탈로그(ios/Catalog/UITests/CatalogPagesUITests.swift)와 같고, 데모 화면 짜임에서 생기는 아래 막대 가림과 한 줄 말줄임 표(규칙 4)를 더한다
@MainActor
enum DemoAudit {
  static let audits: XCUIAccessibilityAuditType = [.contrast, .elementDetection, .hitRegion, .sufficientElementDescription, .dynamicType, .textClipped, .trait]

  /// 검사할 모드 — 계절 · 밝기를 고정해 날짜나 시뮬레이터 설정에 따라 결과가 달라지지 않게. 밝게 · 어둡게와 색이 가장 다른 두 계절
  static let modes: [(theme: String, season: String)] = [("light", "spring"), ("dark", "autumn")]

  /// `bottomCTA` 는 화면 아래 TBottomCTA 의 버튼 이름 — 주지 않으면 아래 탭 막대(있으면)를 아래 막대로 본다
  static func run(_ app: XCUIApplication, _ name: String, bottomCTA: [String] = []) {
    XCTContext.runActivity(named: "접근성 검사 \(name)") { _ in
      let bar = bottomBar(app, cta: bottomCTA)
      do {
        try app.performAccessibilityAudit(for: audits) { issue in
          let what = issue.element.map { "\(typeName($0.elementType)) '\($0.label)' \($0.frame.debugDescription)" } ?? "요소 없음"
          // 시스템이 그리는 찾기 칸 · 제목 막대의 문제는 부품과 상관없다 — 걸러도 기록은 남긴다
          if isSystemChrome(issue.element) {
            print("접근성 검사 무시(시스템) [\(name)] \(issue.compactDescription) — \(what)")
            return true
          }
          // 꺼진 부품은 대비 기준(WCAG 1.4.3)이 적용되지 않는다 — 흐림이 「꺼짐」의 표시다
          if issue.auditType == .contrast, let e = issue.element, !e.isEnabled {
            print("접근성 검사 무시(꺼짐) [\(name)] \(issue.compactDescription) — \(what)")
            return true
          }
          // 화면 가장자리에 걸린 요소는 보이는 조각만으로 대비를 재 틀린다 — 이 검사는 첫 화면만 보므로 다 보일 때 잴 수 없다
          if issue.auditType == .contrast, let e = issue.element, !app.frame.contains(e.frame) {
            print("접근성 검사 무시(화면 밖) [\(name)] \(issue.compactDescription) — \(what)")
            return true
          }
          // 아래 막대(탭 막대 · 아래 버튼) 밑을 지나는 내용 글은 가려져 있다 — 검사가 막대 색을 바탕으로 읽어 대비가 틀린다. 막대 자신의 요소는 그대로 본다
          if issue.auditType == .contrast, let e = issue.element, let bar, bar.covers(e) {
            print("접근성 검사 무시(아래 막대에 가림) [\(name)] \(issue.compactDescription) — \(what)")
            return true
          }
          // 잘린 글 검사가 요소를 짚지 못한 것(SwiftUI 내부 노드)은 고칠 곳을 알 수 없다 — 기록만 남기고, 요소를 짚은 것은 실패로
          if issue.auditType == .textClipped, issue.element == nil {
            print("접근성 검사 경고(요소 없음) [\(name)] \(issue.compactDescription)")
            return true
          }
          // 규칙 10 — 긴 List 에서 요소를 짚지 못한 큰 글자 · 대비 결과는 시스템 글꼴 줄에서도 똑같이 나는 검사 쪽 오탐이다(ios/Catalog/A11Y-AUDIT.md)
          if [.dynamicType, .contrast].contains(issue.auditType), issue.element == nil {
            print("접근성 검사 경고(요소 없음 · 규칙 10) [\(name)] \(issue.compactDescription)")
            return true
          }
          if issue.auditType == .textClipped, let e = issue.element, let rule = oneLine.first(where: { $0.type == e.elementType && $0.label == e.label }) {
            print("접근성 검사 무시(한 줄 말줄임 · 규칙 4) [\(name)] \(issue.compactDescription) — \(what) · \(rule.why)")
            return true
          }
          print("접근성 검사 [\(name)] \(issue.compactDescription) — \(what)")
          return false
        }
      } catch {
        XCTFail("\(name) 접근성 검사가 멈췄습니다 — \(error)")
      }
    }
  }

  /// 계약이 한 줄 말줄임을 정한 자리(ios/Catalog/A11Y-AUDIT.md 규칙 4) — 잘린 글 검사를 건너뛴다. 부품은 그대로 두고 근거 계약 항목을 함께 적는다
  private static let oneLine: [(type: XCUIElement.ElementType, label: String, why: String)] = [
    (.button, "전체 삭제", "TButton — Button.contract a11y.largeText 「한 줄 유지」"),
    (.button, "장바구니 담기", "TBottomCTA 의 TButton — Button.contract a11y.largeText 「한 줄 유지」"),
    (.button, "장바구니에 담기", "TButton(시트 아래) — Button.contract a11y.largeText 「한 줄 유지」"),
    (.button, "19,000원 결제하기", "TBottomCTA 의 TButton — Button.contract a11y.largeText 「한 줄 유지」"),
    (.staticText, "동아리 선배와 첫 인사", "TTopBar 제목 — TopBar.contract anatomy title 「한 줄 (넘치면 줄임표)」"),
    (.staticText, "내 정보", "TTabBar 라벨 — TabBar.contract a11y.largeText 「라벨은 한 줄 — 넘치면 줄임표」"),
  ]

  private static let tabs = ["홈", "검색", "알림", "내 정보"]

  /// 화면 아래에 붙은 막대 — 덮기 시작하는 높이와 막대에 든 버튼
  @MainActor
  private struct BottomBar {
    let top: CGFloat
    let items: [(label: String, frame: CGRect)]

    /// 막대 밑에 걸친 내용인가 — 막대 버튼 안의 같은 이름 요소(탭 라벨 등)는 막대 자신이라 아니다
    func covers(_ e: XCUIElement) -> Bool {
      let f = e.frame
      guard f.maxY > top else { return false }
      return !items.contains { $0.frame.insetBy(dx: -1, dy: -1).contains(f) && $0.label.hasPrefix(e.label) }
    }
  }

  private static func bottomBar(_ app: XCUIApplication, cta: [String]) -> BottomBar? {
    // 아래 버튼(TBottomCTA)의 바탕은 버튼 위 여백 space.3 과 그 위 흐림 space.6 만큼 더 올라온다(토큰은 UI 테스트에서 못 읽어 값으로)
    let reach: CGFloat = cta.isEmpty ? 0 : 36
    // 탭 막대는 네 탭이 다 있을 때만 — 결제 완료의 「홈으로」가 「홈」 탭으로 잡히지 않게
    let elements = cta.isEmpty ? tabs.map { app.tab($0) } : cta.map { app.buttons[$0] }
    guard elements.allSatisfy({ $0.exists }) else { return nil }
    let items = elements.map { (label: $0.label, frame: $0.frame) }
    guard let top = items.map({ $0.frame.minY }).min() else { return nil }
    return BottomBar(top: top - reach, items: items)
  }

  private static func isSystemChrome(_ element: XCUIElement?) -> Bool {
    guard let element else { return false }
    return [.searchField, .navigationBar].contains(element.elementType)
  }

  private static func typeName(_ t: XCUIElement.ElementType) -> String {
    switch t {
    case .staticText: "글"
    case .button: "단추"
    case .image: "그림"
    case .other: "기타"
    case .cell: "칸"
    default: "종류 \(t.rawValue)"
    }
  }
}
