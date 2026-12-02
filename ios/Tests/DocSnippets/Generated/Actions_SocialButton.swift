// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/actions/SocialButton.page.tsx:26
struct DocSnippet_Actions_SocialButton_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TSocialButton("카카오 로그인", provider: .kakao) { <#signIn(.kakao)#> }
    TSocialButton("Google 계정으로 계속", provider: .google) { <#signIn(.google)#> }
  }
}

// site/src/pages/actions/SocialButton.page.tsx:47
struct DocSnippet_Actions_SocialButton_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TSocialButton("로그인", provider: .kakao, size: .md) { }
    TSocialButton("Google 계정으로 로그인", provider: .google, size: .md) { }
  }
}
