import SwiftUI
import TenseigoUI

/// MatchPairs — 짝 맞추기 · 맞힌 짝 제어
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
    }
  }
}
