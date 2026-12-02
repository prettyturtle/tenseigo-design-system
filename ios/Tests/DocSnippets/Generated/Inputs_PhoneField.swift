// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/inputs/PhoneField.page.tsx:46
struct DocSnippet_Inputs_PhoneField_1: View {
  @Environment(\.tenseigo) private var ts
  @State private var phone = ""
  var body: some View {

    TPhoneField("휴대폰 번호", digits: $phone, status: phone.isEmpty || TPhoneField.isValid(phone, mobileOnly: true) ? .default : .error)
  }
}
