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
    if s.allSatisfy(\.isLetter) || s.allSatisfy(\.isNumber) { return "영문과 숫자를 섞어 주세요." }
    return nil
  }

  static func nickname(_ s: String) -> String? {
    let t = s.trimmingCharacters(in: .whitespaces)
    if t.isEmpty { return "닉네임을 입력해 주세요." }
    if t.count > 12 { return "닉네임은 12자까지예요." }
    return nil
  }
}
