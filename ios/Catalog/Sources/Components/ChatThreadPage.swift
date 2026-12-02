import SwiftUI
import TenseigoUI

/// ChatThread — 대화 쌓기 · 입력 중 · 보냄 상태 · 입력 줄
struct ChatThreadPage: View {
  @State private var draft = ""
  @State private var waiting = false
  @State private var messages: [TChatMessage] = [
    TChatMessage(id: "1", side: .other, name: "하루", line: "おはよう！{今日|きょう}は{何|なに}するの？", pron: "[오하요-! 쿄-와 나니스루노?]", meaning: "안녕! 오늘은 뭐 해?", avatarText: "春", divider: "11월 27일 목요일"),
    TChatMessage(id: "2", side: .me, line: "{部活|ぶかつ}に{行|い}くよ。", time: "오전 8:05", status: .read),
  ]

  var body: some View {
    TChatThread(messages: messages, typing: waiting ? "하루" : nil) {
      TChatComposer(text: $draft, suggestions: ["楽しかった！", "まあまあかな。"], disabled: waiting, onSend: send)
    }
    .navigationTitle("ChatThread")
  }

  private func send(_ text: String) {
    let id = "\(messages.count + 1)"
    messages.append(TChatMessage(id: id, side: .me, line: text, time: "오전 8:06", status: .sent))
    waiting = true
    Task {
      try? await Task.sleep(for: .seconds(1.2))
      waiting = false
      messages.append(TChatMessage(id: "\(messages.count + 1)", side: .other, name: "하루", line: "いいね！", avatarText: "春", revealable: false))
    }
  }
}
