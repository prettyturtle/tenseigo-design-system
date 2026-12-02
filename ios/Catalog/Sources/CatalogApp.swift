import AVFoundation
import SwiftUI
import TenseigoUI

@main
struct CatalogApp: App {
  /// 소리 부품(AudioButton · 음성 합성) 예제가 무음 스위치를 켜도 들리게 — 소리 세션 범주는 부품이 아니라 앱이 정한다
  init() {
    try? AVAudioSession.sharedInstance().setCategory(.playback)
  }

  var body: some Scene {
    WindowGroup {
      ModeRoot { CatalogShell() }
    }
  }
}

/// 카탈로그 안 이동 — 기초 페이지 · 분류 · 부품, 그리고 목록에 없는 실험 화면(개발 빌드의 `-route lab:<이름>` 으로만)
enum Route: Hashable {
  case foundation(FoundationTopic)
  case category(String)
  case component(String)
  case lab(String)
}

struct CatalogShell: View {
  @Environment(\.tenseigo) private var ts
  @State private var path: [Route] = []

  var body: some View {
    NavigationStack(path: $path) {
      HomeView()
        .catalogPage()
        .navigationDestination(for: Route.self) { route in
          // 실험 화면은 앱 화면 그대로 — 카탈로그 공통 막대 · 바탕을 씌우지 않는다
          if case .lab(let name) = route {
            LabScreen(name: name)
          } else {
            Group {
              switch route {
              case .foundation(let f): FoundationPage(foundation: f)
              case .category(let id): CategoryView(id: id)
              case .component(let name): ComponentPage(name: name)
              case .lab: EmptyView()
              }
            }
            .catalogPage()
          }
        }
    }
    .tint(ts.colors.primary)
    .onAppear { if path.isEmpty, let start = Route.launchArgument { path = [start] } }
  }
}

extension Route {
  /// 개발 빌드에서 실행 인자 `-route foundation:color` · `category:actions` · `component:Badge` · `lab:swipeBack` 으로 그 페이지부터 연다 — 화면 사진 · UI 테스트용
  static var launchArgument: Route? {
    #if DEBUG
      guard let value = UserDefaults.standard.string(forKey: "route") else { return nil }
      let parts = value.split(separator: ":", maxSplits: 1).map(String.init)
      // 오타면 바로 멈춘다 — UI 테스트가 엉뚱한 화면에서 실패하지 않게
      let route: Route? =
        switch parts.first {
        case "foundation" where parts.count == 2: FoundationTopic(rawValue: parts[1]).map(Route.foundation)
        case "category" where parts.count == 2: CatalogIndex.shared.category(parts[1]) == nil ? nil : .category(parts[1])
        case "component" where parts.count == 2: CatalogIndex.shared.component(parts[1]) == nil ? nil : .component(parts[1])
        case "lab" where parts.count == 2: LabScreen.names.contains(parts[1]) ? .lab(parts[1]) : nil
        default: nil
        }
      if route == nil { assertionFailure("알 수 없는 -route \(value)") }
      return route
    #else
      return nil
    #endif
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
