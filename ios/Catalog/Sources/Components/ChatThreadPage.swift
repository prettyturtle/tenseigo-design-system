import SwiftUI
import TenseigoUI

/// ChatThread — 대화 쌓기 · 입력 중 · 보냄 상태 · 입력 줄 · 이어 말하기 · 앞쪽 대화 불러오기 · 글 문단 모양
struct ChatThreadPage: View {
  @State private var draft = ""
  @State private var waiting = false
  @State private var tutor = false
  @State private var older: TLoadMore.Status = .idle
  @State private var olderPages = 0
  @State private var messages: [TChatMessage] = [
    TChatMessage(id: "1", side: .other, name: "하루", line: "おはよう！{今日|きょう}は{何|なに}するの？", pron: "[오하요-! 쿄-와 나니스루노?]", meaning: "안녕! 오늘은 뭐 해?", avatarText: "春", divider: "11월 27일 목요일"),
    TChatMessage(id: "2", side: .other, name: "하루", line: "{私|わたし}は{図書館|としょかん}に{行|い}くよ。", meaning: "나는 도서관에 가.", avatarText: "春", continued: true),
    TChatMessage(id: "3", side: .me, line: "{部活|ぶかつ}に{行|い}くよ。", time: "오전 8:05", status: .read),
  ]

  var body: some View {
    TChatThread(
      messages: messages, typing: waiting ? "하루" : nil,
      otherStyle: tutor ? .text : .bubble, showMeIdentity: !tutor, fitMine: tutor,
      olderStatus: older, onLoadOlder: loadOlder
    ) {
      TChatComposer(text: $draft, suggestions: ["楽しかった！", "まあまあかな。"], sendDisabled: waiting, onSend: send)
    }
    .navigationTitle("ChatThread")
    .toolbar {
      // 상대가 한 명뿐인 AI 튜터 화면 — 상대 말은 글 문단, 내 말풍선은 이름 · 얼굴 없이 글 길이만큼
      Toggle("튜터 모양", isOn: $tutor)
    }
  }

  private func send(_ text: String) {
    let id = "m\(messages.count + 1)"
    messages.append(TChatMessage(id: id, side: .me, line: text, time: "오전 8:06", status: .sent))
    waiting = true
    Task {
      try? await Task.sleep(for: .seconds(1.2))
      waiting = false
      messages.append(TChatMessage(id: "r\(messages.count + 1)", side: .other, name: "하루", line: "いいね！", avatarText: "春", revealable: false))
    }
  }

  /// 위로 올리면 앞쪽 묶음 — 두 번째는 실패해 「다시 시도」, 세 번째(화면 한 장보다 큰 30개)로 끝
  private func loadOlder() {
    older = .loading
    Task {
      try? await Task.sleep(for: .seconds(1))
      olderPages += 1
      if olderPages == 2 {
        older = .error
        return
      }
      let page = olderPages
      let batch = (1...(page == 3 ? 30 : 6)).map { i in
        TChatMessage(id: "old\(page)-\(i)", side: i.isMultiple(of: 2) ? .me : .other, name: i.isMultiple(of: 2) ? nil : "하루", line: "{昨日|きのう}の{話|はなし}", time: "어제 \(page)-\(i)", avatarText: i.isMultiple(of: 2) ? nil : "春", revealable: false)
      }
      messages.insert(contentsOf: batch, at: 0)
      older = olderPages >= 3 ? .end : .idle
    }
  }
}
