import SwiftUI

/// 말하기 결과 — 알아들은 문장을 낱말마다 판정 칠(정답 · 오답, 비슷함은 정답 색 점선)로 보이고, 점수와 내 녹음 · 대사 다시 듣기를 둔다.
/// 말하는 동안은 확정된 낱말 뒤에 받아 적는 중인 글(interim)을 옅게 잇는다. 판정은 색만이 아니라 선 모양과 읽어 주는 글로도 알린다.
public struct TSpeechResult: View {
  /// 낱말 하나의 판정 — 맞음 · 비슷함 · 다름
  public enum Judge: Sendable, CaseIterable {
    case correct, close, wrong
  }

  /// 알아들은 낱말 — `{漢字|かんじ}` 표기, judge 가 없으면 판정 전(칠하지 않는다)
  public struct Word: Sendable, Equatable {
    public let text: String
    public let judge: Judge?

    public init(_ text: String, judge: Judge? = nil) {
      self.text = text
      self.judge = judge
    }
  }

  private let words: [Word]
  private let interim: String?
  private let score: Double?
  private let scoreLabel: String?
  private let recordingSrc: URL?
  private let modelSrc: URL?
  private let modelSlowSrc: URL?
  private let label: String?
  @Environment(\.tenseigo) private var ts

  /// `score` 는 0~100(없으면 그리지 않는다), `recordingSrc` 를 주면 「내 녹음 듣기」, `modelSrc` 를 주면 「대사 듣기」 + ゆっくり
  public init(words: [Word] = [], interim: String? = nil, score: Double? = nil, scoreLabel: String? = nil, recordingSrc: URL? = nil, modelSrc: URL? = nil, modelSlowSrc: URL? = nil, label: String? = nil) {
    self.words = words
    self.interim = interim
    self.score = score
    self.scoreLabel = scoreLabel
    self.recordingSrc = recordingSrc
    self.modelSrc = modelSrc
    self.modelSlowSrc = modelSlowSrc
    self.label = label
  }

  public var body: some View {
    let t = ts.messages.ui
    let l = ts.messages.learn
    VStack(alignment: .leading, spacing: TenseigoSpace.s4) {
      if let score {
        let n = Self.clamp(score)
        let name = scoreLabel ?? t.speechScore
        HStack(alignment: .firstTextBaseline, spacing: TenseigoSpace.s2) {
          Text(name).tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted)
          Text(TenseigoMessages.fill(t.ratingStar, ["n": n])).monospacedDigit().tenseigoText(ts.type.title, weight: .bold).foregroundStyle(ts.colors.text)
        }
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(TenseigoMessages.fill(t.ratingOf, ["label": name, "max": 100, "n": n]))
      }
      TFlowLayout(spacing: TenseigoSpace.s1, lineSpacing: TenseigoSpace.s2) {
        ForEach(Array(words.enumerated()), id: \.offset) { _, w in word(w) }
        if let interim {
          Text(interim).tenseigoText(ts.type.jaLine, family: .jp).foregroundStyle(ts.colors.textSubtle)
            .padding(.horizontal, TenseigoSpace.s1)
            .accessibilityLabel(Text(TRubyText.japanese(interim)))
        }
      }
      if modelSrc != nil || recordingSrc != nil {
        TFlowLayout(spacing: TenseigoSpace.s6, lineSpacing: TenseigoSpace.s3) {
          if let modelSrc {
            HStack(spacing: TenseigoSpace.s2) {
              TAudioButton(src: modelSrc, slowSrc: modelSlowSrc, size: .md)
              Text(l.listenLine).tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted).accessibilityHidden(true)
            }
          }
          if let recordingSrc {
            HStack(spacing: TenseigoSpace.s2) {
              TAudioButton(src: recordingSrc, size: .md, slow: false, label: t.speechMine)
              Text(t.speechMine).tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted).accessibilityHidden(true)
            }
          }
        }
      }
    }
    .accessibilityElement(children: .contain)
    .accessibilityLabel(label ?? t.speechResult)
  }

  private func word(_ w: Word) -> some View {
    let l = ts.messages.learn
    let shape = RoundedRectangle(cornerRadius: TenseigoRadius.sm)
    let fade = TenseigoEase.standard(TenseigoDuration.base)
    // 판정 움직임은 바탕 · 테두리에만(웹 transition-[background-color,box-shadow]) — 낱말 글자 · 폭은 따라 움직이지 않는다
    return TRubyText(w.text)
      .foregroundStyle(ts.colors.text)
      .padding(.horizontal, TenseigoSpace.s1)
      .background {
        ZStack { if let j = w.judge { shape.fill(j == .wrong ? ts.colors.wrongSoft : ts.colors.correctSoft) } }
          .animation(fade, value: w.judge)
      }
      .overlay {
        ZStack {
          if let j = w.judge {
            // 정답 · 오답은 채점 칸과 같은 1.5, 비슷함은 2 점선(웹 choiceLook · outline-2 dashed)
            shape.strokeBorder(j == .wrong ? ts.colors.wrong : ts.colors.correct, style: StrokeStyle(lineWidth: j == .close ? ChoiceGeometry.ring : ChoiceLook.graded, dash: j == .close ? [TenseigoSpace.s1] : []))
          }
        }
        .animation(fade, value: w.judge)
      }
      .accessibilityElement(children: .ignore)
      .accessibilityLabel(Text(TRubyText.japanese(Ruby.plain(w.text))) + Text(w.judge.map { ", " + Self.judgeText($0, l) } ?? ""))
  }

  /// 점수는 0~100 정수(웹 `clampScore`)
  nonisolated static func clamp(_ n: Double) -> Int {
    n.isFinite ? Int(Swift.min(100, Swift.max(0, n)).rounded()) : 0
  }

  nonisolated static func judgeText(_ j: Judge, _ l: TenseigoMessages.Learn) -> String {
    switch j {
    case .correct: l.correct
    case .close: l.partial
    case .wrong: l.wrong
    }
  }
}
