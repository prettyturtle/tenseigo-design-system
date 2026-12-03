import SwiftUI
import TenseigoUI

/// 로그인 — 소셜 로그인 두 개 · 이메일 로그인(검사) · 가입으로
struct LoginScreen: View {
  @Environment(DemoStore.self) private var store
  @Environment(\.tenseigo) private var ts
  @State private var email = ""
  @State private var password = ""
  @State private var tried = false
  @State private var busy: String?
  @State private var signup = false

  var body: some View {
    let emailError = tried ? DemoValidation.email(email) : nil
    let passwordError = tried && password.isEmpty ? "비밀번호를 입력해 주세요." : nil
    TAppScreen {
      EmptyView()
    } content: {
      VStack(alignment: .leading, spacing: TenseigoSpace.s6) {
        VStack(alignment: .leading, spacing: TenseigoSpace.s2) {
          TBrand(size: .md)
          Text("다시 만나서 반가워요").tenseigoText(ts.type.title).foregroundStyle(ts.colors.text).accessibilityAddTraits(.isHeader)
          Text("로그인하고 이어서 배워 볼까요?").tenseigoText(ts.type.body).foregroundStyle(ts.colors.textMuted)
        }
        .padding(.top, TenseigoSpace.s8)
        VStack(spacing: TenseigoSpace.s3) {
          TSocialButton("카카오로 계속하기", provider: .kakao, loading: busy == "kakao", block: true) { signIn("kakao") }
          TSocialButton("Google 로 계속하기", provider: .google, loading: busy == "google", block: true) { signIn("google") }
        }
        HStack(spacing: TenseigoSpace.s3) {
          TDivider()
          Text("또는 이메일로").tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted).fixedSize()
          TDivider()
        }
        VStack(spacing: 0) {
          TTextField("이메일", value: $email, placeholder: "haru@example.com", help: emailError, status: emailError == nil ? .default : .error, keyboard: .emailAddress, contentType: .emailAddress)
          TTextField("비밀번호", variant: .password, value: $password, help: passwordError, status: passwordError == nil ? .default : .error, contentType: .password)
        }
        TButton("로그인", size: .lg, loading: busy == "email", block: true) {
          tried = true
          if DemoValidation.email(email) == nil && !password.isEmpty { signIn("email") }
        }
        HStack(spacing: TenseigoSpace.s1) {
          Text("처음이세요?").tenseigoText(ts.type.label).foregroundStyle(ts.colors.textMuted)
          TButton("가입하기", variant: .ghost, size: .sm) { signup = true }
        }
        .frame(maxWidth: .infinity)
      }
    }
    .navigationDestination(isPresented: $signup) { SignupScreen() }
  }

  /// 로그인하는 척 — 잠깐 처리 중을 보이고 들어간다
  private func signIn(_ via: String) {
    guard busy == nil else { return }
    busy = via
    Task {
      try? await Task.sleep(for: .seconds(TenseigoDuration.deliberate))
      busy = nil
      store.signedIn = true
    }
  }
}
