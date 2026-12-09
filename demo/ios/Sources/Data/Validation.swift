import Foundation

/// 가입 · 로그인 입력 검사 — 화면과 같은 규칙. 문구는 「무엇이 왜 틀렸고 어떻게 고치는지」
enum DemoValidation {
  static func email(_ s: String) -> String? {
    let t = s.trimmingCharacters(in: .whitespaces)
    if t.isEmpty { return "이메일을 입력해 주세요." }
    if t.wholeMatch(of: #/[^@\s]+@[^@\s]+\.[^@\s]+/#) == nil { return "이메일 형식이 맞지 않아요. 예: haru@example.com" }
    return nil
  }

  static func password(_ s: String) -> String? {
    if s.count < 8 { return "비밀번호는 8자 이상이어야 해요." }
    // 영문 한 자 · 숫자 한 자 이상 — 기호만 더한 「abcdefg!」 「1234!!!!」 는 통과하지 않는다
    guard s.contains(where: { $0.isASCII && $0.isLetter }), s.contains(where: { $0.isASCII && $0.isNumber }) else { return "영문과 숫자를 섞어 주세요." }
    return nil
  }

  /// 데모 로그인 — 서버가 없으므로 형식이 맞는 이메일과 가입 규칙을 지킨 비밀번호면 들어가고, 아니면 로그인 실패를 보인다
  /// 실제 인증이 아니다 — 쓰는 앱은 이 판정을 옮기지 말고 서버 응답으로 정한다
  static func canSignIn(email: String, password: String) -> Bool {
    Self.email(email) == nil && Self.password(password) == nil
  }

  /// 필수 항목(약관)을 모두 골랐는가
  static func allRequired(_ required: [String], agreed: [String]) -> Bool {
    Set(required).isSubset(of: Set(agreed))
  }

  static func nickname(_ s: String) -> String? {
    let t = s.trimmingCharacters(in: .whitespaces)
    if t.isEmpty { return "닉네임을 입력해 주세요." }
    if t.count > 12 { return "닉네임은 12자까지예요." }
    return nil
  }
}
