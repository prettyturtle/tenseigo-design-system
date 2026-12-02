// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/inputs/Agreement.page.tsx:56
struct DocSnippet_Inputs_Agreement_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TAgreement(items: <#items#>, value: <#$agreed#>, invalid: <#tried#> && !<#ok#>)
    TButton("동의하고 가입하기", block: true) { <#signUp()#> }
    // ok = TAgreement.allRequiredAgreed(items, agreed)
  }
}

// site/src/pages/inputs/Agreement.page.tsx:80
struct DocSnippet_Inputs_Agreement_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TAgreement(items: <#items#>, value: <#$agreed#>, expand: .inline)   // 항목 바로 아래에 펼친다
  }
}

// site/src/pages/inputs/Agreement.page.tsx:101
struct DocSnippet_Inputs_Agreement_3: View {
  @Environment(\.tenseigo) private var ts
  @Environment(\.openURL) private var openURL
  var body: some View {
    TAgreement(items: <#items#>, value: <#$agreed#>, onView: { id in openURL(<#termsURL(id)#>) })
  }
}
