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

// #12 임시 줄(transient) — 웹 chatThread.test.ts 「#12 freshIds」 · 「#12 listChange」 · 「transient 가 없으면 0.3.0 과 같음」 과 같은 입력 · 기대값
@Suite struct ChatTransient {
  typealias T = TChatThread<EmptyView>

  /// "a w*" — 별표는 임시 줄
  private func rows(_ s: String) -> [TChatMessage] {
    s.split(separator: " ").map { t in
      t.hasSuffix("*") ? TChatMessage(id: String(t.dropLast()), side: .other, line: "", transient: true) : TChatMessage(id: String(t), side: .other, line: "")
    }
  }

  /// 컴포넌트처럼 지난 차례의 id 전부와 그때 보통 말이던 id 로 판정한다
  private func step(_ prev: String, _ next: String) -> [String] {
    let seen = TChatSeen(rows(prev))
    return T.freshIDs(seen: seen.all, ids: rows(next).map(\.id), normal: seen.normal)
  }

  @Test func transientRowsAreNotTheAnchor() {
    #expect(step("a b w*", "a b c w*") == ["c"])
    #expect(step("a w*", "a c d w*") == ["c", "d"])
    // 임시 줄 뒤에 붙은 말도 새 말, 이미 본 임시 줄은 다시 움직이지 않는다
    #expect(step("a w*", "a w* c") == ["c"])
    #expect(step("a w*", "a c") == ["c"])
    #expect(step("a w*", "a") == [])
    // 임시 줄만 있던 대화는 빈 대화
    #expect(step("w*", "c w*") == ["c"])
    #expect(step("w*", "c") == ["c"])
    // 처음 나타난 임시 줄은 보통 규칙대로 새 말 — 앞 말과 함께 오면 차례대로
    #expect(step("a", "a w*") == ["w"])
    #expect(step("a", "a c w*") == ["c", "w"])
    // 사이에 끼운 말 · 통째 교체는 여전히 없음
    #expect(step("a c w*", "a b c w*") == [])
    #expect(step("a w*", "x y") == [])
  }

  @Test func resolvingInPlace() {
    // 같은 id 가 보통 말이 됨 — 그 앞 말은 새 말, 풀린 줄은 이미 본 줄
    #expect(step("a w*", "a c w") == ["c"])
    #expect(step("a w*", "a w") == [])
    // 풀린 뒤 통째 교체 — 지난 차례에 보통 말이던 w 가 기준
    #expect(step("a w*", "w") == [])
    #expect(step("w", "x y") == [])
  }

  @Test func severalAndMiddleTransientRows() {
    #expect(step("a w1* w2*", "a c w1* w2*") == ["c"])
    #expect(step("a w* b", "a w* b c") == ["c"])
    #expect(step("a w* b c", "a x w* b c") == [])
    // 앞쪽 불러오기와 함께 — 앞에 붙인 말은 새 말이 아니다
    #expect(step("a w*", "o1 o2 a w*") == [])
    // 표시하지 않으면 지금 그대로 — 맨 끝 줄이 기준점이라 그 앞은 사이 끼움
    #expect(T.freshIDs(seen: ["a", "w"], ids: ["a", "c", "w"]) == [])
  }

  // 임시 줄이 없으면 0.3.0 규칙(본 말 중 남은 마지막 말 뒤)과 같다 — normal 을 안 주든 seen 과 같게 주든
  @Test func withoutTransientRowsMatchesTheOldRule() {
    func old(_ seen: Set<String>?, _ ids: [String]) -> [String] {
      guard let seen else { return [] }
      guard let last = ids.lastIndex(where: seen.contains) else { return seen.isEmpty ? ids : [] }
      return Array(ids[(last + 1)...])
    }
    let pairs: [(String?, String)] = [
      (nil, "a b"), ("a b", "a b c d"), ("c d", "a b c d"), ("c d", "a b c d e"), ("a b", "a b"), ("a c", "a b c"),
      ("a b", "x y"), ("", "a"), ("a b tmp", "a b s1 s2"), ("a", ""), ("a b c", "b c"), ("a b", "b a c"),
    ]
    for (prev, next) in pairs {
      let seen = prev.map { Set($0.split(separator: " ").map(String.init)) }
      let ids = next.split(separator: " ").map(String.init)
      #expect(T.freshIDs(seen: seen, ids: ids) == old(seen, ids))
      if let seen { #expect(T.freshIDs(seen: seen, ids: ids, normal: seen) == old(seen, ids)) }
    }
  }

  // 「새 메시지 보기」 — 지난 차례 · 이번 차례 모두 임시 줄을 빼고 견준다
  @Test func newMessageIgnoresTransientRows() {
    func appended(_ prev: String, _ next: String) -> Bool {
      T.newMessages(previous: T.realTail(rows(prev)), messages: rows(next)).appended
    }
    #expect(!appended("a", "a w*"))
    #expect(!appended("a w*", "a"))
    #expect(appended("a w*", "a c w*"))
    #expect(appended("a w*", "a w"))
    // 앞에 붙인 옛 말은 뼈대가 있어도 새 말이 아니고 붙은 수만 센다
    let older = T.newMessages(previous: T.realTail(rows("a w*")), messages: rows("o1 o2 a w*"))
    #expect(older.prepended == 2 && !older.appended)
  }

  // 위 막대가 있는 화면 — containerSize 는 inset 을 뺀 보이는 칸이라, 보이는 칸 위끝(offset + 위 inset)으로 재야 진짜 맨 아래에서 붙어 있다고 본다
  @Test func atBottomCountsTheTopInset() {
    let content: CGFloat = 2000, container: CGFloat = 553, inset: CGFloat = 166
    let bottom = T.scrollSpot(contentHeight: content, offsetY: content - container - inset, insetTop: inset, container: container)
    #expect(bottom.near && bottom.room == container && bottom.height == content)
    // 한 화면 위로 올렸으면 멀다
    #expect(!T.scrollSpot(contentHeight: content, offsetY: content - container * 2 - inset, insetTop: inset, container: container).near)
    // inset 이 없으면 예전 판정과 같다
    for offset in [0, 1400, 1447, 1500] as [CGFloat] {
      let spot = T.scrollSpot(contentHeight: content, offsetY: offset, insetTop: 0, container: container)
      #expect(spot.near == T.isNearBottom(contentHeight: content, offset: offset, visible: container))
      #expect(spot.top == T.isNearTop(offset: offset, visible: container))
    }
  }
}
