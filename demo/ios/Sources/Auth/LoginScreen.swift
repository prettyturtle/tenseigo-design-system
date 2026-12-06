import SwiftUI
import TenseigoUI

/// 로그인 — 소셜 로그인 두 개 · 이메일 로그인(검사 · 실패 안내) · 비밀번호 찾기 · 가입으로
struct LoginScreen: View {
  private enum Field: Hashable, Sendable { case email, password }

  @Environment(DemoStore.self) private var store
  @Environment(\.tenseigo) private var ts
  @Environment(\.toast) private var toast
  @State private var email = ""
  @State private var password = ""
  @State private var tried = false
  @State private var busy: String?
  @State private var signup = false
  /// 이메일 · 비밀번호가 맞지 않아 들어가지 못했다
  @State private var failed = false
  @State private var failures = 0
  @State private var resetOpen = false
  @State private var resetEmail = ""
  @State private var resetTried = false
  @FocusState private var focus: Field?

  var body: some View {
    let emailError = tried ? DemoValidation.email(email) : nil
    let passwordError = tried && password.isEmpty ? "비밀번호를 입력해 주세요." : nil
    let resetError = resetTried ? DemoValidation.email(resetEmail) : nil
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
          // 늘 그려 두고 열고 닫는다 — 열릴 때 움직임과 읽어 주기가 한 번 난다
          TInlineAlert(open: failed, pulseKey: String(failures), tone: .danger, body: "이메일 또는 비밀번호가 맞지 않아요. 다시 확인해 주세요.")
            .padding(.bottom, failed ? TenseigoSpace.s4 : 0)
          // 아이디 칸(.username) — 비밀번호 칸과 짝을 맺어 저장된 계정을 함께 채운다
          TTextField("이메일", value: $email, placeholder: "haru@example.com", help: emailError, status: emailError == nil ? .default : .error, keyboard: .emailAddress, contentType: .username, onNext: { focus = .password })
            .focused($focus, equals: .email)
          TTextField("비밀번호", variant: .password, value: $password, help: passwordError, status: passwordError == nil ? .default : .error, contentType: .password, submitLabel: .go, onSubmit: { _ in login() })
            .focused($focus, equals: .password)
        }
        TButton("로그인", size: .lg, loading: busy == "email", block: true) { login() }
        VStack(spacing: TenseigoSpace.s1) {
          TButton("비밀번호 찾기", variant: .ghost, size: .sm) {
            resetEmail = email
            resetTried = false
            resetOpen = true
          }
          HStack(spacing: TenseigoSpace.s1) {
            Text("처음이세요?").tenseigoText(ts.type.label).foregroundStyle(ts.colors.textMuted)
            TButton("가입하기", variant: .ghost, size: .sm) { signup = true }
          }
        }
        .frame(maxWidth: .infinity)
      }
    }
    // 위 막대가 없는 화면 — 빈 시스템 막대가 위 자리를 차지하지 않게
    .toolbar(.hidden, for: .navigationBar)
    .navigationDestination(isPresented: $signup) { SignupScreen() }
    .tSheet(isPresented: $resetOpen, title: "비밀번호 찾기", description: "가입한 이메일로 새 비밀번호를 정하는 링크를 보내 드려요.", showClose: true, footer: {
      TButton("링크 보내기", size: .lg, block: true) {
        resetTried = true
        guard DemoValidation.email(resetEmail) == nil else { return }
        resetOpen = false
        toast.show("메일을 보냈어요. 메일함을 확인해 주세요.", tone: .success, icon: .check)
      }
    }) {
      TTextField("이메일", value: $resetEmail, placeholder: "haru@example.com", help: resetError, status: resetError == nil ? .default : .error, keyboard: .emailAddress, contentType: .username)
    }
  }

  private func login() {
    tried = true
    guard DemoValidation.email(email) == nil, !password.isEmpty else { return }
    signIn("email")
  }

  /// 로그인하는 척 — 잠깐 처리 중을 보이고 들어간다. 이메일 로그인은 맞지 않으면 실패 안내
  private func signIn(_ via: String) {
    guard busy == nil else { return }
    busy = via
    failed = false
    Task {
      try? await Task.sleep(for: .seconds(TenseigoDuration.deliberate))
      busy = nil
      if via == "email" && !DemoValidation.canSignIn(email: email, password: password) {
        failures += 1
        failed = true
        return
      }
      focus = nil
      store.signedIn = true
    }
  }
}
