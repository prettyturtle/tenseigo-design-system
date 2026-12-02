import XCTest

/// 카탈로그의 모든 페이지를 열어 보고 접근성 검사를 한다 — 부품 페이지가 생기면 자동으로 대상에 들어온다(catalog.json 의 「있음」).
/// 페이지는 개발 빌드 실행 인자 `-route` 로 바로 연다(CatalogApp.swift 의 Route.launchArgument)
// hako-debt: 페이지마다 앱을 새로 띄운다(모드 두 가지 × 페이지). 만든 부품이 50개를 넘어 CI 가 30분을 넘기면 분류 페이지에서 눌러 들어가는 방식으로 바꾼다
@MainActor
final class CatalogPagesUITests: XCTestCase {
  private struct Index: Decodable {
    struct Category: Decodable {
      let id: String
      let groups: [Group]
    }
    struct Group: Decodable { let components: [Component] }
    struct Component: Decodable {
      let name: String
      let status: String
    }
    let categories: [Category]
  }

  /// Pages.swift 의 FoundationTopic 과 같아야 한다(web/ui/test/ios-catalog.test.ts 가 대조)
  static let foundations = ["color", "typography", "spacing", "radius", "elevation", "motion", "icons", "seasons"]

  /// 검사할 모드 — 계절 · 밝기를 고정해 날짜나 시뮬레이터 설정에 따라 결과가 달라지지 않게. 밝게 · 어둡게와 색이 가장 다른 두 계절
  private static let modes: [(theme: String, season: String)] = [("light", "spring"), ("dark", "autumn")]

  private static let statuses: Set = ["있음", "아직", "해당 없음"]

  private var index: Index {
    get throws {
      let url = try XCTUnwrap(Bundle(for: CatalogPagesUITests.self).url(forResource: "catalog", withExtension: "json"), "UI 테스트 묶음에 catalog.json 이 없습니다")
      return try JSONDecoder().decode(Index.self, from: Data(contentsOf: url))
    }
  }

  override func setUp() {
    super.setUp()
    continueAfterFailure = true
  }

  /// 모드마다 페이지를 열고, 뜬 것을 확인하고, 접근성 검사 — 한 페이지가 실패해도 다음 페이지로 간다
  private func check(_ route: String?, skipping: XCUIAccessibilityAuditType = []) {
    for mode in Self.modes {
      let name = "\(route ?? "home") [\(mode.theme) · \(mode.season)]"
      XCTContext.runActivity(named: name) { _ in
        do {
          try audit(route: route, mode: mode, name: name, skipping: skipping)
        } catch {
          XCTFail("\(name) 페이지 검사가 멈췄습니다 — \(error)")
        }
      }
    }
  }

  private func audit(route: String?, mode: (theme: String, season: String), name: String, skipping: XCUIAccessibilityAuditType) throws {
    let app = XCUIApplication()
    // 실행 인자는 UserDefaults 의 저장값보다 먼저 읽힌다 — 손으로 써 보다 남은 모드 선택도 덮는다
    app.launchArguments += [
      "-mode.theme", mode.theme, "-mode.season", mode.season, "-mode.density", "app",
      "-mode.textSize", "device", "-mode.motion", "device", "-mode.language", "ko",
    ]
    if let route { app.launchArguments += ["-route", route] }
    app.launch()
    let bar = app.navigationBars.firstMatch
    guard bar.waitForExistence(timeout: 15) else {
      XCTFail("\(name) 페이지가 열리지 않았습니다")
      return
    }
    // 밀어 들어온 페이지면 뒤로 단추가 있다 — 없으면 첫 화면을 그 이름으로 검사하게 되므로 멈춘다
    if route != nil, !bar.buttons.firstMatch.waitForExistence(timeout: 5) {
      XCTFail("\(name) 페이지가 첫 화면 위에 열리지 않았습니다")
      return
    }
    try app.performAccessibilityAudit(for: Self.audits.subtracting(skipping)) { issue in
      let what = issue.element.map { "\(Self.typeName($0.elementType)) '\($0.label)' \($0.frame.debugDescription)" } ?? "요소 없음"
      // 시스템이 그리는 찾기 칸 · 제목 막대의 문제는 부품과 상관없다 — 걸러도 기록은 남긴다
      if Self.isSystemChrome(issue.element) {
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
      // 잘린 글 검사가 요소를 짚지 못한 것(SwiftUI 내부 노드)은 고칠 곳을 알 수 없다 — 기록만 남기고, 요소를 짚은 것은 실패로
      if issue.auditType == .textClipped, issue.element == nil {
        print("접근성 검사 경고(요소 없음) [\(name)] \(issue.compactDescription)")
        return true
      }
      print("접근성 검사 [\(name)] \(issue.compactDescription) — \(what)")
      return false
    }
  }

  private static let audits: XCUIAccessibilityAuditType = [.contrast, .elementDetection, .hitRegion, .sufficientElementDescription, .dynamicType, .textClipped, .trait]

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

  func testHome() {
    check(nil)
  }

  func testFoundations() {
    for f in Self.foundations {
      // 아이콘 격자는 좁은 칸에서 긴 영문 이름(align-horizontal-distribute-center)이 줄바꿈되어 큰 글자 검사가 「일부 미지원」으로 본다 —
      // 칸마다 이름을 읽어 주고(그림 하나로) 조금 큰 글자부터 한 줄 목록으로 바뀌므로 이 페이지만 그 검사를 뺀다
      check("foundation:\(f)", skipping: f == "icons" ? .dynamicType : [])
    }
  }

  func testCategories() throws {
    for c in try index.categories { check("category:\(c.id)") }
  }

  /// 만든 부품은 모두, 아직인 부품은 안내 페이지 하나만
  func testComponents() throws {
    let all = try index.categories.flatMap { $0.groups.flatMap(\.components) }
    let unknown = Set(all.map(\.status)).subtracting(Self.statuses)
    XCTAssertTrue(unknown.isEmpty, "모르는 상태 \(unknown) — 진행표의 상태 이름이 바뀌었으면 이 테스트도 고치세요")
    let built = all.filter { $0.status == "있음" }
    let placeholder = all.first { $0.status == "아직" }
    XCTAssertFalse(built.isEmpty && placeholder == nil, "검사할 부품 페이지가 없습니다")
    var pages = built + [placeholder].compactMap(\.self)
    if let only = Self.only {
      XCTAssertTrue(only.isSubset(of: Set(all.map(\.name))), "CATALOG_ONLY 에 모르는 부품 \(only.subtracting(all.map(\.name)))")
      pages = pages.filter { only.contains($0.name) }
    }
    for c in pages { check("component:\(c.name)") }
  }

  /// 고치는 동안 몇 페이지만 — `TEST_RUNNER_CATALOG_ONLY=Stamp,NameSeal xcodebuild test …`(xcodebuild 가 TEST_RUNNER_ 를 떼고 넘긴다). CI 는 정하지 않아 전부
  private static let only: Set<String>? = ProcessInfo.processInfo.environment["CATALOG_ONLY"].flatMap { v in
    let names = Set(v.split(separator: ",").map { $0.trimmingCharacters(in: .whitespaces) }.filter { !$0.isEmpty })
    return names.isEmpty ? nil : names
  }
}
