import SwiftUI
import TenseigoUI

@main
struct CatalogApp: App {
  var body: some Scene {
    WindowGroup {
      ModeRoot { CatalogShell() }
    }
  }
}

/// 카탈로그 안 이동 — 기초 페이지 · 분류 · 부품
enum Route: Hashable {
  case foundation(FoundationTopic)
  case category(String)
  case component(String)
}

struct CatalogShell: View {
  @Environment(\.tenseigo) private var ts
  @State private var path: [Route] = []

  var body: some View {
    NavigationStack(path: $path) {
      HomeView()
        .catalogPage()
        .navigationDestination(for: Route.self) { route in
          Group {
            switch route {
            case .foundation(let f): FoundationPage(foundation: f)
            case .category(let id): CategoryView(id: id)
            case .component(let name): ComponentPage(name: name)
            }
          }
          .catalogPage()
        }
    }
    .tint(ts.colors.primary)
  }
}

extension View {
  /// 모든 페이지 공통 — 바탕색과 위 전환 막대
  func catalogPage() -> some View { modifier(CatalogPage()) }
}

private struct CatalogPage: ViewModifier {
  @Environment(\.tenseigo) private var ts
  func body(content: Content) -> some View {
    content
      .scrollContentBackground(.hidden)
      .background(ts.colors.bg)
      // 큰 제목은 막대와 겹쳐 사라지므로 작은 제목으로 — 막대가 늘 제목 바로 아래에 있게
      .navigationBarTitleDisplayMode(.inline)
      .safeAreaInset(edge: .top, spacing: 0) { ModeBar() }
  }
}
