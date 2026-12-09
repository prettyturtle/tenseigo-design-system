import SwiftUI
import TenseigoUI

/// ChatComposer — 답변 예시 · 마이크 · 바로 보내기 · 댓글 · 상자
struct ChatComposerPage: View {
  @State private var draft = ""
  @State private var boxDraft = ""
  @State private var toolsDraft = ""
  @State private var plainDraft = ""
  @State private var boxListening = false
  @State private var replying = false
  @State private var plainReplying = false
  @State private var quick = ""
  @State private var stripDraft = ""
  @State private var wrapDraft = ""
  @State private var comment = ""
  @State private var listening = false
  @State private var focusDraft = ""
  @State private var sent: [String] = []
  @FocusState private var composing: Bool
  @State private var refocusDraft = ""
  @State private var refocus: TChatComposerRefocus = .never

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
      CatalogSection(title: "좁은 화면의 칩 줄 — 끝 흐림", note: "칩이 한 줄에 다 들어가지 않으면 옆으로 밀어 봅니다. 더 볼 칩이 있는 쪽 끝이 글자까지 닿게 넓게 흐려집니다. 처음에는 오른쪽 끝만 흐리고, 끝까지 밀면 왼쪽 끝만 흐립니다. 넘치지 않으면 흐림이 없습니다.") {
        TChatComposer(text: $stripDraft, placeholder: "日本語で話してみよう", suggestions: ["楽しかった！", "まあまあかな。", "えっと、ちょっと考えさせて…", "また行きたい！"], onSend: { sent.append($0); stripDraft = "" })
          .frame(maxWidth: 300) // tokens-only: 문서 예시(NarrowStrip)와 같은 폭
      }
      CatalogSection(title: "칩을 줄 바꿔 감기 — wrapSuggestions", note: "wrapSuggestions: true 면 칩을 옆으로 밀지 않고 줄을 바꿔 감습니다. 칩 줄이 늘어난 만큼 입력 줄이 높아집니다. 줄보다 긴 칩은 줄 폭에 맞춰 끝을 말줄임표로 자릅니다.") {
        TChatComposer(text: $wrapDraft, placeholder: "日本語で話してみよう", suggestions: ["楽しかった！", "まあまあかな。", "ちょっと疲れた…", "また行きたい！", "えっと、ちょっと考えさせて…でも本当に楽しかったから、また一緒に行きたいな"], wrapSuggestions: true, onSend: { sent.append($0); wrapDraft = "" })
          .frame(maxWidth: 300) // tokens-only: 문서 예시(NarrowStrip)와 같은 폭
      }
      CatalogSection(title: "댓글", note: "한국어 입력 · 네 줄까지 자랍니다.") {
        TChatComposer(text: $comment, label: "댓글", placeholder: "댓글을 입력해 주세요", sendLabel: "등록", lang: .ko, maxRows: 4, onSend: { sent.append($0) })
      }
      CatalogSection(title: "포커스 주기", note: "앱이 FocusState 로 칸에 포커스를 줍니다. autoFocus 는 다른 칸에 포커스가 없을 때만 커서를 둡니다(키보드가 화면을 가리는 아이폰에서는 앱이 끕니다).") {
        TChatComposer(text: $focusDraft, focused: $composing, onSend: { sent.append($0) })
        TButton("입력칸에 포커스", variant: .secondary, size: .sm) { composing = true }
      }
      CatalogSection(title: "보낸 뒤 커서 빼기", note: "refocusOnSend: .never 면 보낸 뒤 칸에서 커서를 빼 키보드를 내립니다 — 상대의 답이 보입니다. .auto 면 하드웨어 키보드를 쓸 때만 칸으로 돌아오고, .always(기본)는 커서를 그대로 둡니다. 키보드로 보내기 버튼이나 칩을 눌렀으면 어느 값이든 칸으로 갑니다.") {
        TSegmentedControl("refocusOnSend", options: [TSegmentOption(value: TChatComposerRefocus.never, label: ".never"), TSegmentOption(value: .auto, label: ".auto"), TSegmentOption(value: .always, label: ".always")], value: $refocus)
        TChatComposer(text: $refocusDraft, label: "보낸 뒤 커서를 빼는 칸", placeholder: "日本語で話してみよう", suggestions: ["はい", "いいえ"], pickMode: .send, refocusOnSend: refocus, onSend: { sent.append($0) })
      }
      CatalogSection(title: "상자", note: "variant: .box — 상자 하나가 도구와 주 버튼까지 품습니다. 글이 줄을 바꾸면 위 칸 / 아래 도구 줄로 나뉘고, 글을 다 지우거나 보내면 한 줄로 돌아옵니다. 비어 있으면 음성 모드, 글이 있으면 보내기, 보내면 1.5초 동안 상대가 답하며 주 버튼이 정지가 됩니다.") {
        TChatComposer(
          text: $boxDraft,
          variant: .box,
          label: "상자에 보낼 말",
          placeholder: "日本語で話してみよう",
          responding: replying,
          onVoiceMode: { sent.append("음성 모드로 넘어가요") },
          onStop: { replying = false },
          onSend: { sent.append($0); replying = true }
        ) {
          TIconButton(boxListening ? "말하기 멈춤" : "말하기", icon: .mic, pressed: $boxListening)
        } leading: {
          TIconButton("사진 추가", icon: .imagePlus) { sent.append("사진 추가") }
        }
        .task(id: replying) {
          guard replying, (try? await Task.sleep(for: .seconds(1.5))) != nil else { return }
          replying = false
        }
      }
      CatalogSection(title: "상자 — 도구가 많을 때", note: "도구가 상자 안쪽 폭의 2/3 를 넘으면 글이 짧아도 두 줄입니다.") {
        TChatComposer(text: $toolsDraft, variant: .box, placeholder: "日本語で話してみよう", onVoiceMode: {}, onSend: { sent.append($0) }) {
          TIconButton("말하기", icon: .mic) {}
        } leading: {
          TIconButton("사진 추가", icon: .imagePlus) {}
        } trailing: {
          TIconButton("힌트 보기", icon: .lightbulb) {}
          TIconButton("번역 보기", icon: .languages) {}
          TIconButton("파일 추가", icon: .paperclip) {}
        }
      }
      CatalogSection(title: "상자 — 음성 모드 없이", note: "빈 칸의 주 버튼은 꺼진 보내기입니다. 답하는 중에도 칸은 켜져 있어 다음 말을 미리 쓸 수 있지만 보내지는 않습니다.") {
        TChatComposer(text: $plainDraft, variant: .box, responding: plainReplying, onStop: { plainReplying = false }, onSend: { sent.append($0); plainReplying = true })
          .task(id: plainReplying) {
            guard plainReplying, (try? await Task.sleep(for: .seconds(1.5))) != nil else { return }
            plainReplying = false
          }
        TChatComposer(text: .constant(""), variant: .box, placeholder: "日本語で話してみよう", disabled: true, onVoiceMode: {}, onSend: { _ in })
      }
      CatalogSection(title: "보낸 글") {
        ForEach(Array(sent.enumerated()), id: \.offset) { _, s in TokenLabel(name: s) }
      }
    }
  }
}
