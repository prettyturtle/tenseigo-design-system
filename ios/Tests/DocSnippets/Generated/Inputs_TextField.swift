// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/inputs/TextField.page.tsx:367
struct DocSnippet_Inputs_TextField_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TTextField(
      "선배에게 “수고하셨습니다”",
      variant: .ja,
      value: <#$value#>,
      result: <#result#>,                // .correct → ○ 도장 · .wrong → ✓ 도장
      micActive: <#listening#>,
      onSettle: { (<#liveCheck($0)#>, $0).0 },   // 로마자 경고 — 조합(markedText)이 끝난 뒤에만
      onSubmit: { (<#grade($0)#>, $0).0 },       // 맞으면 result = .correct
      onMicPress: { <#toggleMic()#> }
    )
  }
}

// site/src/pages/inputs/TextField.page.tsx:401
struct DocSnippet_Inputs_TextField_3: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TTextField("답", variant: .ja, value: <#$value#>, romaji: .hiragana)
    TTextField("답", variant: .ja, value: <#$value#>, romaji: .katakana)
  }
}

// site/src/pages/inputs/TextField.page.tsx:424
struct DocSnippet_Inputs_TextField_4: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TTextField("답", variant: .ja, value: <#$value#>, romaji: .hiragana, onRomajiInput: { raw, kana in if raw != kana { <#hideGuide()#> } })
  }
}

// site/src/pages/inputs/TextField.page.tsx:439
enum LoginField { case account, password }
struct DocSnippet_Inputs_TextField_5: View {
  @Environment(\.tenseigo) private var ts
  @FocusState private var loginFocus: LoginField?
  var body: some View {

    TTextField("이메일", value: <#$email#>, keyboard: .emailAddress, contentType: .emailAddress, submitLabel: .next, onSubmit: { _ in loginFocus = .password })
      .focused($loginFocus, equals: .account)
    TTextField("비밀번호", variant: .password, value: <#$pw#>, submitLabel: .go, onSubmit: { _ in <#signIn()#> })
      .focused($loginFocus, equals: .password)
  }
}

// site/src/pages/inputs/TextField.page.tsx:571
struct DocSnippet_Inputs_TextField_6: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TTextField("이름", reserveHelp: false)
    TSelect("단계", options: <#stages#>, value: <#$stage#>, reserveHelp: false)
  }
}

// site/src/pages/inputs/TextField.page.tsx:601
struct DocSnippet_Inputs_TextField_7: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TTextField("사업자 번호", value: <#$biz#>, mask: .groups([3, 2, 5]))   // 값은 숫자만
  }
}

// site/src/pages/inputs/TextField.page.tsx:615
struct DocSnippet_Inputs_TextField_8: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TTextField("보낼 금액", value: <#$amount#>, mask: .thousands, unit: "원")
  }
}

// site/src/pages/inputs/TextField.page.tsx:629
struct DocSnippet_Inputs_TextField_9: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TTextField("비밀번호", variant: .password, value: <#$pw#>, help: "8자 이상", capsLockHint: true)
  }
}
