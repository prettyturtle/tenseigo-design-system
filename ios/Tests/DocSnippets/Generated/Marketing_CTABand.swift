// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/marketing/CTABand.page.tsx:87
struct DocSnippet_Marketing_CTABand_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TCTABand(
      title: "오늘, 일본에서 다시 태어나 볼까요?",
      description: "카드 등록 없이 첫 장면부터 바로 시작해요.",
      actions: { TButton("무료로 시작", size: .lg) { <#start()#> } }
    )
  }
}

// site/src/pages/marketing/CTABand.page.tsx:134
struct DocSnippet_Marketing_CTABand_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TCTABand(title: "새 장면 소식 받기", description: "한 달에 한 번, 새로 열린 장면과 계절 이벤트를 메일로 보내 드려요.", tone: .surface, stamp: nil) {
      TTextField("이메일", value: <#$email#>, placeholder: "이메일 주소", status: <#error#> ? .error : .default, hideLabel: true)
        .keyboardType(.emailAddress).textContentType(.emailAddress)
      TButton("구독") { <#subscribe()#> }
    }
  }
}
