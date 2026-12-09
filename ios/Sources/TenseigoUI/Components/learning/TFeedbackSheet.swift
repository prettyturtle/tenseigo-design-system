import SwiftUI

/// 채점 결과 — 정답 ○ · 부분 정답 △(조각 하나 틀림 · 가나 한 글자 차이 등) · 오답 ✓
public enum TFeedbackResult: Sendable, CaseIterable {
  case correct, partial, wrong
}

extension View {
  /// 채점 결과 시트(`tSheet` 위). 정답은 ○ 도장, 부분 정답은 △ + 바른 답, 오답은 ✓ + 바른 답 + 이유 설명. 열릴 때 진동한다(정답 · 부분 정답 success, 오답 error).
  /// 시트가 올라오는 동안(duration.slow)은 주요 버튼과 닫기 요청을 받지 않는다 — 「확인」 을 두 번 눌러 결과를 못 보고 넘어가지 않게. 동작 줄이기면 바로 받는다.
  /// `myAnswer` 를 주면 「내 답」 줄이 생기고 바른 답과 다른 글자를 칠한다. `onReplay` 를 주면 「다시 듣기」 버튼이 생긴다
  public func tFeedbackSheet(
    isPresented: Binding<Bool>,
    result: TFeedbackResult,
    title: String? = nil,
    subtitle: String? = nil,
    answer: String? = nil,
    answerLabel: String? = nil,
    answerLang: TenseigoLanguage = .ja,
    myAnswer: String? = nil,
    myAnswerLabel: String? = nil,
    explanation: String? = nil,
    continueLabel: String? = nil,
    replayLabel: String? = nil,
    contained: Bool = false,
    dismissible: Bool = true,
    onRequestClose: ((TSheetCloseReason) -> Void)? = nil,
    onContinue: @escaping () -> Void,
    onReplay: (() -> Void)? = nil
  ) -> some View {
    modifier(FeedbackSheetModifier(
      isPresented: isPresented, result: result, title: title, subtitle: subtitle, answer: answer, answerLabel: answerLabel, answerLang: answerLang,
      myAnswer: myAnswer, myAnswerLabel: myAnswerLabel, explanation: explanation, continueLabel: continueLabel, replayLabel: replayLabel,
      contained: contained, dismissible: dismissible, onRequestClose: onRequestClose, onContinue: onContinue, onReplay: onReplay
    ))
  }
}

private struct FeedbackSheetModifier: ViewModifier {
  @Binding var isPresented: Bool
  let result: TFeedbackResult
  let title: String?
  let subtitle: String?
  let answer: String?
  let answerLabel: String?
  let answerLang: TenseigoLanguage
  let myAnswer: String?
  let myAnswerLabel: String?
  let explanation: String?
  let continueLabel: String?
  let replayLabel: String?
  let contained: Bool
  let dismissible: Bool
  let onRequestClose: ((TSheetCloseReason) -> Void)?
  let onContinue: () -> Void
  let onReplay: (() -> Void)?
  @State private var armed = false
  @Environment(\.tenseigo) private var ts

  func body(content: Content) -> some View {
    let l = ts.messages.learn
    let copy = TFeedbackSheetRules.copy(result, l, ts.messages.ui)
    let heading = title ?? copy.title
    content
      .tSheet(
        isPresented: $isPresented, contained: contained, dismissible: dismissible, label: TenseigoMessages.fill(l.gradeResult, ["title": heading]),
        onRequestClose: { reason in
          guard armed else { return }
          if let onRequestClose { onRequestClose(reason) } else { isPresented = false }
        },
        footer: {
          HStack(spacing: TenseigoSpace.s2) {
            if let onReplay { TButton(replayLabel ?? l.replay, variant: .secondary, size: .lg, block: true, action: onReplay) }
            TButton(continueLabel ?? copy.cta, size: .lg, block: true) { if armed { onContinue() } }
          }
        },
        content: { panel(heading) }
      )
      .tenseigoHaptic(.success, trigger: isPresented) { old, new in !old && new && result != .wrong }
      .tenseigoHaptic(.error, trigger: isPresented) { old, new in !old && new && result == .wrong }
      .task(id: isPresented) {
        armed = false
        guard isPresented else { return }
        let delay = TFeedbackSheetRules.armDelay(reduced: ts.reduceMotion, slow: TenseigoDuration.slow)
        if delay > 0 { try? await Task.sleep(for: .seconds(delay)) }
        if !Task.isCancelled { armed = true }
      }
  }

  private func panel(_ heading: String) -> some View {
    let ok = result == .correct
    let ui = ts.messages.ui
    let l = ts.messages.learn
    return VStack(alignment: .leading, spacing: TenseigoSpace.s4) {
      HStack(spacing: TenseigoSpace.s3) {
        ZStack {
          Circle().fill(result == .wrong ? ts.colors.wrongSoft : ts.colors.correctSoft)
          if isPresented {
            TStamp(stamp: TFeedbackSheetRules.stamp(result), size: TenseigoSpace.s10, delay: ts.reduceMotion ? 0 : TFeedbackSheetRules.stampDelay, decorative: true)
          }
        }
        .frame(width: TenseigoComponent.FeedbackSheet.badge, height: TenseigoComponent.FeedbackSheet.badge)
        .accessibilityHidden(true)
        VStack(alignment: .leading, spacing: 0) {
          Text(heading).tenseigoText(ts.type.headline).foregroundStyle(ok ? ts.colors.correct : ts.colors.text)
            .accessibilityAddTraits(.isHeader)
            .modifier(FocusWhenShown(shown: isPresented))
          if ok, let subtitle { Text(subtitle).tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted) }
          if !ok, let answer {
            if let myAnswer {
              let plain = answerLang == .ja ? TFeedbackSheetRules.closestAnswer(myAnswer, answer) : answer
              let d = TFeedbackSheetRules.diff(myAnswer, plain)
              compare(myAnswerLabel ?? ui.myAnswer, myAnswer, d.mine, tone: .wrong)
              compare(answerLabel ?? l.correct, plain, d.correct, tone: .correct)
            } else {
              HStack(alignment: .firstTextBaseline, spacing: 0) {
                Text("\(answerLabel ?? l.correct): ").tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted)
                Text(answerLang == .ja ? TRubyText.japanese(Ruby.plain(answer)) : AttributedString(answer))
                  .tenseigoText(ts.type.caption, family: answerLang == .ja ? .jp : .sans, weight: .medium)
                  .foregroundStyle(ts.colors.text)
              }
              .accessibilityElement(children: .combine)
            }
          }
        }
      }
      if let explanation { Text(explanation).tenseigoText(ts.type.body).foregroundStyle(ts.colors.text) }
    }
  }

  private func compare(_ label: String, _ text: String, _ ranges: [Range<Int>], tone: THighlight.Tone) -> some View {
    HStack(alignment: .firstTextBaseline, spacing: 0) {
      Text("\(label): ").tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted)
      THighlight(text, ranges: ranges, tone: tone)
        .tenseigoText(ts.type.caption, family: answerLang == .ja ? .jp : .sans, weight: .medium)
        .foregroundStyle(ts.colors.text)
        .environment(\.locale, Locale(identifier: answerLang == .ja ? "ja_JP" : "ko_KR"))
    }
    .accessibilityElement(children: .combine)
  }
}

/// 시트의 규칙 — 웹 FeedbackSheet 의 도우미와 같다
enum TFeedbackSheetRules {
  static let stampDelay = 160.0 // tokens-only: 웹 FeedbackSheet 도장 delay(ms) — 시트가 자리 잡을 즈음

  /// 결과마다 기본 제목 · 주요 버튼 글자
  nonisolated static func copy(_ r: TFeedbackResult, _ l: TenseigoMessages.Learn, _ ui: TenseigoMessages.UI) -> (title: String, cta: String) {
    switch r {
    case .correct: (l.feedbackCorrect, ui.continue)
    case .partial: (l.feedbackPartial, ui.continue)
    case .wrong: (l.feedbackWrong, l.retry)
    }
  }

  nonisolated static func stamp(_ r: TFeedbackResult) -> TStampDefinition {
    switch r {
    case .correct: .maru
    case .partial: .sankaku
    case .wrong: .check
    }
  }

  /// 누름을 받지 않을 시간(초) — 동작 줄이기면 0
  nonisolated static func armDelay(reduced: Bool, slow: Double) -> Double { reduced ? 0 : slow }

  /// 내 답과 바른 답에서 서로 다른 글자 자리(글자 단위 최장 공통 부분으로 맞춘다 — 웹 answerDiff)
  nonisolated static func diff(_ mine: String, _ correct: String) -> (mine: [Range<Int>], correct: [Range<Int>]) {
    let a = Array(mine), b = Array(correct)
    let n = a.count, m = b.count
    var lcs = Array(repeating: Array(repeating: 0, count: m + 1), count: n + 1)
    for i in stride(from: n - 1, through: 0, by: -1) {
      for j in stride(from: m - 1, through: 0, by: -1) {
        lcs[i][j] = a[i] == b[j] ? lcs[i + 1][j + 1] + 1 : Swift.max(lcs[i + 1][j], lcs[i][j + 1])
      }
    }
    var outMine: [Range<Int>] = [], outCorrect: [Range<Int>] = []
    func mark(_ list: inout [Range<Int>], _ at: Int) {
      if let last = list.last, last.upperBound == at { list[list.count - 1] = last.lowerBound..<(at + 1) } else { list.append(at..<(at + 1)) }
    }
    // 웹 diffLines 처럼 연달아 빠지고 더해진 글자를 모았다가 짝짓는다 — 칠할 자리만 필요하므로 짝 순서는 상관없다
    var i = 0, j = 0
    while i < n || j < m {
      if i < n, j < m, a[i] == b[j] {
        i += 1
        j += 1
      } else if j < m, i >= n || lcs[i][j + 1] >= lcs[i + 1][j] {
        mark(&outCorrect, j)
        j += 1
      } else {
        mark(&outMine, i)
        i += 1
      }
    }
    return (outMine, outCorrect)
  }

  /// `{疲|つか}` 표기의 바른 답을 글자로 — 한자 그대로와 읽기(가나) 가운데 내 답과 덜 다른 쪽
  nonisolated static func closestAnswer(_ mine: String, _ answer: String) -> String {
    let segs = Ruby.parse(answer)
    let kanji = segs.map(\.text).joined()
    let kana = segs.map { $0.reading ?? $0.text }.joined()
    func size(_ d: (mine: [Range<Int>], correct: [Range<Int>])) -> Int { (d.mine + d.correct).reduce(0) { $0 + $1.count } }
    return size(diff(mine, kana)) < size(diff(mine, kanji)) ? kana : kanji
  }
}

/// 시트가 다 올라오면 화면 읽기 초점을 결과 제목으로 — 결과를 먼저 듣고 버튼으로 가게(웹 data-autofocus 는 주요 버튼).
/// 초점 상태를 시트 안의 뷰가 가져야 시트를 건너 묶이지 않는 문제를 피한다
private struct FocusWhenShown: ViewModifier {
  let shown: Bool
  @AccessibilityFocusState private var focused: Bool

  func body(content: Content) -> some View {
    content
      .accessibilityFocused($focused)
      .task(id: shown) {
        guard shown else { return }
        // 시스템 시트가 처음 초점을 정한 뒤에 옮긴다
        try? await Task.sleep(for: .seconds(TenseigoDuration.slow))
        if !Task.isCancelled { focused = true }
      }
  }
}
