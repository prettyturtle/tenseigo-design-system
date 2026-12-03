import SwiftUI
import TenseigoUI

/// 아래 탭 4개 — 홈 · 검색 · 알림 · 내 정보. 탭마다 자기 이동 기록(NavigationStack)을 가진다
struct MainTabs: View {
  @Environment(DemoStore.self) private var store
  @State private var nav = DemoNavigator()

  var body: some View {
    @Bindable var nav = nav
    NavigationStack(path: nav.binding(nav.tab)) {
      Group {
        switch nav.tab {
        case "search": SearchScreen()
        case "alerts": NotificationsScreen()
        case "me": ProfileScreen()
        default: HomeScreen()
        }
      }
      .navigationDestination(for: DemoRoute.self) { route in
        switch route {
        case .detail(let id): ClassDetailScreen(classID: id)
        case .cart: CartScreen()
        case .checkout: CheckoutScreen()
        case .done(let paid): PaymentDoneScreen(paid: paid) { nav.popToRoot() }
        case .settings: SettingsScreen()
        }
      }
    }
    .id(nav.tab)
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
      }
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

  /// 지금 탭의 첫 화면인가
  var atRoot: Bool { paths[tab]?.isEmpty ?? true }
}

/// 장바구니 버튼 — 담은 수가 있으면 배지
struct CartButton: View {
  @Environment(DemoStore.self) private var store
  @Environment(DemoNavigator.self) private var nav

  var body: some View {
    TIconButton(store.cartCount > 0 ? "장바구니, \(store.cartCount)개" : "장바구니", icon: .shoppingCart) { nav.push(.cart) }
      .overlay(alignment: .topTrailing) {
        if store.cartCount > 0 { TBadge(count: store.cartCount, size: .sm).allowsHitTesting(false).accessibilityHidden(true) }
      }
  }
}

