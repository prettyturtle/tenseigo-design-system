import SwiftUI
import TenseigoUI

/// ChatComposer — 답변 예시 · 마이크 · 바로 보내기 · 댓글
struct ChatComposerPage: View {
  @State private var draft = ""
  @State private var quick = ""
  @State private var comment = ""
  @State private var listening = false
  @State private var sent: [String] = []

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "답변 예시 · 마이크", note: "칩을 누르면 칸에 채웁니다. 비어 있으면 보내기가 꺼집니다.") {
        TChatComposer(text: $draft, placeholder: "日本語で話してみよう", suggestions: ["楽しかった！", "まあまあかな。"], onSend: { sent.append($0) }) {
          TIconButton("말하기", icon: .mic, variant: .tonal, size: .lg, pressed: $listening)
        }
      }
      CatalogSection(title: "바로 보내기", note: "pickMode: .send 면 칩을 누르는 순간 보냅니다.") {
        TChatComposer(text: $quick, suggestions: ["はい", "いいえ"], pickMode: .send, onSend: { sent.append($0) })
      }
      CatalogSection(title: "댓글", note: "한국어 입력 · 네 줄까지 자랍니다.") {
        TChatComposer(text: $comment, label: "댓글", placeholder: "댓글을 입력해 주세요", sendLabel: "등록", lang: .ko, maxRows: 4, onSend: { sent.append($0) })
      }
      CatalogSection(title: "보낸 글") {
        ForEach(Array(sent.enumerated()), id: \.offset) { _, s in TokenLabel(name: s) }
      }
    }
  }
}
