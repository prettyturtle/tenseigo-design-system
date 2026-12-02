import SwiftUI
import Testing
@testable import TenseigoUI

@Suite struct TabsTests {
  /// 넘침 — 칸보다 넓을 때만(0.5pt 반올림 오차는 넘침이 아니다). 안 넘치면 고리가 양옆으로 보이게 자르지 않는다
  @Test func overflowIgnoresRoundingError() {
    #expect(TTabsRules.overflows(content: 400, container: 390))
    #expect(!TTabsRules.overflows(content: 390.4, container: 390))
    #expect(!TTabsRules.overflows(content: 300, container: 390))
  }

  @Test func selectedColorPerVariant() {
    let c = TenseigoColors.resolve(.light, .autumn, .app)
    #expect(TTabsRules.foreground(variant: .underline, selected: true, colors: c) == c.text)
    #expect(TTabsRules.foreground(variant: .soft, selected: true, colors: c) == c.accentStrong)
    #expect(TTabsRules.foreground(variant: .underline, selected: false, colors: c) == c.textMuted)
  }

  @Test func readsLabelAndCount() {
    #expect(TTabsRules.accessibilityText(label: "새 단어", count: 12) == "새 단어 12")
    #expect(TTabsRules.accessibilityText(label: "대사", count: nil) == "대사")
  }

  /// 고른 탭 보정 — 빈 · 꺼진 · 없는 id 면 첫 켜진 탭(웹 resolveTabValue), 켜진 탭이 없으면 nil
  @Test func resolvesToTheFirstEnabledTab() {
    let items = [TTabItem(id: "a", label: "가", disabled: true), TTabItem(id: "b", label: "나"), TTabItem(id: "c", label: "다")]
    #expect(TTabsRules.resolved("c", items) == "c")
    #expect(TTabsRules.resolved("a", items) == "b")
    #expect(TTabsRules.resolved("gone", items) == "b")
    #expect(TTabsRules.resolved("", items) == "b")
    #expect(TTabsRules.resolved(nil, items) == "b")
    #expect(TTabsRules.resolved("a", [TTabItem(id: "a", label: "가", disabled: true)]) == nil)
  }

  @MainActor @Test func panelIsOptional() {
    #expect(TTabItem(id: "all", label: "전체", count: 128).content == nil)
    #expect(TTabItem(id: "line", label: "대사") { Text("대사") }.content != nil)
  }
}
