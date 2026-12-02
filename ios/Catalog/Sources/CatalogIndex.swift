import Foundation
import OSLog

/// 부품 목록 — web/ui/scripts/ios-catalog.ts 가 계약 · 진행표 · 문서 사이트 묶음에서 만든 catalog.json
struct CatalogIndex: Decodable, Sendable {
  struct Category: Decodable, Sendable, Identifiable {
    let id: String
    let title: String
    let groups: [Group]
    var components: [Component] { groups.flatMap(\.components) }
  }

  struct Group: Decodable, Sendable {
    let label: String
    let components: [Component]
  }

  struct Component: Decodable, Sendable, Identifiable, Hashable {
    let name: String
    let summary: String
    /// 만드는 단계(D1 …) — 해당 없음이면 —
    let step: String
    /// 있음 · 아직 · 해당 없음
    let status: String
    /// 목표 SwiftUI 이름(TBadge · .tSheet · (시스템) …)
    let swift: String
    /// 해당 없음의 이유
    let note: String
    var id: String { name }
    var isBuilt: Bool { status == "있음" }
    var isNotApplicable: Bool { status == "해당 없음" }
  }

  let categories: [Category]
  /// 목록을 읽지 못했을 때의 까닭 — 첫 화면이 빈 목록 대신 이것을 보인다
  var loadError: String?

  private enum CodingKeys: String, CodingKey { case categories }

  init(categories: [Category], loadError: String? = nil) {
    self.categories = categories
    self.loadError = loadError
  }

  static let shared: CatalogIndex = {
    let log = Logger(subsystem: "TenseigoCatalog", category: "index")
    func failed(_ why: String) -> CatalogIndex {
      log.fault("\(why, privacy: .public)")
      // 개발 빌드는 바로 멈춰 알린다 — 배포 빌드는 첫 화면에 까닭을 보인다
      assertionFailure(why)
      return CatalogIndex(categories: [], loadError: why)
    }
    guard let url = Bundle.main.url(forResource: "catalog", withExtension: "json") else {
      return failed("catalog.json 이 앱 묶음에 없습니다")
    }
    do {
      return try JSONDecoder().decode(CatalogIndex.self, from: Data(contentsOf: url))
    } catch {
      return failed("catalog.json 을 읽지 못했습니다 — \(error)")
    }
  }()

  func category(_ id: String) -> Category? { categories.first { $0.id == id } }
  func component(_ name: String) -> Component? { categories.lazy.flatMap(\.components).first { $0.name == name } }
  func category(containing name: String) -> Category? { categories.first { $0.components.contains { $0.name == name } } }
  /// 찾기 — 부품 이름 · 한 줄 설명에서
  func search(_ query: String) -> [Component] {
    categories.flatMap(\.components).filter { $0.name.localizedCaseInsensitiveContains(query) || $0.summary.localizedCaseInsensitiveContains(query) }
  }
}
