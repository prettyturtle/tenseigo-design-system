import SwiftUI
import TenseigoUI

/// KanaCard — 소리 듣고 고르기 · 문제 카드
struct KanaCardPage: View {
  @State private var picked: Int?
  @State private var chosen = 0
  @State private var speech = CatalogSpeech()
  private let kana = ["か", "が", "きゃ", "っ"]
  private let answer = 0

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "소리 듣고 고르기", note: "소리(か)를 듣고 카드를 고릅니다. 카드를 누르면 바로 채점합니다. 정답은 ○, 오답은 흔들린 뒤 ✓ 가 오른쪽 아래에 찍히고, 나머지는 흐려집니다.") {
        HStack(spacing: TenseigoSpace.s3) {
          TAudioButton(playing: speech.binding(kana[answer]), label: "소리 듣기")
          TButton("다시", variant: .ghost, size: .sm, leadingIcon: TIcon(.rotateCcw)) { picked = nil }
        }
        // 지연 격자가 아니라 줄마다 HStack — 큰 글자에서 화면 밖으로 밀린 칸이 지워지면 접근성 검사가 「큰 글자 일부 미지원」으로 읽는다
        VStack(spacing: TenseigoSpace.s3) {
          ForEach(Array(stride(from: 0, to: kana.count, by: 2)), id: \.self) { row in
            HStack(spacing: TenseigoSpace.s3) {
              ForEach(row..<min(row + 2, kana.count), id: \.self) { i in
                TKanaCard(kana: kana[i], index: i + 1, state: state(i)) { picked = i }
              }
            }
          }
        }
      }
      CatalogSection(title: "고른 상태", note: "채점 전에 고른 카드는 안쪽 테두리와 바탕으로 표시합니다. 누른 카드가 고른 상태로 바뀝니다.") {
        HStack(spacing: TenseigoSpace.s3) {
          TKanaCard(kana: "か", index: 1, state: chosen == 0 ? .selected : .idle) { chosen = 0 }
          TKanaCard(kana: "が", index: 2, state: chosen == 1 ? .selected : .idle) { chosen = 1 }
        }
      }
      CatalogSection(title: "문제 카드", note: "readonly 면 누를 수 없는 그림 카드입니다. 다섯 글자가 넘으면 한 단계 작은 글자로 씁니다.") {
        HStack(spacing: TenseigoSpace.s3) {
          TKanaCard(kana: "さくら", readonly: true)
          TKanaCard(kana: "ありがとうございます", readonly: true)
        }
      }
    }
    .onDisappear { speech.stop() }
  }

  private func state(_ i: Int) -> TChoiceCardState {
    guard let picked else { return .idle }
    if i == picked { return i == answer ? .correct : .wrong }
    return .dim
  }
}
