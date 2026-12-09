import SwiftUI
import TenseigoUI

/// MatchPairs — 짝 맞추기 · 맞힌 짝 제어 · 좁은 칸 · 긴 낱말 · 일본어가 아닌 낱말
struct MatchPairsPage: View {
  @Environment(\.tenseigo) private var ts
  @State private var round = 1
  @State private var stats: TMatchStats?
  @State private var matched: Set<String> = ["inu", "hana"]
  private let pairs = [
    TMatchPair(id: "neko", word: "{猫|ねこ}", pron: "네코", meaning: "고양이"),
    TMatchPair(id: "inu", word: "{犬|いぬ}", pron: "이누", meaning: "개"),
    TMatchPair(id: "hana", word: "{花|はな}", pron: "하나", meaning: "꽃"),
    TMatchPair(id: "mizu", word: "{水|みず}", pron: "미즈", meaning: "물"),
  ]
  private let greetings = [
    TMatchPair(id: "konnichiwa", word: "こんにちは", pron: "곤니치와", meaning: "안녕하세요"),
    TMatchPair(id: "hajimemashite", word: "{初|はじ}めまして", pron: "하지메마시테", meaning: "처음 뵙겠습니다"),
    TMatchPair(id: "arigatou", word: "ありがとう", pron: "아리가토", meaning: "고마워요"),
    TMatchPair(id: "sumimasen", word: "すみません", pron: "스미마셍", meaning: "실례합니다"),
  ]
  /// 여섯 글자 이상 낱말(이슈 #34) · 라틴 낱말과 네모 글자 덩이(#37 · #38) — 문서 「긴 낱말」 예시와 같다
  private let long = [
    TMatchPair(id: "konnichiwa", word: "こんにちは", pron: "곤니치와", meaning: "안녕하세요"),
    TMatchPair(id: "hajimemashite", word: "はじめまして", pron: "하지메마시테", meaning: "처음 뵙겠습니다"),
    TMatchPair(id: "oyasuminasai", word: "おやすみなさい", pron: "오야스미나사이", meaning: "안녕히 주무세요"),
    TMatchPair(id: "itterasshai", word: "いってらっしゃい", pron: "잇테랏샤이", meaning: "다녀오세요"),
    TMatchPair(id: "issho", word: "{一緒|いっしょ}に{行|い}きましょう", pron: "잇쇼니이키마쇼", meaning: "같이 가요"),
    TMatchPair(id: "uketamawatte", word: "{承|うけたまわ}っております", pron: "우케타마왓테오리마스", meaning: "잘 받았습니다"),
    TMatchPair(id: "consonant", word: "consonant", meaning: "자음"),
    TMatchPair(id: "isshoukenmei", word: "{一生懸命|いっしょうけんめい}に{頑張|がんば}ります", meaning: "열심히 하겠습니다"),
    TMatchPair(id: "pen", word: "This is a pen.", meaning: "이것은 펜입니다"),
    TMatchPair(id: "nice", word: "nice to meet you.", meaning: "만나서 반가워요"),
  ]
  /// 일본어가 아닌 낱말(이슈 #40) — 문서 「일본어가 아닌 낱말」 예시와 같다
  private let english = [
    TMatchPair(id: "pronunciation", word: "pronunciation", pron: "프러넌시에이션", meaning: "발음"),
    TMatchPair(id: "consonant", word: "consonant", meaning: "자음"),
    TMatchPair(id: "pen", word: "This is a pen.", meaning: "이것은 펜입니다"),
    TMatchPair(id: "nice", word: "nice to meet you", meaning: "만나서 반가워요"),
  ]

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "짝 맞추기", note: "낱말 하나와 뜻 하나를 누릅니다. 짝이면 둘 다 ○ 로 남고, 아니면 흔들린 뒤 ✓ 를 잠깐 보이고 돌아옵니다.") {
        TMatchPairs(pairs: pairs, seed: round) { stats = $0 }
          .id(round)
        if let stats { Text("\(stats.attempts)번 중 \(stats.mistakes)번 틀림").tenseigoText(ts.type.caption) }
        TButton("새 판", variant: .secondary, size: .sm) {
          round += 1
          stats = nil
        }
      }
      CatalogSection(title: "맞힌 짝 제어", note: "맞힌 짝을 부모가 가질 수 있습니다. 이 예시는 두 짝을 맞힌 채로 시작하고, 맞힌 칸은 더 누를 수 없습니다.") {
        TMatchPairs(pairs: pairs, matched: $matched)
        Text("맞힌 짝 \(matched.count) / \(pairs.count)").tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted)
        TButton("처음으로", variant: .ghost, size: .sm) { matched = ["inu", "hana"] }
          .disabled(matched == ["inu", "hana"])
      }
      CatalogSection(title: "좁은 칸", note: "담는 폭이 좁을 때입니다. 글이 안 들어가면 도장 자리가 없는 왼쪽 여백을 줄여 쓰고, 그래도 넘치면 칸 안에서 줄을 바꿉니다. 폭이 296pt 보다 좁으면 낱말 글자를 한 단계 작게 그립니다.") {
        Text("폭 300").tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted)
        TMatchPairs(pairs: greetings, defaultMatched: ["hajimemashite"])
          .frame(width: 300) // tokens-only: 확인용 폭
        Text("폭 288").tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted)
        TMatchPairs(pairs: greetings)
          .frame(width: 288) // tokens-only: 확인용 폭
        Text("폭 248").tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted)
        TMatchPairs(pairs: greetings)
          .frame(width: 248) // tokens-only: 확인용 폭
      }
      CatalogSection(title: "긴 낱말", note: "칸에 들어가지 않는 긴 낱말은 그 낱말만 글자를 한 단계 작게(type.body) 그려 한 줄에 넣습니다. 같은 줄의 짧은 낱말은 그대로입니다. 작게 그려도 들어가지 않으면 칸 안에서 줄을 바꿉니다. 가나 · 한자 · 전각 부호로만 된 낱말은 줄이 모두 같은 자리에서 시작하고 줄 덩이는 도장 자리를 비운 채 칸 가운데에 놓입니다. 라틴 글자 낱말은 칸에 들어가면 중간에서 끊지 않고, 띄어쓰기가 섞인 낱말은 줄마다 가운데에 놓입니다. 한자보다 넓은 후리가나도 칸 안에 들어가도록 그만큼 자리를 둡니다.") {
        ForEach([(153, 318), (140, 292), (120, 252)], id: \.1) { cell, width in
          Text("칸 폭 \(cell)pt (전체 \(width)pt)").tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted)
          TMatchPairs(pairs: long)
            .frame(width: CGFloat(width)) // tokens-only: 확인용 폭(문서 예시와 같음)
        }
      }
      CatalogSection(title: "일본어가 아닌 낱말", note: "wordLang 에 언어를 넘기면(예: en) 낱말을 적힌 글자 그대로 그 언어로 읽습니다. 칸에 들어가는 낱말과 띄어 쓴 구는 일본어와 글자 크기 · 자리가 같고, 작게 그려도 칸에 안 들어가는 한 낱말만 그 언어 사전의 음절 자리에서 하이픈을 넣어 줄을 바꿉니다. 짝을 맞혔을 때 알림 · 뜻 · 발음 줄은 화면 언어 그대로입니다.") {
        Text("칸 폭 140pt (전체 292pt)").tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted)
        TMatchPairs(pairs: english, wordLang: "en")
          .frame(width: 292) // tokens-only: 확인용 폭(문서 예시와 같음)
      }
    }
  }
}
