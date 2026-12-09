import SwiftUI
import Testing
@testable import TenseigoUI

@Suite struct AvatarGroupTests {
  @Test func overflowFoldsIntoPlusN() {
    // max 는 「+N」 까지 친 칸 수
    #expect(TAvatarGroup.split(count: 3, max: 4) == (3, 0))
    #expect(TAvatarGroup.split(count: 4, max: 4) == (4, 0))
    #expect(TAvatarGroup.split(count: 6, max: 4) == (3, 3))
    // max 0 · 음수는 1 로 — 「+N」 하나만
    #expect(TAvatarGroup.split(count: 5, max: 0) == (0, 5))
    #expect(TAvatarGroup.split(count: 0, max: 4) == (0, 0))
  }

  @Test func overlapAndSizes() {
    #expect(TAvatarGroup.Size.allCases.map(TAvatarGroup.overlap) == [TenseigoSpace.s2, TenseigoSpace.s3, TenseigoSpace.s4])
    #expect(TAvatarGroup.Size.allCases.map(TAvatarGroup.avatarSize) == [.sm, .md, .lg])
  }

  @Test func readsEveryoneIncludingHidden() {
    let ui = TenseigoMessages.builtin(.ko).ui
    #expect(TAvatarGroup.accessibilityText(template: ui.peopleOf, label: ui.people, names: ["다이치", "사쿠라", "유"]) == "함께하는 사람 3명: 다이치, 사쿠라, 유")
    #expect(TAvatarGroup.accessibilityText(template: ui.peopleOf, label: "출연", names: ["大地"]) == "출연 1명: 大地")
  }
}
