import SwiftUI
import TenseigoUI

/// SpeakerBubble — 가려 두기 · 내 말 · 노래방 · 소리 중심 · 일반 채팅 · 확정 전(faded)
struct SpeakerBubblePage: View {
  @Environment(\.tenseigo) private var ts
  @State private var revealed = false
  @State private var sending = true
  @State private var speech = CatalogSpeech()
  private let line = "では、{教科書|きょうかしょ}の{十|じゅっ}ページを{開|ひら}いてください。"

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "글자로 보기", note: "기본은 글자를 가리고 「글자로 보기」 로 엽니다. 열고 닫아도 말풍선 높이가 그대로입니다.") {
        TSpeakerBubble(
          name: "다나카 선생님", role: "담임", avatarText: "田", tone: .neutral,
          line: line,
          pron: "[데와, 쿄-카쇼노 줏페-지오 히라이테 쿠다사이]",
          meaning: "그럼, 교과서 10쪽을 펴 주세요.",
          revealed: $revealed,
          footer: { TAudioButton(playing: speech.binding(line), size: .sm, slow: false) }
        )
      }
      CatalogSection(title: "내 말", note: "좌우가 바뀌고 바탕이 옅은 계절색입니다.") {
        TSpeakerBubble(name: "나", avatarText: "나", tone: .neutral, side: .me, line: "{元気|げんき}です！", pron: "[겡키데스!]", meaning: "잘 지내요!", revealable: false)
      }
      CatalogSection(title: "노래방 · 소리 중심", note: "소리 중심 단계는 한글 발음이 크게 위, 일본어는 작은 글자로 아래입니다.") {
        TSpeakerBubble(name: "사쿠라", avatarText: "桜", line: "{今日|きょう}もお{疲|つか}れ。", pron: "[쿄-모 오츠카레]", revealable: false, progress: 0.5)
        TSpeakerBubble(name: "사쿠라", avatarText: "桜", emphasis: .sound, line: "{今日|きょう}もお{疲|つか}れ。", pron: "쿄-모 오츠카레", revealable: false)
      }
      CatalogSection(title: "이어 말하기 · 이름 숨김", note: "같은 사람이 이어 말하면 얼굴 · 이름 줄을 한 번만 그립니다(얼굴 자리는 비워 줄을 맞춤). 이름 · 얼굴을 숨길 수도 있습니다.") {
        TSpeakerBubble(name: "사쿠라", avatarText: "桜", line: "{明日|あした}ね！", revealable: false)
        TSpeakerBubble(name: "사쿠라", avatarText: "桜", line: "{遅|おく}れないでよ。", revealable: false, identity: .continued)
        TSpeakerBubble(name: "나", side: .me, line: "うん！", revealable: false, identity: .hidden)
      }
      CatalogSection(title: "일반 채팅", note: "표기를 풀지 않고 글 그대로, 줄바꿈을 지킵니다. 맨 위에 답장 인용을 둘 수 있습니다.") {
        TSpeakerBubble(name: "민지", avatarText: "민", line: "3시 어때?\n역 앞에서 봐요", revealable: false, plain: true, quote: {
          Text("「내일 몇 시에 만나?」에 답장").tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted).padding(.bottom, TenseigoSpace.s2)
        })
      }
      CatalogSection(title: "한국어 글 안의 후리가나", note: "plain 과 함께 plainRuby 를 주면 글 그대로인 대사 안의 {漢字|かんじ} 만 후리가나로 그립니다. 글자 크기와 줄바꿈은 그대로이고, 후리가나가 든 줄만 위가 늘어납니다.") {
        TSpeakerBubble(name: "튜터", avatarText: "튜", line: "「{名前|なまえ}」는 이름이라는 뜻이에요.\n「お{名前|なまえ}は？」 하고 물어봐요.", revealable: false, plain: true, plainRuby: true)
      }
      CatalogSection(title: "확정 전", note: "보내는 중 · 받아 적는 중인 말은 말풍선 바탕과 대사 글자만 옅게 둡니다. 이름 · 후리가나 · 발음 · 뜻은 제 색 그대로이고, 확정하면 색이 스르륵 돌아옵니다.") {
        TSpeakerBubble(name: "나", side: .me, line: "{明日|あした}は{図書館|としょかん}で", meaning: "내일은 도서관에서", revealable: false, faded: sending)
        TSpeakerBubble(name: "하루", avatarText: "春", line: "いいね、{一緒|いっしょ}に{行|い}こう！", pron: "[이이네, 잇쇼니 이코-]", meaning: "좋아, 같이 가자!", revealable: false, faded: sending)
        TButton(sending ? "확정하기" : "다시 옅게", variant: .secondary, size: .sm) { sending.toggle() }
      }
    }
    .onDisappear { speech.stop() }
  }
}
