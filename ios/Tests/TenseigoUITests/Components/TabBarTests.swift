import SwiftUI
import Testing
@testable import TenseigoUI

@Suite struct TabBarTests {
  @Test func badgeTakesBoolOrNumber() {
    let dot: TTabBarItem.Badge = true
    let none: TTabBarItem.Badge = false
    let count: TTabBarItem.Badge = 3
    #expect(dot == .dot && none == .none && count == .count(3))
  }

  @Test func buttonReadsTheNewsCount() {
    let ui = TenseigoMessages.builtin(.ko).ui
    #expect(TTabBar.accessibilityText(label: "일기", badge: .none, messages: ui) == "일기")
    #expect(TTabBar.accessibilityText(label: "일기", badge: .dot, messages: ui) == "일기, 새 소식")
    #expect(TTabBar.accessibilityText(label: "일기", badge: .count(3), messages: ui) == "일기, 새 소식 3개")
    #expect(TTabBar.accessibilityText(label: "일기", badge: .count(120), messages: ui) == "일기, 새 소식 99+개")
    #expect(TTabBar.accessibilityText(label: "일기", badge: .count(0), messages: ui) == "일기")
  }

  /// 고른 탭 보정 — 없는 id · 빈 값이면 첫 탭
  @Test func resolvesUnknownValuesToTheFirstTab() {
    let items = [TTabBarItem(id: "home", label: "홈", icon: TIcon(.house)), TTabBarItem(id: "me", label: "나", icon: TIcon(.user))]
    #expect(TTabBar.resolved("me", items) == "me")
    #expect(TTabBar.resolved("gone", items) == "home")
    #expect(TTabBar.resolved("", items) == "home")
    #expect(TTabBar.resolved("x", []) == nil)
  }

  @MainActor @Test func badgeSitsInsideTheIconBoxLikeWeb() {
    // 웹 left-1/2 ml-2 · top-0 — 알약 칸(56) 가운데에서 8 오른쪽, 위끝은 칸 위끝
    #expect(TTabBar.badgeLeading == 36)
    #expect(TTabBar.mark(.none) == nil)
    #expect(TTabBar.mark(.count(0)) == nil)
    #expect(TTabBar.mark(.count(3)) != nil)
    #expect(TTabBar.mark(.dot) != nil)
  }
}
