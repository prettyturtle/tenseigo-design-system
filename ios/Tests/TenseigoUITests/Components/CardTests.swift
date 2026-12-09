import SwiftUI
import Testing
@testable import TenseigoUI

@Suite struct CardTests {
  @Test func variantsPickSurfaceLineAndShadow() {
    let c = TenseigoColors.resolve(.dark, .spring, .site)
    #expect(TCardRules.surface(variant: .outline, colors: c) == .init(bg: c.surface, line: true, shadow: false))
    #expect(TCardRules.surface(variant: .elevated, colors: c) == .init(bg: c.surfaceRaised, line: false, shadow: true))
    #expect(TCardRules.surface(variant: .filled, colors: c) == .init(bg: c.surface2, line: false, shadow: false))
    #expect(TCardRules.surface(variant: .accent, colors: c) == .init(bg: c.accentSoft, line: false, shadow: false))
  }

  @Test func paddingIs16_20_24OrNone() {
    #expect(TCardPadding.allCases.map(\.points) == [0, TenseigoSpace.s4, TenseigoSpace.s5, TenseigoSpace.s6])
  }

  @Test func headNeedsTitleOrSideSlots() {
    #expect(!TCardRules.Parts().head)
    #expect(TCardRules.Parts(title: true).head)
    #expect(TCardRules.Parts(leading: true).head && TCardRules.Parts(trailing: true).head)
    // 그림 · 본문 · 아래 칸만으로는 머리 줄이 서지 않는다
    #expect(!TCardRules.Parts(media: true, content: true, footer: true).head)
  }

  @Test func selectedRingIsTwoInside() {
    #expect(TCardRules.selectedRingWidth == 2)
  }

  @MainActor @Test func trailingClosureIsContentWhenItBuildsAView() {
    var goal = ""
    // 뷰를 돌려주는 클로저는 본문, Void 클로저는 액션
    #expect(!TCard(title: "a") { Text("본문").tenseigoText(TenseigoTypeScale.resolve(.app).body) }.isPressable)
    #expect(!TCard(title: "a") { Text("본문") }.isPressable)
    #expect(TCard(title: "a") { goal = "15" }.isPressable)
    #expect(TCard(title: "a", selected: false) { print(goal) }.isPressable)
    #expect(TCard(title: "a") { goal = "5" } content: { Text("본문") }.isPressable)
    #expect(TCard(title: "a", href: URL(string: "https://example.com")!).isPressable)
    #expect(!TCard(title: "a").isPressable)
    // 본문은 본문 칸으로 — 앞의 기본값 있는 trailing · footer 칸에 들어가지 않는다
    #expect(TCard(title: "a") { Text("본문") } is TCard<EmptyView, EmptyView, EmptyView, EmptyView, Text>)
    #expect(TCard(title: "a", trailing: { TTag("오늘") }) { Text("본문") } is TCard<EmptyView, EmptyView, TTag, EmptyView, Text>)
    #expect(TCard(title: "a") { goal = "5" } content: { Text("본문") } is TCard<EmptyView, EmptyView, EmptyView, EmptyView, Text>)
    #expect(TCard(title: "a") { goal = "5" } is TCard<EmptyView, EmptyView, EmptyView, EmptyView, EmptyView>)
  }
}
