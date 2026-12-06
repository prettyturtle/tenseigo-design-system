import SwiftUI
import TenseigoUI

/// AnswerLine — 조각 옮기기 · 채점 결과
struct AnswerLinePage: View {
  @State private var value: [String] = []
  @State private var result: TAnswerResult?
  @State private var englishMd: [String] = []
  @State private var englishSm: [String] = []
  @State private var mixedSm: [String] = []
  @Environment(\.tenseigo) private var ts
  private let tiles = [
    TAnswerTile(id: "watashi", text: "{私|わたし}は"), TAnswerTile(id: "gakusei", text: "{学生|がくせい}"),
    TAnswerTile(id: "desu", text: "です"), TAnswerTile(id: "ka", text: "か"),
  ]
  private let english = ["breakfast", "I", "school", "with", "eat", "before", "my", "going", "family", "to"].map { TAnswerTile(id: $0, text: $0) }
  // 후리가나가 섞인 문제 — sm 이면 「いつも」 처럼 후리가나 없는 조각도 같은 읽기 자리를 둔다
  private let mixed = [
    TAnswerTile(id: "gakkou", text: "{学校|がっこう}に"), TAnswerTile(id: "mae", text: "{行|い}く{前|まえ}に"),
    TAnswerTile(id: "asagohan", text: "{朝|あさ}ごはんを"), TAnswerTile(id: "tabemasu", text: "{食|た}べます"),
    TAnswerTile(id: "kazoku", text: "{家族|かぞく}と"), TAnswerTile(id: "watashi", text: "{私|わたし}は"),
    TAnswerTile(id: "itsumo", text: "いつも"),
  ]

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "문장 만들기", note: "조각을 누르면 답 줄 끝으로 날아가 붙고, 떠난 자리는 빈 칸으로 남습니다. 답 줄에서 다시 누르면 원래 자리로 돌아갑니다.") {
        TAnswerLine(tiles: tiles, value: $value, result: result, disabled: result != nil)
        HStack(spacing: TenseigoSpace.s2) {
          TButton("채점", variant: .secondary, size: .sm) { result = grade() }.disabled(value.isEmpty || result != nil)
          TButton("다시", variant: .ghost, size: .sm) {
            result = nil
            value = []
          }
        }
      }
      CatalogSection(title: "결과", note: "정답은 ○, 부분 정답은 △, 오답은 답 줄이 흔들린 뒤 ✓ 입니다.") {
        TAnswerLine(tiles: tiles, value: .constant(["watashi", "gakusei", "desu"]), result: .correct, disabled: true)
        TAnswerLine(tiles: tiles, value: .constant(["gakusei", "watashi", "desu"]), result: .partial, disabled: true)
      }
      CatalogSection(title: "크기", note: "같은 조각 10개를 기본과 sm 으로 놓았습니다. sm 은 본문 크기 · 높이 44 라 보관함 줄 수가 줄어듭니다. 조각 수로 저절로 바뀌지 않습니다.") {
        Text("기본 (md)").tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted)
        TAnswerLine(tiles: english, value: $englishMd)
        Text("size: .sm").tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted)
        TAnswerLine(tiles: english, value: $englishSm, size: .sm)
      }
      CatalogSection(title: "후리가나가 섞인 문제", note: "sm 에서도 후리가나는 그대로 그립니다. 「いつも」 처럼 후리가나가 없는 조각도 같은 읽기 자리를 두어, 글자를 크게 해도 조각 높이가 같습니다.") {
        TAnswerLine(tiles: mixed, value: $mixedSm, size: .sm)
      }
    }
  }

  private func grade() -> TAnswerResult {
    if value == ["watashi", "gakusei", "desu"] { return .correct }
    return Set(value) == Set(["watashi", "gakusei", "desu"]) ? .partial : .wrong
  }
}
