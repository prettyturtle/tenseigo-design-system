// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/learning/ChatComposer.page.tsx:209
struct DocSnippet_Learning_ChatComposer_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TChatComposer(text: <#$draft#>, placeholder: "日本語で話してみよう", suggestions: ["楽しかった！", "まあまあかな。"], onSend: <#send#>) {
      TIconButton("말하기", icon: .mic, variant: .tonal, size: .lg, pressed: <#$listening#>)
    }
  }
}

// site/src/pages/learning/ChatComposer.page.tsx:229
struct DocSnippet_Learning_ChatComposer_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TChatComposer(text: <#$draft#>, suggestions: <#choices#>, pickMode: .send, onSend: <#send#>)
  }
}

// site/src/pages/learning/ChatComposer.page.tsx:248
struct DocSnippet_Learning_ChatComposer_3: View {
  @Environment(\.tenseigo) private var ts
  @FocusState private var composing: Bool
  var body: some View {
    TChatComposer(text: <#$draft#>, autoFocus: !<#isPhone#>, disabled: <#replying#>, onSend: <#send#>)

    // 원하는 때에 직접
    TChatComposer(text: <#$draft#>, focused: $composing, onSend: <#send#>)
      .onAppear { composing = true }
  }
}

// site/src/pages/learning/ChatComposer.page.tsx:283
struct DocSnippet_Learning_ChatComposer_4: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TChatComposer(
      text: <#$draft#>,
      variant: .box,
      placeholder: "日本語で話してみよう",
      responding: <#replying#>,
      onVoiceMode: <#enterVoice#>,
      onStop: <#stopReply#>,
      onSend: <#send#>
    ) {
      TIconButton("말하기", icon: .mic, pressed: <#$listening#>)
    } leading: {
      TIconButton("사진 추가", icon: .imagePlus) { <#T##…##EmptyView#> }
    }
  }
}

// site/src/pages/learning/ChatComposer.page.tsx:317
struct DocSnippet_Learning_ChatComposer_5: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TChatComposer(text: <#$draft#>, variant: .box, responding: <#replying#>, onStop: <#stopReply#>, onSend: <#send#>)
  }
}

// site/src/pages/learning/ChatComposer.page.tsx:389
struct DocSnippet_Learning_ChatComposer_6: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TList(header: "댓글 \(<#T##comments.count##String#>)") {
      ForEach(<#T##comments##[DocItem]#>) { TListItem($0.name, description: $0.text) }
    }
    TChatComposer(text: <#$draft#>, label: "댓글", placeholder: "댓글을 입력해 주세요", sendLabel: "등록", lang: .ko, maxRows: 4, onSend: <#addComment#>)
  }
}
