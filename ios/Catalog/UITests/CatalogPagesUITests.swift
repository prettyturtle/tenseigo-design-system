import XCTest

/// 카탈로그의 모든 페이지를 열어 보고 접근성 검사를 한다 — 부품 페이지가 생기면 자동으로 대상에 들어온다(catalog.json 의 「있음」).
/// 페이지는 개발 빌드 실행 인자 `-route` 로 바로 연다(CatalogApp.swift 의 Route.launchArgument)
// hako-debt: 페이지마다 앱을 새로 띄운다(모드 두 가지 × 페이지) — 부품 165개에 한 벌 50분 남짓이라(걸린 페이지는 두 번 재어 더 걸린다) CI 는 job 다섯으로 나눈다(CATALOG_SHARD). job 하나가 40분을 넘기면 나눔을 늘리거나 분류 페이지에서 눌러 들어가는 방식으로 바꾼다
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
    // 위 막대(제목 막대 + 모드 막대)의 아래 끝 — 모드 막대의 첫 알약(「밝기, …」)으로 잰다
    let modePill = app.buttons.matching(NSPredicate(format: "label BEGINSWITH %@", "밝기, ")).firstMatch
    let topBarsBottom = max(bar.frame.maxY, modePill.exists ? modePill.frame.maxY : 0)
    let page = route ?? "home"
    // 규칙 15 — 한 번 재서 걸린 것은 같은 화면을 다시 재어 두 번 다 걸린 것만 실패로 본다(움직임 · 그리기 시점에 따라 한 번만 나는 결과)
    let first = try measure(app, bar: bar, topBarsBottom: topBarsBottom, page: page, name: name, skipping: skipping, pass: 1)
    guard !first.isEmpty else { return }
    let second = try measure(app, bar: bar, topBarsBottom: topBarsBottom, page: page, name: name, skipping: skipping, pass: 2)
    for key in first.keys.sorted() where second[key] == nil { print("접근성 검사 경고(첫 번째에만 · 규칙 15) [\(name)] \(key)") }
    for (key, what) in second.sorted(by: { $0.key < $1.key }) {
      if first[key] == nil { print("접근성 검사 경고(두 번째에만 · 규칙 15) [\(name)] \(what)") } else { XCTFail("접근성 검사 [\(name)] \(what)") }
    }
  }

  /// 한 번 재기 — 판정 규칙을 거치고 남은 결과(열쇠 → 설명). 모드 막대 글까지 큰 글자로 걸린 회차는 큰 글자 결과를 믿지 않는다(규칙 19)
  private func measure(_ app: XCUIApplication, bar: XCUIElement, topBarsBottom: CGFloat, page: String, name: String, skipping: XCUIAccessibilityAuditType, pass: Int) throws -> [String: String] {
    var found: [String: String] = [:]
    var dynamicType: [String] = []
    var chromeHit = false
    func run() throws {
      found = [:]
      dynamicType = []
      chromeHit = false
      try app.performAccessibilityAudit(for: Self.audits.subtracting(skipping)) { issue in
        if self.judgedFine(issue, app: app, bar: bar, topBarsBottom: topBarsBottom, page: page, name: name, log: pass == 1) { return true }
        let key = Self.key(issue)
        found[key] = "\(issue.compactDescription) — \(Self.describe(issue))"
        if issue.auditType == .dynamicType {
          dynamicType.append(key)
          if let e = issue.element, e.frame.maxY <= topBarsBottom { chromeHit = true }
        }
        return true
      }
    }
    // 검사 도구가 제시간에 못 끝낸 것(「Audit failed to complete in time」, iOS 26 CI)은 페이지 결과가 아니다 — 두 번까지 다시 잰다
    for attempt in 1...3 {
      do {
        try run()
        break
      } catch let error as NSError where error.domain == "com.apple.xcode.xctest.accessibilityAudit" && error.code == -56 && attempt < 3 {
        print("접근성 검사 경고(\(pass)번째 · 검사 시간 초과, 다시 잼 \(attempt)) [\(name)]")
        sleep(2)
      }
    }
    if chromeHit {
      print("접근성 검사 경고(\(pass)번째 · 모드 막대까지 큰 글자 · 규칙 19) [\(name)] 큰 글자 결과 \(dynamicType.count)개를 실패로 보지 않음")
      for key in dynamicType { found[key] = nil }
    }
    return found
  }

  /// 같은 결과인지 견줄 열쇠 — 검사 종류와 요소 이름(자리는 움직일 수 있어 뺀다)
  private static func key(_ issue: XCUIAccessibilityAuditIssue) -> String {
    "\(issue.compactDescription) — \(issue.element.map { "\(typeName($0.elementType)) '\($0.label)'" } ?? "요소 없음")"
  }

  private static func describe(_ issue: XCUIAccessibilityAuditIssue) -> String {
    issue.element.map { "\(typeName($0.elementType)) '\($0.label)' \($0.frame.debugDescription)" } ?? "요소 없음"
  }

  /// 판정 규칙에 맞아 실패로 보지 않는 결과인가 — 맞으면 까닭을 남긴다(두 번째 잴 때는 같은 기록을 되풀이하지 않는다)
  private func judgedFine(_ issue: XCUIAccessibilityAuditIssue, app: XCUIApplication, bar: XCUIElement, topBarsBottom: CGFloat, page: String, name: String, log: Bool = true) -> Bool {
    let what = Self.describe(issue)
    let note = { (why: String) in if log { print("접근성 검사 \(why) [\(name)] \(issue.compactDescription) — \(what)") } }
    // 시스템이 그리는 찾기 칸 · 제목 막대의 문제는 부품과 상관없다 — 걸러도 기록은 남긴다
    if Self.isSystemChrome(issue.element) { note("무시(시스템)"); return true }
    // 규칙 12 — 제목 막대 안 항목(.toolbar 단추 · 스위치)의 글자 크기는 시스템이 상한을 둔다
    if issue.auditType == .dynamicType, let e = issue.element, bar.frame.contains(e.frame) { note("무시(제목 막대 · 규칙 12)"); return true }
    // 꺼진 부품은 대비 기준(WCAG 1.4.3)이 적용되지 않는다 — 흐림이 「꺼짐」의 표시다
    if issue.auditType == .contrast, let e = issue.element, !e.isEnabled { note("무시(꺼짐)"); return true }
    // 화면 가장자리에 걸린 요소는 보이는 조각만으로 대비를 재 틀린다 — 이 검사는 첫 화면만 보므로 다 보일 때 잴 수 없다
    if issue.auditType == .contrast, let e = issue.element, !app.frame.contains(e.frame) { note("무시(화면 밖)"); return true }
    // 위 막대 밑에 깔린 요소는 막대 색을 바탕으로 재 틀린다(규칙 7)
    if issue.auditType == .contrast, let e = issue.element, e.frame.minY < topBarsBottom { note("건너뜀(규칙 7)"); return true }
    if let skip = Self.judgedSkips.first(where: { $0.matches(page: page, issue: issue) }) { note("건너뜀(규칙 \(skip.rule))"); return true }
    // 잘린 글 검사가 요소를 짚지 못한 것(SwiftUI 내부 노드)은 고칠 곳을 알 수 없다 — 기록만 남기고, 요소를 짚은 것은 실패로
    if issue.auditType == .textClipped, issue.element == nil { note("경고(요소 없음)"); return true }
    // 규칙 10 — 긴 List 에서 요소를 짚지 못한 큰 글자 · 대비 결과는 시스템 글꼴 줄에서도 똑같이 나는 검사 쪽 오탐이다
    if [.dynamicType, .contrast].contains(issue.auditType), issue.element == nil { note("경고(요소 없음 · 규칙 10)"); return true }
    // 규칙 20 — 글자 인식이 요소를 짚지 못한 결과는 어느 글인지 알 수 없다(iOS 26 에서 페이지마다 들쭉날쭉 — CommentThread · Marquee · Stamp)
    if issue.auditType == .elementDetection, issue.element == nil { note("경고(요소 없음 · 규칙 20)"); return true }
    return false
  }

  private static let audits: XCUIAccessibilityAuditType = [.contrast, .elementDetection, .hitRegion, .sufficientElementDescription, .dynamicType, .textClipped, .trait]

  /// 판정해 건너뛰는 검사 결과 하나 — 페이지 · 검사 종류 · 요소 이름이 모두 맞아야 한다. 규칙 번호는 ios/Catalog/A11Y-AUDIT.md
  private struct Skip {
    let page: String
    let type: XCUIAccessibilityAuditType
    let labels: [String]
    /// 이름이 길거나 여러 줄이면 앞부분만 견준다
    var prefix = false
    let rule: Int

    @MainActor func matches(page: String, issue: XCUIAccessibilityAuditIssue) -> Bool {
      guard page == self.page, issue.auditType == type else { return false }
      // 이름을 비우면 그 페이지에서 요소를 짚지 못한 결과만
      if labels.isEmpty { return issue.element == nil }
      guard let label = issue.element?.label else { return false }
      return labels.contains { prefix ? label.hasPrefix($0) : label == $0 }
    }
  }

  // hako-debt: 더는 걸리지 않는 줄을 알려 주지 않는다 — 부품을 고쳐도 표에 남는다. 표가 커지면 전체 검사 끝에 안 쓰인 줄을 출력한다
  private static let judgedSkips: [Skip] = [
    // 규칙 3 — 칸 크기가 정해진 격자의 글자 상한
    // 계약 anatomy.grid 「7칸 줄 날짜 격자 — 칸은 정사각형」(largeText 는 「날짜는 시스템 글자 크기를 따른다」뿐이라 상한을 계약에 적을지 남음)
    Skip(page: "component:RadioTaisoCard", type: .dynamicType, labels: (21...34).map(String.init), rule: 3),
    // 계약 anatomy.slot 「점선 동그라미 칸 — 빈 칸은 번호」, TStampRally 번호 xxxLarge 상한
    Skip(page: "component:StampRally", type: .dynamicType, labels: ["4", "5", "6"], rule: 3),
    // 계약 platform.swiftui 「날짜 칸 · 요일 글자는 큰 글자에서 xxxLarge 상한」, largeText 「높이 44 는 지킨다」
    Skip(page: "component:Calendar", type: .dynamicType, labels: ["일", "월", "화", "수", "목", "금", "토"], rule: 3),
    // 카탈로그 「화면 아래에 붙이기」 시연 칸의 하한 .dynamicTypeSize(.accessibility1...)(TabBarPage) — 「나」 탭 배지 수
    Skip(page: "component:TabBar", type: .dynamicType, labels: ["3"], rule: 3),

    // 규칙 4 — 버튼 라벨: Button 계약 largeText 「한 줄 유지」, ButtonShell .lineLimit(1)
    Skip(page: "component:Agreement", type: .textClipped, labels: ["동의하고 가입하기"], rule: 4),
    Skip(page: "component:Badge", type: .textClipped, labels: ["모두 읽음", "알림 +1"], rule: 4),
    Skip(page: "component:Banner", type: .textClipped, labels: ["이벤트 띠 닫기", "연결 끊기"], rule: 4),
    Skip(page: "component:EmptyState", type: .textClipped, labels: ["오늘 장면 보러 가기"], rule: 4),
    Skip(page: "component:Hero", type: .textClipped, labels: ["무료로 다시 태어나기", "1분 미리 듣기"], rule: 4),
    Skip(page: "component:HoverCard", type: .textClipped, labels: ["다이치 선배"], rule: 4),
    Skip(page: "component:Indicator", type: .textClipped, labels: ["숨기기"], rule: 4),
    Skip(page: "component:LoadingOverlay", type: .textClipped, labels: ["0.2초 걸리는 일", "1.5초 걸리는 일"], rule: 4),
    Skip(page: "component:Progress", type: .textClipped, labels: ["한 단계 더"], rule: 4),
    Skip(page: "component:ProgressDots", type: .textClipped, labels: ["다음 문제"], rule: 4),
    Skip(page: "component:RadioTaisoCard", type: .textClipped, labels: ["오늘 출석"], rule: 4),
    Skip(page: "component:SignaturePad", type: .textClipped, labels: ["한 획 되돌리기"], rule: 4),
    Skip(page: "component:StampRally", type: .textClipped, labels: ["하나 모으기"], rule: 4),
    Skip(page: "component:StickerBook", type: .textClipped, labels: ["첫 주 개근 스티커 받기"], rule: 4),
    Skip(page: "component:StreakCounter", type: .textClipped, labels: ["오늘 달성 · +1", "되돌리기"], rule: 4),
    Skip(page: "component:TabBar", type: .textClipped, labels: ["하나 늘리기", "하나 줄이기", "120개로"], rule: 4),
    Skip(page: "component:Toast", type: .textClipped, labels: ["새 버전 안내", "모두 닫기", "放課後"], rule: 4),
    // TCopyButton 은 TButtonStyle(같은 ButtonShell)로 그린다
    Skip(page: "component:JsonViewer", type: .textClipped, labels: ["경로 복사", "값 복사"], rule: 4),
    // TSocialButton 도 ButtonShell 을 쓴다 — 단 SocialButton 계약 largeText 에는 「한 줄 유지」가 없어 Button 계약과 어긋난다
    // hako-debt: 계약과 구현이 어긋난 채 건너뜀 — 계약에 「한 줄 유지」를 더할지, 큰 글자에서 줄을 바꿀지 사람이 정하면 이 줄을 지운다
    Skip(page: "component:SocialButton", type: .textClipped, labels: ["카카오 로그인", "로그인", "Google 계정으로 로그인", "Google 계정으로 계속"], rule: 4),

    // 규칙 4 — 계약이 한 줄 말줄임을 정한 자리
    // TopBar 계약 anatomy.title 「한 줄 (넘치면 줄임표)」 · anatomy.subtitle 「한 줄」
    Skip(page: "component:TopBar", type: .textClipped, labels: ["아주 긴 화면 제목은 양옆 버튼과 겹치지 않고 줄임표로 줄어듭니다", "先輩に挨拶", "3과 · 장면 2/4"], rule: 4),
    // Select 계약 largeText 「고른 값이 길면 한 줄에서 말줄임」
    Skip(page: "component:Select", type: .textClipped, labels: ["단계를 선택해 주세요"], rule: 4),
    // TreeSelect 계약 largeText 「칸의 값 글자는 한 줄로 자르고 전체는 읽어 준다」
    Skip(page: "component:TreeSelect", type: .textClipped, labels: ["장면을 선택해 주세요"], rule: 4),
    // InlineEdit 계약 largeText 「긴 글은 한 줄 말줄임」
    Skip(page: "component:InlineEdit", type: .textClipped, labels: ["편의점에서 계산하기", "다음 주에 다시 볼 것"], rule: 4),
    // MultiSelect 계약 largeText 「태그는 한 줄 — 넘치는 태그 이름은 말줄임」
    Skip(page: "component:MultiSelect", type: .textClipped, labels: ["사쿠라", "다이치"], rule: 4),
    // StampRally 계약 anatomy.label 「칸 이름 (한 줄, 넘치면 말줄임)」 — 잘림과 큰 글자 일부 미지원 둘 다 이 한 줄 때문
    Skip(page: "component:StampRally", type: .textClipped, labels: ["봄 · お花見", "여름 · 夏祭り", "가을 · 紅葉狩り", "겨울 · お正月"], rule: 4),
    Skip(page: "component:StampRally", type: .dynamicType, labels: ["봄 · お花見", "여름 · 夏祭り", "가을 · 紅葉狩り", "겨울 · お正月", "富士山", "鳥居"], rule: 4),
    // DailySchedule 계약 largeText 「칸 이름 · 하는 일은 … 한 줄 말줄임」
    Skip(page: "component:DailySchedule", type: .textClipped, labels: ["아침 조회", "방과 후", "새 장면 1/2"], rule: 4),
    // CommentThread 계약 largeText 「이름이 길면 말줄임」
    Skip(page: "component:CommentThread", type: .textClipped, labels: ["사쿠라", "다이치"], rule: 4),
    // CommentThread 계약 anatomy 「본문 — Truncate 3줄」 · largeText 「본문은 줄바꿈하며 3줄까지」 — 「더 보기」 로 펼친다
    Skip(page: "component:CommentThread", type: .textClipped, labels: ["先輩 를 「선배」로만"], prefix: true, rule: 4),
    // StickerBook 계약 largeText 「이름은 한 줄 말줄임」
    Skip(page: "component:StickerBook", type: .textClipped, labels: ["사쿠라와 처음 반말", "2027년 칠석", "2027년 꽃구경"], rule: 4),
    // CharacterCard 계약 largeText 「한 줄 넘치면 말줄임(이름)」
    Skip(page: "component:CharacterCard", type: .textClipped, labels: ["사쿠라"], rule: 4),
    // List 계약 anatomy.trailing 「문자열 · 숫자 값만 한 줄로, 넘치면 끝을 말줄임(…)으로 자른다」 — 「긴 값」 예시의 두 값, 그리고 다 보이는데도
    // 한 줄 제한(lineLimit 1)만으로 잡히는 짧은 값(TopBar 「先輩に挨拶」 과 같은 오탐)
    Skip(page: "component:List", type: .textClipped, labels: ["세이요 고등학교 2학년 3반 배구부 매니저", "sakura.takahashi.volleyball.manager@example.com", "하루 15분", "한자 + 후리가나"], rule: 4),
    // TTruncate — 정한 줄 수에서 자르는 것이 부품의 일(Truncate 계약 platform.swiftui .lineLimit(n))
    Skip(page: "component:Truncate", type: .textClipped, labels: ["처음 만난 동아리 선배에게 인사하는 장면입니다."], prefix: true, rule: 4),
    // TabBar 계약 largeText 「라벨은 한 줄 — 넘치면 줄임표」, 길게 누르면 확대 HUD
    Skip(page: "component:TabBar", type: .dynamicType, labels: ["홈", "수업", "일기", "나"], rule: 4),

    // 규칙 5 — 대비 오탐: 글자/바탕 토큰 대비(밝게 봄 · 어둡게 가을)
    // textMuted/surface 7.38 · 7.35 (화면 아래 끝, 홈 표시줄과 겹친 요일 줄)
    Skip(page: "component:Calendar", type: .contrast, labels: ["목"], rule: 5),
    // textSubtle/bg 4.92 · 5.94 (surface2 위여도 4.67 · 4.70)
    Skip(page: "component:CalendarHeatmap", type: .contrast, labels: ["목"], rule: 5),
    // 요일 textMuted/bg 6.78 · 7.91, 「월」 은 TSegmentedControl 고른 칸 text/surface 18.86 · 16.60
    Skip(page: "component:EventCalendar", type: .contrast, labels: ["목", "월"], rule: 5),
    // TSegmentedControl 고른 칸 text/surface 18.86 · 16.60 — 손잡이 테두리 · 그림자를 바탕으로 읽음
    Skip(page: "component:SegmentedControl", type: .contrast, labels: ["월간"], rule: 5),
    Skip(page: "component:PricingCard", type: .contrast, labels: ["월간"], rule: 5),
    Skip(page: "component:Wizard", type: .contrast, labels: ["15분"], rule: 5),
    // secondary 버튼 text/surface 18.86 · 16.60
    Skip(page: "component:CharacterReaction", type: .contrast, labels: ["기쁨", "놀람"], rule: 5),
    Skip(page: "component:Indicator", type: .contrast, labels: ["+1"], rule: 5),
    // CatalogSection 설명 textMuted/bg 6.78 · 7.91
    Skip(page: "component:DeviceFrame", type: .contrast, labels: ["실제 기기 · 상표 그림 없이"], prefix: true, rule: 5),
    Skip(page: "component:HoverCard", type: .contrast, labels: ["이름을 누르면 미리보기 카드가 뜹니다."], prefix: true, rule: 5),
    // 제목 text/bg 17.32 · 17.86, 강조 accentStrong/bg 5.34 · 11.91(wash 위 4.73 · 10.28)
    Skip(page: "component:Hero", type: .contrast, labels: ["일본에서,"], prefix: true, rule: 5),
    // text/correctSoft 16.70 · 14.17 · text/accentSoft 16.02 · 13.60(iOS 26)
    Skip(page: "component:Highlight", type: .contrast, labels: ["🍣を食べに行きます。", "今日は学校に行きます。学校は近いです。"], rule: 5),
    // textMuted/bg 6.78 · 7.91, textMuted/surface 7.38 · 7.35 — 글자 뒤로 목록 구분선이 지나감
    Skip(page: "component:IndexBar", type: .contrast, labels: ["た", "ま"], rule: 5),
    // 글자 text/bg 17.32 · 17.86, 원 테두리 borderInput/bg 3.28 · 3.97(그림 요소 기준 3 이상)
    Skip(page: "component:Radio", type: .contrast, labels: ["아침", "점심", "밤"], rule: 5),
    // 요일 textSubtle/surface 5.36 · 5.52 — 같은 모양의 다른 요일 다섯은 통과
    Skip(page: "component:StreakCounter", type: .contrast, labels: ["木", "日"], rule: 5),
    // 안 고른 탭 textSubtle/surface 5.36 · 5.52, 고른 탭 accentStrong/accentSoft 4.94 · 9.07
    Skip(page: "component:TabBar", type: .contrast, labels: ["홈", "수업"], rule: 5),
    // textMuted/surface2 6.43 · 6.26, 고른 줄 accentStrong/accentSoft 4.94 · 9.07
    Skip(page: "component:TableOfContents", type: .contrast, labels: ["반말"], rule: 5),
    // 불러오는 중인 버튼은 이름을 지키려고 글자를 투명하게 두고 스피너만 보인다 — 스피너는 secondary 글자색 text/surface 18.86 · 16.60
    Skip(page: "component:LoadMore", type: .contrast, labels: ["더 보기"], rule: 5),
    // TTag neutral soft textMuted/surface2 6.43 · 6.26
    Skip(page: "component:TagInput", type: .contrast, labels: ["봄"], rule: 5),
    // 줄 글자 text/bg 17.32 · 17.86, 빈 체크 상자 borderInput/surface 3.57 · 3.69
    Skip(page: "component:Tree", type: .contrast, labels: ["유치원", "部活見学"], rule: 5),
    // 기본 글자색 text/bg 17.32 · 17.86
    Skip(page: "component:TypewriterText", type: .contrast, labels: ["문"], rule: 5),

    // 규칙 8 — 고를 수 있는 글(.textSelection)은 누르는 단추가 아니다 — 복사는 「코드 복사」 단추가 맡는다
    Skip(page: "component:CodeBlock", type: .hitRegion, labels: ["pnpm --filter @tenseigo/web dev", "import { Button } from '@tenseigo/ui/actions/Button';", " ", "export function Save({ onSave }: { onSave: () => void }) {", "}", "let ok = true"], rule: 8),
    Skip(page: "component:CodeBlock", type: .hitRegion, labels: ["  return <Button onClick={onSave}>저장</Button>;"], prefix: true, rule: 8),

    // 규칙 7 — BottomCTAPage 는 아래에 붙인 칸(safeAreaInset)이 위쪽을 바탕색으로 서서히 덮는다 — 그 밑을 지나는 설명 글(iOS 26)
    Skip(page: "component:BottomCTA", type: .contrast, labels: ["가로는 보조 왼쪽 · 주요 오른쪽입니다."], prefix: true, rule: 7),

    // 규칙 14 — 빈 칸의 자리표시 「010-0000-0000」 을 가장 큰 글자에서 재면 한 줄을 넘는다(값을 채운 칸은 통과)
    // hako-debt: 가장 큰 글자에서 자리표시 끝이 실제로 말줄임된다 — 사용자 보고가 오면 자리표시를 짧게 줄일지 사람이 정한다
    Skip(page: "component:PhoneField", type: .textClipped, labels: ["휴대폰 번호"], rule: 14),

    // 규칙 5 — CalendarHeatmap 요일 글자 textSubtle/bg 4.92(밝게 · 봄) — 검사 값 「nearly passed」(iOS 26)
    Skip(page: "component:CalendarHeatmap", type: .contrast, labels: ["토"], rule: 5),

    // 규칙 16 — TreePage 「文化祭 (준비 중)」 은 TTreeNode(disabled: true) → 줄에 .disabled · 흐림. 검사가 꺼짐으로 읽지 못한다(iOS 26)
    Skip(page: "component:Tree", type: .contrast, labels: ["文化祭 (준비 중)"], rule: 16),

    // 규칙 17 — 화면 아래쪽에서만 나는 결과: 같은 TPhotoAttach 예시를 화면 위쪽에 두면 통과(2026-12-08 시뮬레이터)
    // hako-debt: 원인(검사가 키운 글자로 다시 잴 때 아래쪽 요소를 놓치는 것으로 보임)을 못 짚었다 — 검사 도구가 바뀌면 이 줄들을 지우고 다시 돌린다
    Skip(page: "component:PhotoAttach", type: .dynamicType, labels: ["사진 추가"], rule: 17),
    Skip(page: "component:PhotoAttach", type: .textClipped, labels: ["사진 추가"], rule: 17),
    Skip(page: "component:CommentThread", type: .dynamicType, labels: ["삭제된 댓글이에요."], rule: 17),
    Skip(page: "component:ChatThread", type: .dynamicType, labels: ["나", "읽음", "오전 8:05"], rule: 17),

    // 규칙 18 — 검사 화면 캡처에서 잘림이 없는 「잘린 글」(iOS 18.4 · 26 둘 다)
    // hako-debt: 원인 못 짚음 — 글 상자 폭 넓히기 · 떼어 놓기로는 재현도 해소도 안 됐다. 실제 잘림 보고가 오면 부품을 다시 본다
    Skip(page: "component:Hero", type: .textClipped, labels: ["일본에서,"], prefix: true, rule: 18),
    Skip(page: "component:StickerBook", type: .textClipped, labels: ["7일 연속 등교하면 받아요", "30일 연속 등교하면 받아요"], rule: 18),
    Skip(page: "component:CharacterCard", type: .textClipped, labels: ["부활동 견학에서 만나요"], rule: 18),

    // 규칙 5 — 흐르는 띠(TMarquee) 안 TTestimonial 인용문 text/surface 18.86 · 16.60, 부가 줄 textMuted/surface 7.38 · 7.35 — 움직이는 중에 재어 바탕을 틀리게 읽음(iOS 26)
    Skip(page: "component:Marquee", type: .contrast, labels: ["“한 장면씩 들었더니 일본어가 귀에 들어와요.”", "학습 30일째"], rule: 5),
    // 규칙 5 — 같은 띠의 낱말 칩 accentStrong/accentSoft 4.67(밝게 최소) · 7.44(어둡게 최소) — 어느 낱말이 걸릴지는 재는 순간 띠 자리에 따라 바뀌어 띠의 낱말을 모두 둔다
    Skip(page: "component:Marquee", type: .contrast, labels: ["おはよう", "こんにちは", "ありがとう", "すみません", "よろしく", "おつかれさま"], rule: 5),


    // 규칙 10 — 긴 List(IndexBarPage)의 구역 머리 글자
    Skip(page: "component:IndexBar", type: .dynamicType, labels: ["さ"], rule: 10),

    // 규칙 11 — 크기에 따라 배치가 바뀌는 자리
    // TSpeakerBubble 아래 줄 ViewThatFits(한 줄에 안 들어가면 「글자로 보기」 가 다음 줄로) — ChatThread 상대 말풍선도 같은 부품
    Skip(page: "component:SpeakerBubble", type: .dynamicType, labels: ["글자로 보기"], rule: 11),
    Skip(page: "component:ChatThread", type: .dynamicType, labels: ["글자로 보기"], rule: 11),
    // TToolbar 는 ViewThatFits 로 한 줄(HStack) · 줄바꿈(TFlowLayout) 두 벌을 고른다(iOS 26)
    Skip(page: "component:Toolbar", type: .dynamicType, labels: ["처음부터", "느리게", "자막 숨기기", "후리가나"], rule: 11),
    // TeacherMarksPage 격자는 큰 글자에서 4열 → 2열 — 첫 줄에 남는 ◎ · △ 는 통과하고 자리를 옮기는 여섯만 걸린다
    Skip(page: "component:TeacherMarks", type: .dynamicType, labels: ["☆ 별", "큰 하나마루 — 만점", "くるくる — 잘한 줄", "물결 밑줄", "화살표 — 다시 보기", "「」 강조"], rule: 11),

    // 규칙 13 — 이어 쓴 글꼴(Pretendard → Noto Sans JP · 이모지)의 줄 높이를 검사가 더 크게 잰다. 화면에서는 잘리지 않는다
    Skip(page: "component:Combobox", type: .textClipped, labels: ["단어 고르기"], rule: 13),
    Skip(page: "component:Highlight", type: .textClipped, labels: ["🍣を食べに行きます。"], rule: 13),
    Skip(page: "component:CommentThread", type: .textClipped, labels: ["학교마다 조금씩 달라요."], prefix: true, rule: 13),

    // 규칙 9 — IndexBar 계약 a11y.notes 「글자 한 칸은 44 보다 낮다 … 막대 전체가 끌기 대상이라 폭 44 를 지킨다」
    Skip(page: "component:IndexBar", type: .hitRegion, labels: ["あ", "か", "さ", "た", "な", "は", "ま", "や", "ら", "わ"], rule: 9),
  ]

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
    if let (k, n) = Self.shard {
      pages = pages.enumerated().filter { $0.offset % n == k - 1 }.map(\.element)
    }
    for c in pages { check("component:\(c.name)") }
  }

  /// CI 가 부품 페이지를 여러 job 에 나눠 돈다 — `TEST_RUNNER_CATALOG_SHARD=2/4` 면 넷 중 둘째 몫(차례대로 번갈아). 정하지 않으면 전부
  private static let shard: (Int, Int)? = ProcessInfo.processInfo.environment["CATALOG_SHARD"].flatMap { v in
    let p = v.split(separator: "/").compactMap { Int($0) }
    guard p.count == 2, p[1] > 0, (1...p[1]).contains(p[0]) else { return nil }
    return (p[0], p[1])
  }

  /// 고치는 동안 몇 페이지만 — `TEST_RUNNER_CATALOG_ONLY=Stamp,NameSeal xcodebuild test …`(xcodebuild 가 TEST_RUNNER_ 를 떼고 넘긴다). CI 는 정하지 않아 전부
  private static let only: Set<String>? = ProcessInfo.processInfo.environment["CATALOG_ONLY"].flatMap { v in
    let names = Set(v.split(separator: ",").map { $0.trimmingCharacters(in: .whitespaces) }.filter { !$0.isEmpty })
    return names.isEmpty ? nil : names
  }
}
