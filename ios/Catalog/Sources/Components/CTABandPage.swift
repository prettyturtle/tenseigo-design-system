import SwiftUI
import TenseigoUI

/// CTABand — accent · surface, 도장 자리, 좁을 때 쌓임
struct CTABandPage: View {
  @Environment(\.tenseigo) private var ts

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "계절 옅은 바탕", note: "자기 폭 672 이상이면 한 줄, 좁으면 쌓입니다. 왼쪽 장식 도장은 기본 하나마루입니다.") {
        TCTABand(title: "오늘, 일본에서 다시 태어나 볼까요?", description: "카드 등록 없이 첫 장면부터 바로 시작해요.") {
          TButton("무료로 시작", size: .lg) {}
        }
      }
      CatalogSection(title: "흰 바탕", note: "도장 없이 테두리만 두른 흰 바탕입니다.") {
        TCTABand(title: "새 장면 소식 받기", description: "한 달에 한 번, 새로 열린 장면과 계절 이벤트를 메일로 보내 드려요.", tone: .surface, stamp: nil) {
          TButton("구독", variant: .secondary) {}
        }
      }
    }
  }
}
