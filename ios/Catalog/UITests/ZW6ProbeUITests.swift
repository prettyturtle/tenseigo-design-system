import XCTest

// 임시 작업용(w6) — 커밋하지 않는다. W6_ONLY=이름,이름 일 때만 그 부품 페이지를 검사한다
@MainActor
final class ZW6ProbeUITests: XCTestCase {
  private static let modes: [(theme: String, season: String)] = [("light", "spring"), ("dark", "autumn")]

  func testProbe() throws {
    let env = ProcessInfo.processInfo.environment
    guard let only = env["W6_ONLY"], !only.isEmpty else { throw XCTSkip("W6_ONLY 없음") }
    continueAfterFailure = true
    let dump = env["W6_DUMP"] == "1"
    let modes = env["W6_LIGHT"] == "1" ? [Self.modes[0]] : Self.modes
    for raw in only.split(separator: ",") {
      let route = raw.contains(":") ? String(raw) : "component:\(raw)"
      for mode in modes {
        let name = "\(route) [\(mode.theme) · \(mode.season)]"
        let app = XCUIApplication()
        app.launchArguments += [
          "-mode.theme", mode.theme, "-mode.season", mode.season, "-mode.density", "app",
          "-mode.textSize", "device", "-mode.motion", "device", "-mode.language", "ko", "-route", route,
        ]
        app.launch()
        guard app.navigationBars.firstMatch.waitForExistence(timeout: 15) else { XCTFail("\(name) 안 열림"); continue }
        _ = app.navigationBars.firstMatch.buttons.firstMatch.waitForExistence(timeout: 5)
        if dump { print("W6DUMP [\(name)]\n\(app.debugDescription)") }
        try app.performAccessibilityAudit(for: [.contrast, .elementDetection, .hitRegion, .sufficientElementDescription, .dynamicType, .textClipped, .trait]) { issue in
          let what = issue.element.map { "\($0.elementType.rawValue) '\($0.label)' \($0.frame.debugDescription) enabled=\($0.isEnabled)" } ?? "요소 없음"
          if let e = issue.element, [.searchField, .navigationBar].contains(e.elementType) { return true }
          if issue.auditType == .contrast, let e = issue.element, !e.isEnabled {
            print("W6 무시(꺼짐) [\(name)] \(issue.compactDescription) — \(what)")
            return true
          }
          if issue.auditType == .contrast, let e = issue.element, !app.frame.contains(e.frame) {
            print("W6 무시(화면 밖) [\(name)] \(issue.compactDescription) — \(what)")
            return true
          }
          if issue.auditType == .textClipped, issue.element == nil {
            print("W6 경고(요소 없음) [\(name)] \(issue.compactDescription)")
            return true
          }
          print("W6 [\(name)] \(issue.compactDescription) — \(what)")
          return false
        }
      }
    }
  }
}
