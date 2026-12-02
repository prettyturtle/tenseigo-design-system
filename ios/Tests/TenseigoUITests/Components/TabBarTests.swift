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
}
