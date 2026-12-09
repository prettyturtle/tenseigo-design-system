import SwiftUI
import TenseigoUI

/// ShareCard — 상장 · 졸업장 · 연속 등교, 누를 때만 이미지로 만들어 공유
struct ShareCardPage: View {
  @Environment(\.tenseigo) private var ts

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "상장", note: "3:4 고정 틀이라 폭을 따라 함께 커집니다. 공유를 누를 때만 이미지(PNG)로 만들어 공유 시트를 엽니다(저장 포함).") {
        TShareCard(variant: .certificate, recipient: "하루", titleJa: "表彰状", body: "한 학기 동안 하루도 빠지지 않고 등교했으므로 이 상장을 줍니다.", date: "2027년 7월 20일", issuer: "하루노 중학교")
          .frame(maxWidth: TenseigoComponent.Dialog.width)
      }
      CatalogSection(title: "졸업장 · 연속 등교", note: "졸업장은 안쪽 테두리가 계절 색, 연속 등교는 큰 숫자입니다.") {
        TShareCard(variant: .diploma, recipient: "하루", titleJa: "卒業証書", body: "중학교 과정을 모두 마쳤으므로 이 증서를 줍니다.", date: "2028년 3월 15일", issuer: "하루노 중학교")
          .frame(maxWidth: TenseigoComponent.Dialog.width)
        TShareCard(variant: .streak, recipient: "하루", days: 30)
          .frame(maxWidth: TenseigoComponent.Dialog.width)
      }
    }
  }
}
