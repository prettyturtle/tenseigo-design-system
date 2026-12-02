import SwiftUI

/// 문장 속 한 낱말이 차례로 바뀐다(「일본어로 ___ 하기」). 자리는 가장 긴 낱말 폭으로 잡아 뒤 글이 들썩이지 않는다.
/// 동작 줄이기면 첫 낱말에 멈춰 있고, 화면 읽기는 바뀌지 않는 한 문장만 읽는다. 기본은 한 바퀴 돈 뒤 첫 낱말에서 멈춘다(WCAG 2.2.2).
/// 글자 스타일은 둘레를 따른다 — `.tenseigoText(ts.type.display)` 를 이 부품에 건다.
public struct TRotatingWords: View {
  private let before: String
  private let words: [String]
  private let after: String
  private let interval: Double
  private let rounds: Int
  private let label: String?
  @State private var current = 0
  @State private var previous: Int?
  @Environment(\.tenseigo) private var ts

  /// `interval` 은 한 낱말이 머무는 초, `rounds` 는 몇 바퀴 돈 뒤 첫 낱말에서 멈출지(0 이면 계속)
  public init(before: String = "", words: [String], after: String = "", interval: Double = TRotatingWords.defaultInterval, rounds: Int = 1, label: String? = nil) {
    self.before = before
    self.words = words
    self.after = after
    self.interval = interval
    self.rounds = rounds
    self.label = label
  }

  /// 웹 RotatingWords 의 기본 머묾(2400ms) — 시간 토큰 밖이라 고정 값
  nonisolated public static let defaultInterval: Double = 2.4 // tokens-only: 웹 RotatingWords interval 기본값(머무는 시간 토큰 없음)

  /// 바뀌는 횟수 — 바퀴 수 × 낱말 수만큼 바꾸면 첫 낱말로 돌아와 멈춘다. 계속이면 nil
  nonisolated static func steps(rounds: Int, count: Int) -> Int? {
    rounds > 0 ? rounds * count : nil
  }

  /// 한 낱말이 실제로 머무는 초 — 0 이하를 받아도 base 만큼은 머문다(쉼 없이 바뀌는 고리 막기)
  nonisolated static func dwell(_ interval: Double) -> Double { Swift.max(interval, TenseigoDuration.base) }

  /// 낱말 하나의 자리 — 지금 낱말은 제자리, 막 나간 낱말은 위로(−8), 나머지는 아래(+8)에서 기다린다. 모두 투명도와 함께
  nonisolated static func pose(index: Int, current: Int, previous: Int?) -> (opacity: Double, y: CGFloat) {
    if index == current { return (1, 0) }
    return (0, index == previous ? -TenseigoSpace.s2 : TenseigoSpace.s2)
  }

  public var body: some View {
    let sentence = label ?? before + (words.first ?? "") + after
    HStack(alignment: .firstTextBaseline, spacing: 0) {
      if !before.isEmpty { Text(before) }
      // 모든 낱말을 한 칸에 겹쳐 둔다 — 칸 폭은 가장 긴 낱말
      ZStack(alignment: .leading) {
        ForEach(Array(words.enumerated()), id: \.offset) { i, word in
          let p = Self.pose(index: i, current: current, previous: previous)
          Text(word)
            .opacity(p.opacity)
            .offset(y: ts.reduceMotion ? 0 : p.y)
            .animation(i == current ? TenseigoEase.enter(TenseigoDuration.base) : TenseigoEase.exit(TenseigoDuration.base), value: current)
        }
      }
      // 웹 overflow-hidden — 위아래 ±8 로 오가는 낱말이 줄 밖으로 보이지 않게
      .clipped()
      if !after.isEmpty { Text(after) }
    }
    .accessibilityElement(children: .ignore)
    .accessibilityLabel(sentence)
    .task(id: RotateKey(words: words, interval: interval, rounds: rounds, still: ts.reduceMotion)) {
      current = 0
      previous = nil
      guard !ts.reduceMotion, words.count > 1 else { return }
      var step = 0
      while !Task.isCancelled {
        try? await Task.sleep(for: .seconds(Self.dwell(interval)))
        guard !Task.isCancelled else { return }
        step += 1
        previous = current
        current = step % words.count
        if let last = Self.steps(rounds: rounds, count: words.count), step >= last { return }
      }
    }
  }
}

private struct RotateKey: Equatable {
  let words: [String]
  let interval: Double
  let rounds: Int
  let still: Bool
}
