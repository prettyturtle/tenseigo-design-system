// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/inputs/TextFieldRecipes.tsx:310
struct DocSnippet_Inputs_TextFieldRecipes_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TTextField("인증번호", variant: .code, value: <#$code#>, help: <#help#>, status: <#expired#> ? .error : <#status#>, length: 6, onComplete: <#verify#>)
      .disabled(<#expired#>)
    HStack {
      TButton("인증번호 다시 받기", variant: .secondary, size: .sm, action: <#send#>)
      Text("남은 시간")
      TCountdown(target: <#sentAt#> + 180, label: "인증 남은 시간") { _ = true }
    }
  }
}

// site/src/pages/inputs/TextFieldRecipes.tsx:334
struct DocSnippet_Inputs_TextFieldRecipes_3: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TTextField("새 비밀번호", variant: .password, value: <#$pw#>, capsLockHint: true).textContentType(.newPassword)
    TChecklist(title: "비밀번호 규칙", items: <#rules.map { TChecklistItem(id: $0.id, label: $0.label, done: $0.test(pw)) }#>)
  }
}

// site/src/pages/inputs/TextFieldRecipes.tsx:349
struct DocSnippet_Inputs_TextFieldRecipes_4: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TTextField("새 비밀번호", variant: .password, value: <#$pw#>)
    <#T##TSegmentBar("비밀번호 강도: \(s.label)", total: 4, segments: [TSegment(label: s.label, value: score, tone: s.tone)])##EmptyView#>
  }
}

// site/src/pages/inputs/TextFieldRecipes.tsx:366
struct DocSnippet_Inputs_TextFieldRecipes_5: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    Grid {
      GridRow { TTextField("성 (한자)", value: <#$family#>).textContentType(.familyName); TTextField("이름 (한자)", value: <#$given#>).textContentType(.givenName) }
      GridRow { TTextField("성 읽기 (가타카나)", variant: .ja, value: <#$familyKana#>, romaji: .katakana); TTextField("이름 읽기 (가타카나)", variant: .ja, value: <#$givenKana#>, romaji: .katakana) }
    }
  }
}

// site/src/pages/inputs/TextFieldRecipes.tsx:392
struct DocSnippet_Inputs_TextFieldRecipes_6: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    <#T##TField("쿠폰 번호", help: help, status: status) { HStack { TTextField("쿠폰 번호", hideLabel: true, value: $coupon, onSubmit: apply); TButton("적용", variant: .secondary, action: apply) } }##EmptyView#>
    <#T##TField("적립금", help: "사용할 수 있는 적립금 12,400원") { HStack { TTextField("적립금", hideLabel: true, value: $points, mask: .thousands, unit: "원"); TButton("모두 사용", variant: .secondary) { points = "\(available)" } } }##EmptyView#>
  }
}

// site/src/pages/inputs/TextFieldRecipes.tsx:417
struct DocSnippet_Inputs_TextFieldRecipes_7: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    <#T##TField("API 키", help: "한 번만 보여 드려요. 안전한 곳에 복사해 두세요.") { HStack { TTextField("API 키", hideLabel: true, variant: .password, value: .constant(key), readOnly: true); TCopyButton(text: key, appearance: .button) } }##EmptyView#>
  }
}
