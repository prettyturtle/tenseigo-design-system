// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/learning/ChatThread.page.tsx:443
struct DocSnippet_Learning_ChatThread_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TChatThread(messages: <#messages#>, typing: <#waiting#> ? "하루" : nil) {
      <#T##Composer(onSend: send)##EmptyView#>
    }
  }
}

// site/src/pages/learning/ChatThread.page.tsx:464
struct DocSnippet_Learning_ChatThread_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TChatThread(messages: <#messages#>, typing: <#waiting#> ? "하루" : nil) {
      TChatComposer(text: <#$draft#>, suggestions: <#suggestions#>, disabled: <#waiting#>, onSend: <#send#>)
    }
  }
}

// site/src/pages/learning/ChatThread.page.tsx:490
struct DocSnippet_Learning_ChatThread_3: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TChatThread(messages: <#messages#>, label: "지민과 대화", plain: true) {
      TChatComposer(text: <#$draft#>, label: "메시지", lang: .ko, onSend: <#send#>)
    }
    // 한 말: TChatMessage(id: "2", side: .me, line: "좋아", time: "오전 8:05",
    //   status: .failed, onRetry: { resend("2") }, quote: .init(name: "지민", text: "7시 어때?"),
    //   divider: "11월 27일 목요일")
  }
}

// site/src/pages/learning/ChatThread.page.tsx:524
struct DocSnippet_Learning_ChatThread_4: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TChatThread(messages: <#messages#>, label: "튜터와 대화", plain: true, plainRuby: true)
    // 일본어 대사: TChatMessage(id: "2", side: .other, name: "튜터", line: "わたしの{名前|なまえ}はミンジです。",
    //   pron: "[와타시노 나마에와 민지데스]", meaning: "제 이름은 민지예요.", continued: true, plain: false)
    // 학습자가 친 글: TChatMessage(id: "3", side: .me, line: typed, plainRuby: false)
  }
}

// site/src/pages/learning/ChatThread.page.tsx:551
struct DocSnippet_Learning_ChatThread_5: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TChatThread(messages: <#messages#>, otherStyle: .text, showMeIdentity: false, fitMine: true) {
      TChatComposer(text: <#$draft#>, onSend: <#send#>)
    }
    // 이어 말하기: TChatMessage(id: "2", side: .other, name: "튜터", line: "…", continued: true)
  }
}

// site/src/pages/learning/ChatThread.page.tsx:578
struct DocSnippet_Learning_ChatThread_6: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TChatThread(messages: <#messages#>, olderStatus: <#status#>, onLoadOlder: <#loadOlder#>) {
      TChatComposer(text: <#$draft#>, suggestions: <#chips#>, onSend: <#send#>)
    }
  }
}

// site/src/pages/learning/ChatThread.page.tsx:601
struct DocSnippet_Learning_ChatThread_7: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TChatThread(messages: <#messages#>, typing: <#waiting#> ? "하루" : nil, animateNew: true) {
      TChatComposer(text: <#$draft#>, disabled: <#waiting#>, onSend: <#send#>)
    }
  }
}

// site/src/pages/learning/ChatThread.page.tsx:627
struct DocSnippet_Learning_ChatThread_8: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TChatThread(messages: <#messages#>, plain: true, animateNew: true)
    // 한 말: TChatMessage(id: "8", side: .me, line: "곧 갈게", time: "오전 8:05", pending: .sending)
    //       TChatMessage(id: "9", side: .me, line: heard, pending: .listening)
  }
}

// site/src/pages/learning/ChatThread.page.tsx:646
struct DocSnippet_Learning_ChatThread_9: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    // className · data 는 웹 전용 — 네이티브는 행을 꾸미는 자리
    TChatThread(messages: <#messages#>, plain: true, rowModifier: { message, row in
      // 줄 높이를 바꾸지 않게 바탕만 바깥으로 넓힌다(높이를 바꾸는 꾸밈은 처음 그릴 때부터 줄 것)
      row.background {
        RoundedRectangle(cornerRadius: TenseigoRadius.md).fill(message.id == <#foundID#> ? ts.colors.surface2 : .clear).padding(-TenseigoSpace.s2)
      }
    })
  }
}

// site/src/pages/learning/ChatThread.page.tsx:686
struct DocSnippet_Learning_ChatThread_10: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TChatThread(messages: <#messages#> + [
      // 기다리는 동안 맨 끝 뼈대 줄 — 받아 쓴 말은 그 앞(messages)에 붙인다
      TChatMessage(id: <#job.id#>, side: .other, name: "튜터", line: "", transient: true, footer: AnyView(TSkeleton(lines: 3))),
    ], otherStyle: .text, animateNew: true)
    // 끝나면 같은 id 로 transient 없이 결과를 넣는다 — TChatMessage(id: job.id, side: .other, name: "튜터", line: result)
  }
}

// site/src/pages/learning/ChatThread.page.tsx:712
struct DocSnippet_Learning_ChatThread_11: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    // 같은 일: ScrollView 는 화면 폭 그대로, 안쪽 말 묶음만 폭을 제한해 가운데로
    // 안 주면 sheet.maxWidth — SwiftUI 는 처음부터 이 폭의 가운데 열로 그려 왔다
    TChatThread(messages: <#messages#>, contentMaxWidth: TenseigoComponent.Sheet.maxWidth) {
      TChatComposer(text: <#$draft#>, onSend: <#send#>)
        .frame(maxWidth: TenseigoComponent.Sheet.maxWidth)
    }
    // 부품 안: ScrollView { VStack { <#T##…##EmptyView#> }.frame(maxWidth: contentMaxWidth).frame(maxWidth: .infinity) }
  }
}
