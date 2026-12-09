// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/marketing/Footer.page.tsx:51
struct DocSnippet_Marketing_Footer_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    // 앱에는 Footer 가 없다 (사이트 전용) — 설정 화면 아래 약관 링크만 같은 문구 · 같은 순서로
    HStack(spacing: TenseigoSpace.s4) {
      TLink("이용약관", href: "/terms")
      TLink("개인정보처리방침", href: "/privacy")
    }
  }
}

// site/src/pages/marketing/Footer.page.tsx:97
struct DocSnippet_Marketing_Footer_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    // 앱에는 Footer 가 없다 (사이트 전용) — 앱 안 결제 화면에 사업자 정보가 필요하면 같은 항목 · 같은 순서로
    TDescriptionList(items: [.init("상호", value: "주식회사 텐세이고"), .init("대표", value: "홍길동"), .init("사업자등록번호", value: "000-00-00000")])
  }
}
