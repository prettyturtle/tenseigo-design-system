import SwiftUI
import TenseigoUI

/// 가입 — 이메일 · 비밀번호 · 닉네임 검사(칸을 떠날 때 · 가입을 누를 때) · 약관 동의 · 아래 「가입하기」
struct SignupScreen: View {
  @Environment(DemoStore.self) private var store
  @Environment(\.tenseigo) private var ts
  @Environment(\.dismiss) private var dismiss
  @State private var email = ""
  @State private var password = ""
  @State private var nickname = ""
  @State private var agreed: [String] = []
  /// 한 번이라도 가입을 눌렀으면 모든 칸의 오류를 보인다
  @State private var tried = false
  @State private var touched: Set<String> = []
  @State private var busy = false

  private let terms = [
    TAgreementItem(id: "tos", label: "서비스 이용약관", required: true) {
      Text("가상의 데모 약관입니다. 실제 서비스가 아니에요.")
    },
    TAgreementItem(id: "privacy", label: "개인정보 수집 · 이용", required: true) {
      Text("이메일과 닉네임을 학습 기록을 남기는 데에만 써요.")
    },
    TAgreementItem(id: "marketing", label: "새 클래스 · 할인 소식 받기", description: "언제든 설정에서 끌 수 있어요."),
  ]

  var body: some View {
    let errors = (
      email: show("email") ? DemoValidation.email(email) : nil,
      password: show("password") ? DemoValidation.password(password) : nil,
      nickname: show("nickname") ? DemoValidation.nickname(nickname) : nil
    )
    let termsOK = Set(terms.filter(\.required).map(\.id)).isSubset(of: Set(agreed))
    TAppScreen {
      TTopBar(title: "가입하기", onBack: { dismiss() })
    } bottom: {
      TBottomCTA(helper: tried && !termsOK ? "필수 약관에 동의해 주세요." : nil, primary: .init("가입하기", loading: busy) { submit(termsOK) })
    } content: {
      VStack(alignment: .leading, spacing: TenseigoSpace.s2) {
        TTextField("이메일", value: $email, placeholder: "haru@example.com", help: errors.email, status: errors.email == nil ? .default : .error, keyboard: .emailAddress, contentType: .emailAddress, onSettle: { _ in touched.insert("email") })
        TTextField("비밀번호", variant: .password, value: $password, help: errors.password ?? "영문과 숫자를 섞어 8자 이상", status: errors.password == nil ? .default : .error, contentType: .newPassword, onSettle: { _ in touched.insert("password") })
        TTextField("닉네임", value: $nickname, placeholder: "학습 기록에 보일 이름", help: errors.nickname, status: errors.nickname == nil ? .default : .error, showCount: true, countLimit: 12, onSettle: { _ in touched.insert("nickname") })
        TAgreement(items: terms, value: $agreed, invalid: tried && !termsOK)
      }
    }
  }

  private func show(_ field: String) -> Bool { tried || touched.contains(field) }

  private func submit(_ termsOK: Bool) {
    tried = true
    guard DemoValidation.email(email) == nil, DemoValidation.password(password) == nil, DemoValidation.nickname(nickname) == nil, termsOK else { return }
    busy = true
    Task {
      try? await Task.sleep(for: .seconds(TenseigoDuration.deliberate))
      busy = false
      store.userName = nickname.trimmingCharacters(in: .whitespaces)
      store.signedIn = true
    }
  }
}
