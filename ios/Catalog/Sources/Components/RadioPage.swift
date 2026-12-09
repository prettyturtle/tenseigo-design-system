import SwiftUI
import TenseigoUI

/// Radio — 기본 · 가로 · 오류 · 비활성, 카드(세로 · 가로)
struct RadioPage: View {
  @State private var level = "polite"
  @State private var time = ""
  @State private var shipping = "normal"
  @State private var mode = "system"
  @State private var tried = false
  @State private var tone = "polite"
  @State private var payment = ""

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "하나만 고르기", note: "고르면 가운데 점이 커집니다. 라벨 글자를 눌러도 골라집니다.") {
        TRadioGroup(
          "말투",
          options: [
            TRadioOption(value: "casual", label: "반말", description: "친구 · 후배에게"),
            TRadioOption(value: "polite", label: "존댓말", description: "처음 만난 사람에게"),
            TRadioOption(value: "formal", label: "격식체", disabled: true),
          ],
          value: $level
        )
      }
      CatalogSection(title: "가로 · 오류", note: "꼭 골라야 하는데 안 골랐으면 원과 안내가 오류 색이 됩니다.") {
        TRadioGroup(
          "언제 공부하나요?",
          orientation: .horizontal,
          options: [.init(value: "am", label: "아침"), .init(value: "pm", label: "점심"), .init(value: "night", label: "밤")],
          value: $time,
          invalid: tried && time.isEmpty,
          help: tried && time.isEmpty ? "하나를 선택해 주세요" : nil
        )
        TButton("투표", variant: .secondary, size: .sm) { tried = true }
      }
      CatalogSection(title: "카드", note: "보기마다 카드 전체가 누르는 곳입니다.") {
        TRadioGroup(
          "배송 방법",
          variant: .card,
          options: [
            TRadioOption(value: "normal", label: "일반 배송", description: "2~3일 걸려요", media: TIcon(.truck, size: .lg), trailing: Text("3,000원")),
            TRadioOption(value: "fast", label: "빠른 배송", description: "내일 도착해요", media: TIcon(.zap, size: .lg), trailing: Text("5,000원")),
          ],
          value: $shipping
        )
      }
      CatalogSection(title: "카드 · 가로", note: "가로 카드는 폭에 맞춰 칸으로 나누고 그림을 위에 둡니다.") {
        TRadioGroup(
          "화면 모드",
          variant: .card,
          orientation: .horizontal,
          options: [
            TRadioOption(value: "light", label: "라이트 모드", media: TIcon(.sun, size: .lg)),
            TRadioOption(value: "dark", label: "다크 모드", media: TIcon(.moon, size: .lg)),
            TRadioOption(value: "system", label: "기기 설정", description: "기기가 정한 대로", media: TIcon(.smartphone, size: .lg)),
          ],
          value: $mode
        )
      }
      CatalogSection(title: "카드 · 오류 · 비활성", note: "꼭 골라야 하는 카드 묶음은 테두리와 안내가 오류 색이 됩니다. 꺼진 카드는 흐리게 두고 누를 수 없습니다.") {
        TRadioGroup(
          "결제 수단",
          variant: .card,
          options: [
            TRadioOption(value: "card", label: "신용카드", trailing: Text("즉시")),
            TRadioOption(value: "bank", label: "계좌 이체", description: "지금은 쓸 수 없어요", disabled: true, trailing: Text("1일")),
          ],
          value: $payment,
          invalid: payment.isEmpty,
          help: payment.isEmpty ? "결제 수단을 선택해 주세요" : nil
        )
      }
      CatalogSection(title: "이름 숨기기", note: "화면에 이미 제목이 있으면 묶음 이름을 숨깁니다. 읽기 프로그램은 숨긴 이름도 읽습니다.") {
        TRadioGroup("말투", options: [.init(value: "casual", label: "반말"), .init(value: "polite", label: "존댓말")], value: $tone, hideLabel: true)
      }
      CatalogSection(title: "비활성", note: "묶음 전체를 끌 수 있습니다.") {
        TRadioGroup("말투", options: [.init(value: "casual", label: "반말"), .init(value: "polite", label: "존댓말")], value: .constant("polite"), disabled: true)
      }
    }
  }
}
