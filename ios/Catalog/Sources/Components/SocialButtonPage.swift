import SwiftUI
import TenseigoUI

/// SocialButton — 카카오 · 구글, 크기 md · lg, 로딩 · 꺼짐
struct SocialButtonPage: View {
  @Environment(\.tenseigo) private var ts
  /// 로딩 중인 버튼 이름 — 누른 버튼만 돈다(Button 페이지와 같은 1.6초)
  @State private var loading: Set<String> = []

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
      CatalogSection(title: "로딩 · 꺼짐", note: "눌러 보세요. 버튼과 같습니다. 로딩 중에는 글이 자리만 지키고 스피너가 겹치며, 눌러도 아무 일도 하지 않습니다.") {
        TSocialButton("카카오 로그인", provider: .kakao, loading: loading.contains("kakao"), block: true) { run("kakao") }
        TSocialButton("Google 계정으로 계속", provider: .google, loading: loading.contains("google"), block: true) { run("google") }
        TSocialButton("카카오 로그인", provider: .kakao, block: true) {}.disabled(true)
      }
    }
  }

  /// 누르면 그 버튼만 잠시 로딩 — 로그인하는 척 기다렸다가 멈춘다
  private func run(_ id: String) {
    loading.insert(id)
    Task {
      try? await Task.sleep(for: .milliseconds(1600)) // tokens-only: 예제의 가짜 작업 시간(Button 페이지와 같은 1.6초)
      loading.remove(id)
    }
  }
}
