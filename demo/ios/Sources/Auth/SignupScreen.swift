import SwiftUI
import TenseigoUI

/// 가입 — 이메일 · 비밀번호 · 닉네임 검사(칸을 떠날 때 · 가입을 누를 때) · 위 오류 모음 · 약관 동의 · 아래 「가입하기」
struct SignupScreen: View {
  private enum Field: Hashable, Sendable { case email, password, nickname }

  @Environment(DemoStore.self) private var store
  @Environment(\.tenseigo) private var ts
  @Environment(\.dismiss) private var dismiss
  @State private var email = ""
  @State private var password = ""
  @State private var nickname = ""
  @State private var agreed: [String] = []
  /// 한 번이라도 가입을 눌렀으면 모든 칸의 오류를 보인다
  @State private var tried = false
  /// 가입을 누른 횟수 — 오류 모음이 누를 때마다 초점을 다시 받게
  @State private var tries = 0
  /// 한 번 떠난 칸 — 그 칸부터 오류를 보인다(치는 중에는 보이지 않는다)
  @State private var touched: Set<Field> = []
  @State private var busy = false
  @FocusState private var focus: Field?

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
      email: show(.email) ? DemoValidation.email(email) : nil,
      password: show(.password) ? DemoValidation.password(password) : nil,
      nickname: show(.nickname) ? DemoValidation.nickname(nickname) : nil
    )
    let summary: [TErrorSummary<Field>.Item] = tried
      ? [(Field.email, errors.email), (.password, errors.password), (.nickname, errors.nickname)].compactMap { field, message in message.map { .init(id: field, message: $0) } }
      : []
    let termsOK = DemoValidation.allRequired(terms.filter(\.required).map(\.id), agreed: agreed)
    TAppScreen {
      TTopBar(title: "가입하기", onBack: { dismiss() })
    } bottom: {
      TBottomCTA(helper: tried && !termsOK ? "필수 약관에 동의해 주세요." : nil, primary: .init("가입하기", loading: busy) { submit(termsOK) })
    } content: {
      VStack(alignment: .leading, spacing: TenseigoSpace.s2) {
        TErrorSummary(errors: summary, focusKey: String(tries)) { focus = $0 }
        TTextField("이메일", value: $email, placeholder: "haru@example.com", help: errors.email, status: errors.email == nil ? .default : .error, keyboard: .emailAddress, contentType: .username, onNext: { focus = .password })
          .focused($focus, equals: .email)
        TTextField("비밀번호", variant: .password, value: $password, help: errors.password ?? "영문과 숫자를 섞어 8자 이상", status: errors.password == nil ? .default : .error, contentType: .newPassword, onNext: { focus = .nickname })
          .focused($focus, equals: .password)
        TTextField("닉네임", value: $nickname, placeholder: "학습 기록에 보일 이름", help: errors.nickname, status: errors.nickname == nil ? .default : .error, showCount: true, countLimit: 12)
          .focused($focus, equals: .nickname)
        TAgreement(items: terms, value: $agreed, invalid: tried && !termsOK)
      }
    }
    .onChange(of: focus) { old, new in
      guard let old, old != new else { return }
      if old == .password && new == nil {
        // 비밀번호 보기를 바꾸는 순간 초점이 잠깐 nil 을 거쳐 돌아온다 — 돌아오지 않았을 때만 떠난 것으로 본다
        Task {
          try? await Task.sleep(for: .seconds(TenseigoDuration.fast))
          if focus != .password { touched.insert(.password) }
        }
      } else {
        touched.insert(old)
      }
    }
  }

  private func show(_ field: Field) -> Bool { tried || touched.contains(field) }

  private func submit(_ termsOK: Bool) {
    tried = true
    tries += 1
    guard DemoValidation.email(email) == nil, DemoValidation.password(password) == nil, DemoValidation.nickname(nickname) == nil, termsOK else { return }
    focus = nil
    busy = true
    Task {
      try? await Task.sleep(for: .seconds(TenseigoDuration.deliberate))
      busy = false
      store.userName = nickname.trimmingCharacters(in: .whitespaces)
      store.signedIn = true
    }
  }
}
