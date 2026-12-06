import SwiftUI
import TenseigoUI

/// 아래 탭 4개 — 홈 · 검색 · 알림 · 내 정보. 탭마다 자기 이동 기록(NavigationStack)과 화면 상태(검색어 · 스크롤)를 가진다.
/// 시스템 탭 막대는 숨기고 TTabBar 를 아래에 둔다(문서 사이트 AppScreen 의 SwiftUI 예제와 같은 짜임)
struct MainTabs: View {
  @Environment(DemoStore.self) private var store
  @State private var nav = DemoNavigator()
  /// 탭 막대 높이(홈 표시줄 제외) — 탭 첫 화면의 아래 여백으로 준다
  @State private var barHeight: CGFloat = 0

  var body: some View {
    @Bindable var nav = nav
    TabView(selection: $nav.tab) {
      stack("home") { HomeScreen() }
      stack("search") { SearchScreen() }
      stack("alerts") { NotificationsScreen() }
      stack("me") { ProfileScreen() }
    }
    .environment(nav)
    .safeAreaInset(edge: .bottom, spacing: 0) {
      // 넘겨 들어간 화면(상세 · 장바구니 · 결제 · 설정)에서는 탭 막대를 숨긴다 — 그 화면의 아래 버튼이 막대에 가리지 않게
      if nav.atRoot {
        TTabBar(items: [
          TTabBarItem(id: "home", label: "홈", icon: .house),
          TTabBarItem(id: "search", label: "검색", icon: .search),
          TTabBarItem(id: "alerts", label: "알림", icon: .bell, badge: store.unread > 0 ? .count(store.unread) : .none),
          TTabBarItem(id: "me", label: "내 정보", icon: .user),
        ], value: $nav.tab) {
          // 고른 탭을 다시 누르면 처음 화면으로
          nav.popToRoot()
        }
        .onGeometryChange(for: CGFloat.self) { $0.size.height } action: { barHeight = $0 }
      }
    }
  }

  /// 탭 하나 — 자기 이동 기록을 가진 NavigationStack. 탭이 바뀌어도 화면을 새로 만들지 않아 상태가 남는다
  private func stack(_ key: String, @ViewBuilder root: () -> some View) -> some View {
    NavigationStack(path: nav.binding(key)) {
      // TabView 바깥의 safeAreaInset 은 탭 안 굴림 칸까지 내려가지 않는다 — 막대 높이만큼 아래 자리를 직접 준다(안 주면 목록 끝이 막대 밑에 깔린다)
      root()
        .safeAreaPadding(.bottom, barHeight)
        .navigationDestination(for: DemoRoute.self) { route in
          destination(route).toolbar(.hidden, for: .tabBar)
        }
    }
    .toolbar(.hidden, for: .tabBar)
    .tag(key)
  }

  @ViewBuilder
  private func destination(_ route: DemoRoute) -> some View {
    switch route {
    case .detail(let id): ClassDetailScreen(classID: id)
    case .cart: CartScreen()
    case .checkout(let lines): CheckoutScreen(lines: lines)
    case .done(let paid, let classID):
      PaymentDoneScreen(paid: paid, home: { nav.goHome() }, start: classID.map { id in { nav.replace(with: .detail(id)) } })
    case .settings: SettingsScreen()
    }
  }
}

/// 탭마다 이동 기록 — 부품 버튼(TCard · TBottomCTA · TIconButton)이 `push` 로 다음 화면을 연다
@Observable
@MainActor
final class DemoNavigator {
  var tab = "home"
  var paths: [String: NavigationPath] = [:]

  func binding(_ key: String) -> Binding<NavigationPath> {
    Binding(get: { self.paths[key] ?? NavigationPath() }, set: { self.paths[key] = $0 })
  }

  func push(_ route: DemoRoute) {
    var path = paths[tab] ?? NavigationPath()
    path.append(route)
    paths[tab] = path
  }

  func popToRoot() { paths[tab] = NavigationPath() }

  /// 지금 탭의 기록을 그 화면 하나로 — 결제 완료에서 산 클래스로 갈 때(뒤로 가면 결제가 아니라 탭 첫 화면)
  func replace(with route: DemoRoute) { paths[tab] = NavigationPath([route]) }

  /// 지금 탭을 처음 화면으로 돌리고 홈 탭으로
  func goHome() {
    popToRoot()
    tab = "home"
  }

  /// 지금 탭의 첫 화면인가
  var atRoot: Bool { paths[tab]?.isEmpty ?? true }
}

/// 장바구니 버튼 — 담은 수가 있으면 모서리 배지(.tIndicator)
struct CartButton: View {
  @Environment(DemoStore.self) private var store
  @Environment(DemoNavigator.self) private var nav

  var body: some View {
    TIconButton(store.cartCount > 0 ? "장바구니, \(store.cartCount)개" : "장바구니", icon: .shoppingCart) { nav.push(.cart) }
      .tIndicator(count: store.cartCount, label: "담은 클래스 \(store.cartCount)개")
  }
}
