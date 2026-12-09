import SwiftUI
import TenseigoUI

/// TextField — 변형(기본 · 검색 · 비밀번호 · 여러 줄 · 일본어 답 · 코드), 상태, 형식 고정, 액세서리
struct TextFieldPage: View {
  @State private var name = ""
  @State private var query = "편의점"
  @State private var pw = ""
  @State private var memo = ""
  @State private var answer = ""
  @State private var result: TTextField.Result?
  @State private var listening = false
  @State private var kana = ""
  @State private var code = ""
  @State private var biz = ""
  @State private var amount = ""
  @State private var intro = ""
  @State private var loginEmail = ""
  @State private var loginPw = ""
  @FocusState private var loginFocus: LoginField?
  private enum LoginField { case account, password }

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "기본", note: "조합이 끝난 값으로만 검사합니다. 두 글자보다 짧으면 오류로 바뀌고 한 번 흔들립니다.") {
        TTextField(
          "이름", value: $name, placeholder: "한글 이름",
          help: name.isEmpty || name.count >= 2 ? "가입 뒤에도 바꿀 수 있어요" : "두 글자 이상 입력해 주세요",
          status: !name.isEmpty && name.count < 2 ? .error : .default, clearable: true
        )
      }
      CatalogSection(title: "상태", note: "성공 · 비활성 · 읽기 전용입니다. 테두리 굵기는 그대로라 글자가 들썩이지 않습니다.") {
        TTextField("아이디", defaultValue: "sakura", help: "사용할 수 있는 아이디예요", status: .success)
        TTextField("이메일", defaultValue: "sakura@example.test", help: "가입한 뒤에는 바꿀 수 없어요").disabled(true)
        TTextField("초대 코드", defaultValue: "TENSEI-2026", readOnly: true)
      }
      CatalogSection(title: "검색", note: "라벨은 눈에서만 숨기고, 지우기는 늘 있습니다.") {
        TTextField("단어 검색", variant: .search, value: $query, placeholder: "단어나 뜻으로 검색")
      }
      CatalogSection(title: "비밀번호", note: "보기 버튼으로 글자를 보이고 숨깁니다. 하드웨어 키보드의 Caps Lock 이 켜져 있으면 알립니다.") {
        TTextField("비밀번호", variant: .password, value: $pw, help: "8자 이상", capsLockHint: true)
      }
      CatalogSection(title: "여러 줄 · 글자 수", note: "다섯 줄까지 자랄 자리를 처음부터 잡아 둡니다.") {
        TTextField("자기소개", variant: .multiline, value: $memo, placeholder: "좋아하는 장면을 적어 주세요", showCount: true, countLimit: 200)
      }
      CatalogSection(title: "일본어 답", note: "Enter 로 내면 채점합니다. 정답은 ○, 오답은 ✓ 표시와 함께 두 번 흔들립니다.") {
        TTextField(
          "선배에게 「수고하셨습니다」", variant: .ja, value: $answer, result: result, micActive: listening,
          onSettle: { _ in result = nil },
          onSubmit: { result = $0 == "おつかれさまでした" ? .correct : .wrong },
          onMicPress: { listening.toggle() }
        )
        TTextField("로마자로 답하기", variant: .ja, value: $kana, help: "umareta 처럼 치면 うまれた 로 바뀌어요", romaji: .hiragana)
      }
      CatalogSection(title: "코드", note: "한 칸에 한 글자씩 들어가고, 붙여넣기 · 자동 채우기는 칸마다 나눠 넣습니다.") {
        TTextField("인증 번호", variant: .code, value: $code, help: "문자로 받은 6자리를 입력해 주세요")
      }
      CatalogSection(title: "형식 고정", note: "숫자만 받고 치는 대로 구분자를 넣습니다. 값은 숫자만입니다.") {
        TTextField("사업자 번호", value: $biz, mask: .groups([3, 2, 5]))
        TTextField("보낼 금액", value: $amount, mask: .thousands, unit: "원")
      }
      CatalogSection(title: "앞 아이콘 · 자리 비우기", note: "도움말 줄 자리를 비우면 촘촘한 곳에 둘 수 있습니다.") {
        TTextField("한 줄 소개", value: $intro, reserveHelp: false, leadingIcon: TIcon(.pencil), clearable: true)
      }
      CatalogSection(title: "다음 칸으로", note: "onNext 를 주면 반환 키가 「다음」이 되고, 바깥의 .focused 로 다음 칸에 초점을 넘깁니다.") {
        TTextField("로그인 이메일", value: $loginEmail, keyboard: .emailAddress, contentType: .username, onNext: { loginFocus = .password })
          .focused($loginFocus, equals: .account)
        TTextField("로그인 비밀번호", variant: .password, value: $loginPw, contentType: .password, submitLabel: .go)
          .focused($loginFocus, equals: .password)
      }
    }
  }
}
