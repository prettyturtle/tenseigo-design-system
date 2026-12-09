import SwiftUI

/// 바뀌는 자리의 폭 — current 는 지금 낱말(바뀔 때 폭이 부드럽게 바뀌고 뒤 글이 따라옴), longest 는 가장 긴 낱말에 고정(뒤 글이 움직이지 않음)
public enum TRotatingWordsSlotWidth: Sendable {
  case current, longest
}

/// 문장 속 한 낱말이 차례로 바뀐다(「일본어로 ___ 하기」). 자리는 지금 낱말 폭이고 바뀔 때 폭이 부드럽게 늘고 줄어 뒤 글이 따라온다.
/// 가운데 맞춘 제목처럼 줄이 흔들리면 안 되는 곳은 `slotWidth: .longest` 로 가장 긴 낱말 폭에 고정한다.
/// 동작 줄이기면 첫 낱말에 멈춰 있고, 화면 읽기는 바뀌지 않는 한 문장만 읽는다. 기본은 한 바퀴 돈 뒤 첫 낱말에서 멈춘다(WCAG 2.2.2).
/// 글자 스타일은 둘레를 따른다 — `.tenseigoText(ts.type.display)` 를 이 부품에 건다.
public struct TRotatingWords: View {
  private let before: String
  private let words: [String]
  private let after: String
  private let interval: Double
  private let rounds: Int
  private let label: String?
  private let slotWidth: TRotatingWordsSlotWidth
  @State private var current = 0
  @State private var previous: Int?
  /// 자리 폭을 맞춘 낱말 — 넓어질 때는 current 보다 먼저, 좁아질 때는 나중에 바뀐다
  @State private var slot = 0
  /// 낱말마다 잰 한 줄 폭(낱말 글로 찾는다 — words 가 바뀐 첫 그림에 옛 낱말 폭을 쓰지 않게). 글자 크기가 바뀌면 다시 재어 움직임 없이 바로 맞춘다
  @State private var widths: [String: CGFloat] = [:]
  /// 조각을 흘린 줄 사이 — 한 Text 안에서 접힌 줄과 같은 행간(tenseigoText 가 둘레에 내린다)
  @Environment(\.lineSpacing) private var lineSpacing
  /// 둘레의 줄 맞춤 — 조각 안은 앞 맞춤으로 덮어쓰므로 흘린 줄의 맞춤으로 옮긴다
  @Environment(\.multilineTextAlignment) private var textAlignment
  @Environment(\.tenseigo) private var ts

  /// `interval` 은 한 낱말이 머무는 초, `rounds` 는 몇 바퀴 돈 뒤 첫 낱말에서 멈출지(0 이면 계속)
  public init(before: String = "", words: [String], after: String = "", interval: Double = TRotatingWords.defaultInterval, rounds: Int = 1, label: String? = nil, slotWidth: TRotatingWordsSlotWidth = .current) {
    self.before = before
    self.words = words
    self.after = after
    self.interval = interval
    self.rounds = rounds
    self.label = label
    self.slotWidth = slotWidth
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

  /// 낱말이 바뀔 때 자리 폭을 먼저 바꿀지 — 넓어지면 폭 먼저(새 낱말이 잘리지 않게), 좁아지면 앞 낱말이 나간 뒤(앞 낱말이 잘리지 않게). 아직 못 쟀으면 낱말 먼저
  nonisolated static func widensFirst(from: CGFloat?, to: CGFloat?) -> Bool {
    guard let from, let to else { return false }
    return to > from
  }

  /// 둘레의 줄 맞춤을 흘린 줄의 맞춤으로 — 가운데 맞춘 제목이 여러 줄로 접혀도 줄마다 가운데
  nonisolated static func rowAlignment(_ text: TextAlignment) -> TFlowLayout.RowAlignment {
    switch text {
    case .center: .center
    case .trailing: .end
    default: .start
    }
  }

  /// 뒤 글 앞의 빈칸을 따로 떼어 낸다 — 뒤 글이 다음 줄로 가도 빈칸은 앞 줄 끝에 남아 들여 쓰지 않는다(웹 inline 이 줄 첫머리 빈칸을 접는 것과 같게)
  nonisolated static func splitLeadingSpace(_ text: String) -> (space: String, rest: String) {
    let rest = text.drop { $0 == " " }
    return (String(text.prefix(text.count - rest.count)), String(rest))
  }

  /// 자리 폭 — current 는 지금 낱말 폭(못 쟀으면 nil = 가장 긴 낱말), longest 는 nil
  private func slotLength() -> CGFloat? {
    guard slotWidth == .current, words.indices.contains(slot) else { return nil }
    return widths[words[slot]]
  }

  public var body: some View {
    let sentence = label ?? before + (words.first ?? "") + after
    let tail = Self.splitLeadingSpace(after)
    let length = slotLength()
    // 앞 글 · 자리 · 뒤 글을 조각째 흘린다 — 한 줄에 안 들어가면(큰 글자) 조각이 통째로 다음 줄로 간다(웹 inline 과 같음). HStack 은 조각을 글자마다 쪼개 「일본/어로」 처럼 접었다
    // hako-debt: 줄 안 세로 맞춤이 기준선이 아니라 가운데 — 낱말만 일본어 글꼴로 넘어가 줄 높이가 달라지면 기준선이 반쯤 어긋날 수 있다. 보이면 TFlowLayout 에 기준선 맞춤 선택지를 더한다
    TFlowLayout(spacing: 0, lineSpacing: lineSpacing, alignment: Self.rowAlignment(textAlignment)) {
      if !before.isEmpty { Text(before) }
      // 모든 낱말을 한 칸에 겹쳐 둔다 — longest 는 칸 폭이 가장 긴 낱말, current 는 낱말을 한 줄로 재어 지금 자리 폭만 남긴다
      ZStack(alignment: .leading) {
        ForEach(Array(words.enumerated()), id: \.offset) { i, word in
          let p = Self.pose(index: i, current: current, previous: previous)
          Text(word)
            .modifier(MeasuredWord(on: slotWidth == .current) { w in
              // 다시 잰 폭은 둘레의 움직임을 물려받지 않고 바로 맞춘다
              var t = Transaction()
              t.disablesAnimations = true
              withTransaction(t) { widths[word] = w }
            })
            // 못 쟀을 때 첫 그림부터 지금 낱말 폭이 되게, 다른 낱말은 자리를 차지하지 않는다(투명해서 넘쳐도 안 보인다)
            .frame(width: slotWidth == .current && length == nil && i != current ? 0 : nil, alignment: .leading)
            .opacity(p.opacity)
            .offset(y: ts.reduceMotion ? 0 : p.y)
            .animation(i == current ? TenseigoEase.enter(TenseigoDuration.base) : TenseigoEase.exit(TenseigoDuration.base), value: current)
        }
      }
      // 받은 줄 폭보다 넓어지지 않는다(웹 max-w-full) — 줄보다 긴 낱말은 줄 끝에서 자른다
      .frame(minWidth: length == nil ? nil : 0, idealWidth: length, maxWidth: length, alignment: .leading)
      // 웹 overflow-hidden — 위아래 ±8 로 오가는 낱말 · 자리보다 넓은 낱말이 밖으로 보이지 않게
      .clipped()
      if !tail.space.isEmpty { Text(tail.space) }
      if !tail.rest.isEmpty { Text(tail.rest) }
    }
    // 조각마다 따로 그리므로 가운데 · 끝 맞춤을 받으면 시스템이 조각 앞뒤 빈칸을 지워 「일본어로주문」 처럼 붙는다 — 조각 안은 앞 맞춤, 줄 맞춤은 흘림 배치가 맡는다
    .multilineTextAlignment(.leading)
    .accessibilityElement(children: .ignore)
    .accessibilityLabel(sentence)
    .task(id: RotateKey(words: words, interval: interval, rounds: rounds, still: ts.reduceMotion, slotWidth: slotWidth)) {
      current = 0
      previous = nil
      slot = 0
      guard !ts.reduceMotion, words.count > 1 else { return }
      var step = 0
      while !Task.isCancelled {
        // current 는 걸음 안에서 base 를 한 번 더 기다리므로 그만큼 덜 머문다 — 한 낱말이 interval 만큼 보이게
        let wait = slotWidth == .current && step > 0 ? Self.dwell(interval) - TenseigoDuration.base : Self.dwell(interval)
        try? await Task.sleep(for: .seconds(wait))
        guard !Task.isCancelled else { return }
        step += 1
        let next = step % words.count
        let resize = TenseigoEase.enter(TenseigoDuration.base)
        if slotWidth == .longest {
          previous = current
          current = next
          slot = next
        } else if Self.widensFirst(from: widths[words[current]], to: widths[words[next]]) {
          withAnimation(resize) { slot = next }
          try? await Task.sleep(for: .seconds(TenseigoDuration.base))
          guard !Task.isCancelled else { return }
          previous = current
          current = next
        } else {
          previous = current
          current = next
          try? await Task.sleep(for: .seconds(TenseigoDuration.base))
          guard !Task.isCancelled else { return }
          withAnimation(resize) { slot = next }
        }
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
  let slotWidth: TRotatingWordsSlotWidth
}

/// current 일 때만 낱말을 한 줄로 두고 폭을 잰다 — longest 는 예전 그림 그대로
private struct MeasuredWord: ViewModifier {
  let on: Bool
  let measured: (CGFloat) -> Void

  func body(content: Content) -> some View {
    if on {
      content
        .fixedSize()
        .onGeometryChange(for: CGFloat.self) { $0.size.width } action: { measured($0) }
    } else {
      content
    }
  }
}
