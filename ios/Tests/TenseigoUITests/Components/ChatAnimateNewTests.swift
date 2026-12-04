import SwiftUI
import Testing
@testable import TenseigoUI

// 새 말 등장(animateNew) — 웹 chatThread.test.ts 의 freshIds · staggerDelay 와 같은 입력 · 기대값
@Suite struct ChatAnimateNew {
  typealias T = TChatThread<EmptyView>

  @Test func onlyMessagesAddedAfterTheLastSeenAreFresh() {
    // 처음 그림은 새 말이 없다
    #expect(T.freshIDs(seen: nil, ids: ["a", "b"]) == [])
    #expect(T.freshIDs(seen: ["a", "b"], ids: ["a", "b", "c", "d"]) == ["c", "d"])
    // 앞에 붙인 말(앞쪽 불러오기)은 새 말이 아니다 — 앞뒤 같이 붙으면 뒤만
    #expect(T.freshIDs(seen: ["c", "d"], ids: ["a", "b", "c", "d"]) == [])
    #expect(T.freshIDs(seen: ["c", "d"], ids: ["a", "b", "c", "d", "e"]) == ["e"])
    // 상태만 바뀜 · 사이에 끼운 말 · 통째 교체는 없음
    #expect(T.freshIDs(seen: ["a", "b"], ids: ["a", "b"]) == [])
    #expect(T.freshIDs(seen: ["a", "c"], ids: ["a", "b", "c"]) == [])
    #expect(T.freshIDs(seen: ["a", "b"], ids: ["x", "y"]) == [])
    // 빈 대화로 시작했으면 처음 온 말부터 새 말
    #expect(T.freshIDs(seen: [], ids: ["a"]) == ["a"])
    // 마지막 말이 빠지고 새 말이 오면 남은 마지막 본 말 뒤
    #expect(T.freshIDs(seen: ["a", "b", "tmp"], ids: ["a", "b", "s1", "s2"]) == ["s1", "s2"])
  }

  @Test func staggerIsCappedAtBase() {
    #expect(T.staggerDelay(order: 0) == 0)
    #expect(T.staggerDelay(order: 2) == 2 * TenseigoMotion.stagger)
    #expect(T.staggerDelay(order: 100) == TenseigoDuration.base)
  }

  // 등장 모양 — 아래에서 space.2, 동작 줄이기는 이동 없이 투명도만
  @Test func arrivalStartsBelowUnlessReducedMotion() {
    #expect(AppearState.at(shown: false, reduceMotion: false) == AppearState(opacity: 0, offsetY: TenseigoSpace.s2))
    #expect(AppearState.at(shown: false, reduceMotion: true) == AppearState(opacity: 0, offsetY: 0))
    #expect(AppearState.at(shown: true, reduceMotion: false) == AppearState(opacity: 1, offsetY: 0))
  }
}
