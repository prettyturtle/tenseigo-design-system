import SwiftUI
import TenseigoUI

/// ChatThread — 대화 쌓기 · 입력 중 · 보냄 상태 · 입력 줄 · 이어 말하기 · 앞쪽 대화 불러오기 · 글 문단 모양 · 확정 전 옅게(pending) · 줄 꾸미기(rowModifier) · 뼈대로 기다리기(transient) · 설명 섞기(말마다 plain · plainRuby)
struct ChatThreadPage: View {
  @Environment(\.tenseigo) private var ts
  @State private var draft = ""
  @State private var waiting = false
  @State private var tutor = false
  @State private var older: TLoadMore.Status = .idle
  @State private var olderPages = 0
  /// 받아 적는 중 — 같은 말이 늘다가 확정된다
  @State private var listening = false
  /// 찾은 말 칠하기 — 앱이 rowModifier 로 줄을 꾸미는 예
  @State private var found = false
  /// 맨 끝 뼈대 줄로 기다리는 중 — 같은 id 로 결과가 되어 풀린다
  @State private var skeleton = false
  @State private var skeletonID = ""
  @State private var messages: [TChatMessage] = [
    TChatMessage(id: "1", side: .other, name: "하루", line: "おはよう！{今日|きょう}は{何|なに}するの？", pron: "[오하요-! 쿄-와 나니스루노?]", meaning: "안녕! 오늘은 뭐 해?", avatarText: "春", divider: "11월 27일 목요일"),
    TChatMessage(id: "2", side: .other, name: "하루", line: "{私|わたし}は{図書館|としょかん}に{行|い}くよ。", meaning: "나는 도서관에 가.", avatarText: "春", continued: true),
    TChatMessage(id: "3", side: .me, line: "{部活|ぶかつ}に{行|い}くよ。", time: "오전 8:05", status: .read),
  ]

  var body: some View {
    TChatThread(
      messages: messages, typing: waiting ? "하루" : nil,
      otherStyle: tutor ? .text : .bubble, showMeIdentity: !tutor, fitMine: tutor,
      olderStatus: older, onLoadOlder: loadOlder, animateNew: true,
      rowModifier: { message, row in
        // 칠하기는 줄 높이를 바꾸지 않게 바탕만 바깥으로 넓힌다 — 기본 간격도 그대로 보이고, 보던 자리 지키기도 흔들리지 않는다
        row.background {
          RoundedRectangle(cornerRadius: TenseigoRadius.md).fill(found && message.id == "3" ? ts.colors.surface2 : .clear).padding(-TenseigoSpace.s2)
        }
      }
    ) {
      TChatComposer(text: $draft, suggestions: ["楽しかった！", "まあまあかな。"], sendDisabled: waiting, onSend: send)
    }
    .navigationTitle("ChatThread")
    .toolbar {
      // 상대가 한 명뿐인 AI 튜터 화면 — 상대 말은 글 문단, 내 말풍선은 이름 · 얼굴 없이 글 길이만큼
      Toggle("튜터 모양", isOn: $tutor)
      Menu("더 보기") {
        // 받아 적는 말이 옅은 채 늘다가 확정되면 또렷해진다
        Button("받아 적기", action: listen).disabled(listening)
        Toggle("찾은 말 칠하기", isOn: $found)
        Button("뼈대로 기다리기", action: waitWithSkeleton).disabled(skeleton)
        Button("결과로 풀기", action: resolveSkeleton).disabled(!skeleton)
        // 한국어 설명(글 그대로, 안의 일본어 낱말만 후리가나)과 일본어 대사를 한 대화에 — 말마다 plain · plainRuby
        Button("설명 섞기", action: mix)
      }
    }
  }

  private func mix() {
    let n = messages.count
    messages += [
      TChatMessage(id: "x\(n)", side: .other, name: "튜터", line: "자기소개에서는 먼저 「{名前|なまえ}」를 말해요. 이름이라는 뜻이에요.\n아래 대사를 듣고 따라 해 보세요.", avatarText: "튜", plain: true, plainRuby: true),
      TChatMessage(id: "x\(n + 1)", side: .other, name: "튜터", line: "わたしの{名前|なまえ}はミンジです。", pron: "[와타시노 나마에와 민지데스]", meaning: "제 이름은 민지예요.", avatarText: "튜", continued: true),
      // 학습자가 친 글은 { } 를 글 그대로
      TChatMessage(id: "x\(n + 2)", side: .me, line: "상대 이름을 물을 때는 {뭐|라고} 해요?", plain: true, plainRuby: false),
    ]
  }

  private func send(_ text: String) {
    let id = "m\(messages.count + 1)"
    // 보내는 동안은 옅게 — 받으면 같은 id 로 pending 을 빼 색이 돌아온다
    messages.append(TChatMessage(id: id, side: .me, line: text, time: "오전 8:06", pending: .sending))
    waiting = true
    Task {
      try? await Task.sleep(for: .seconds(0.6))
      replace(id) { TChatMessage(id: id, side: .me, line: text, time: "오전 8:06", status: .sent) }
      try? await Task.sleep(for: .seconds(1.2))
      waiting = false
      messages.append(TChatMessage(id: "r\(messages.count + 1)", side: .other, name: "하루", line: "いいね！", avatarText: "春", revealable: false))
    }
  }

  /// 음성 입력 흉내 — 받아 적는 글이 조금씩 늘다가 확정된다(같은 id)
  private func listen() {
    let id = "v\(messages.count + 1)"
    let words = ["{明日|あした}", "{明日|あした}は", "{明日|あした}は{雨|あめ}", "{明日|あした}は{雨|あめ}かな。"]
    listening = true
    messages.append(TChatMessage(id: id, side: .me, line: words[0], pending: .listening))
    Task {
      for w in words.dropFirst() {
        try? await Task.sleep(for: .seconds(0.7))
        replace(id) { TChatMessage(id: id, side: .me, line: w, pending: .listening) }
      }
      try? await Task.sleep(for: .seconds(0.7))
      replace(id) { TChatMessage(id: id, side: .me, line: words[words.count - 1], time: "오전 8:07", status: .sent) }
      listening = false
    }
  }

  /// 맨 끝에 임시 뼈대 줄을 둔다 — 뼈대가 생기고 사라지는 것만으로는 「새 메시지 보기」가 뜨지 않는다
  private func waitWithSkeleton() {
    skeletonID = "job\(messages.count + 1)"
    skeleton = true
    messages.append(TChatMessage(id: skeletonID, side: .other, name: "하루", line: "", avatarText: "春", revealable: false, transient: true, footer: AnyView(TSkeleton(lines: 3))))
  }

  /// 같은 id 로 결과를 넣는다 — 위로 올려 읽는 중이면 새 말이라 「새 메시지 보기」가 뜬다(시간이 아니라 메뉴로 풀어 UI 테스트가 때를 정한다)
  private func resolveSkeleton() {
    let id = skeletonID
    replace(id) { TChatMessage(id: id, side: .other, name: "하루", line: "{結果|けっか}が{出|で}たよ。", avatarText: "春", revealable: false) }
    skeleton = false
  }

  private func replace(_ id: String, with make: () -> TChatMessage) {
    if let i = messages.firstIndex(where: { $0.id == id }) { messages[i] = make() }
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
