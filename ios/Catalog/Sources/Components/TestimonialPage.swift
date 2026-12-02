import SwiftUI
import TenseigoUI

/// Testimonial — 인용 · 얼굴 · 이름 · 한 줄 · 귀퉁이 장식
struct TestimonialPage: View {
  @Environment(\.tenseigo) private var ts

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "후기 카드", note: "인용과 이름을 한 덩어리로 읽습니다. 얼굴 글자와 귀퉁이 도장은 장식이라 읽지 않습니다.") {
        TTestimonial(quote: "출퇴근길에 한 장면씩 들었더니 회사에서 일본어 메일을 읽을 수 있게 됐어요.", name: "지은", meta: "직장인 · 학습 94일째", avatar: "지", stamp: .hanamaru)
        TTestimonial(quote: "아이와 같이 가나를 익혔어요.", name: "민호", meta: "학부모", avatar: "민")
      }
    }
  }
}
