import SwiftUI
import TenseigoUI

/// FAQ — 기본 제목 · 설명 · 여러 개 함께 열림 · 아래 한 줄
struct FAQPage: View {
  @Environment(\.tenseigo) private var ts

  private let items = [
    TFAQItem(id: "kana", question: "히라가나를 몰라도 시작할 수 있나요?", answer: "네. 아기 단계부터 소리와 글자를 함께 익혀요."),
    TFAQItem(id: "offline", question: "인터넷 없이도 배울 수 있나요?", answer: "Plus 요금제는 내려받은 장면을 오프라인에서 배울 수 있어요."),
    TFAQItem(id: "cancel", question: "언제든 해지할 수 있나요?", answer: "네. 해지해도 이번 이용 기간이 끝날 때까지 쓸 수 있어요."),
  ]

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "자주 묻는 질문", note: "제목을 비우면 화면 언어의 기본 제목입니다. 여러 질문을 함께 열 수 있습니다.") {
        TFAQ(items: items, description: "더 궁금한 점은 언제든 물어봐 주세요.", defaultValue: ["kana"], footer: {
          Text("더 궁금한 점은 \(TLink("문의하기", href: "#contact"))")
        })
      }
    }
  }
}
