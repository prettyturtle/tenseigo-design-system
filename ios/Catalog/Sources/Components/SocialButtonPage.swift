import SwiftUI
import TenseigoUI

/// SocialButton — 카카오 · 구글, 크기 md · lg, 로딩 · 꺼짐
struct SocialButtonPage: View {
  @Environment(\.tenseigo) private var ts
  @State private var loading = false

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "회사별", note: "색 · 로고는 각 회사 버튼 지침의 값이라 바꿀 수 없고, 어두운 화면에서도 그대로입니다. 다른 로그인 버튼과 같은 크기로 나란히 둡니다.") {
        TSocialButton("카카오 로그인", provider: .kakao, block: true) {}
        TSocialButton("Google 계정으로 계속", provider: .google, block: true) {}
      }
      CatalogSection(title: "크기", note: "높이 40 · 52pt 입니다. 모서리는 카카오 지침의 12pt 에 구글도 맞춥니다.") {
        HStack(spacing: TenseigoSpace.s2) {
          TSocialButton("로그인", provider: .kakao, size: .md) {}
          TSocialButton("Google 계정으로 로그인", provider: .google, size: .md) {}
        }
      }
      CatalogSection(title: "로딩 · 꺼짐", note: "버튼과 같습니다. 로딩 중에는 글이 자리만 지키고 스피너가 겹칩니다.") {
        TSocialButton("카카오 로그인", provider: .kakao, loading: loading, block: true) {}
        TSocialButton("Google 계정으로 계속", provider: .google, loading: loading, block: true) {}
        TButton(loading ? "로딩 멈추기" : "로딩 보기", variant: .ghost, size: .sm) { loading.toggle() }
        TSocialButton("카카오 로그인", provider: .kakao, block: true) {}.disabled(true)
      }
    }
  }
}
