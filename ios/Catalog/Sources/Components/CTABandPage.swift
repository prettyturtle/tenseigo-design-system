import SwiftUI
import TenseigoUI

/// CTABand — accent · surface, 도장 자리, 좁을 때 쌓임, 소식 받기(이메일 · 구독)
struct CTABandPage: View {
  @Environment(\.tenseigo) private var ts
  @State private var email = ""
  @State private var emailError = false
  @State private var subscribed: String?

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "계절 옅은 바탕", note: "자기 폭 672 이상이면 한 줄, 좁으면 쌓입니다. 왼쪽 장식 도장은 기본 하나마루입니다.") {
        TCTABand(title: "오늘, 일본에서 다시 태어나 볼까요?", description: "카드 등록 없이 첫 장면부터 바로 시작해요.") {
          TButton("무료로 시작", size: .lg) {}
        }
      }
      CatalogSection(title: "흰 바탕", note: "도장 없이 테두리만 두른 흰 바탕입니다. 이메일을 넣고 구독을 누르면 주소를 확인한 뒤 구독 완료 문구로 바뀝니다.") {
        TCTABand(title: "새 장면 소식 받기", description: "한 달에 한 번, 새로 열린 장면과 계절 이벤트를 메일로 보내 드려요.", tone: .surface, stamp: nil) {
          if let subscribed {
            Text("구독했어요. 확인 메일을 보냈어요: \(subscribed)").tenseigoText(ts.type.body).foregroundStyle(ts.colors.text)
          } else {
            TTextField(
              "이메일", value: $email, placeholder: "이메일 주소",
              help: emailError ? "이메일 주소를 확인해 주세요. 예: name@example.com" : nil, reserveHelp: false,
              status: emailError ? .error : .default, hideLabel: true,
              keyboard: .emailAddress, contentType: .emailAddress,
              onSubmit: { _ in subscribe() }
            )
            // 줄바꿈 배치는 내용 폭으로 놓으므로 칸 폭을 정해 준다 — 웹 basis-60(240) 가까이
            .frame(width: TenseigoSpace.s16 * 4)
            TButton("구독", variant: .secondary) { subscribe() }
          }
        }
        .onChange(of: email) { emailError = false }
      }
    }
  }

  /// 웹 예제와 같은 확인 — 공백 없는 「이름@도메인.끝」
  private func subscribe() {
    let address = email.trimmingCharacters(in: .whitespacesAndNewlines)
    guard address.wholeMatch(of: #/[^\s@]+@[^\s@]+\.[^\s@]+/#) != nil else {
      emailError = true
      return
    }
    subscribed = address
    AccessibilityNotification.Announcement("구독했어요. 확인 메일을 보냈어요: \(address)").post()
  }
}
