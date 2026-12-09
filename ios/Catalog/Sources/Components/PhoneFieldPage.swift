import SwiftUI
import TenseigoUI

/// PhoneField — 한국 번호 모양, 휴대폰 검사
struct PhoneFieldPage: View {
  @State private var phone = ""
  @State private var office = "0212345678"

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "휴대폰 번호", note: "치는 대로 하이픈을 넣습니다. 값은 숫자만이고, 휴대폰 번호가 아니면 오류로 알립니다.") {
        let invalid = !phone.isEmpty && !TPhoneField.isValid(phone, mobileOnly: true)
        TPhoneField("휴대폰 번호", digits: $phone, placeholder: "010-0000-0000", help: invalid ? "휴대폰 번호를 확인해 주세요" : nil, status: invalid ? .error : .default, clearable: true)
        // 빈 값은 줄표 하나 대신 말로 — 가는 줄표 한 글자는 대비를 잴 픽셀이 모자라 흐린 글로 읽힌다
        TokenLabel(name: "digits", value: phone.isEmpty ? "없음" : phone)
      }
      CatalogSection(title: "지역 번호", note: "02 · 031 같은 지역 번호도 모양을 맞춥니다.") {
        TPhoneField("사무실 번호", digits: $office)
      }
    }
  }
}
