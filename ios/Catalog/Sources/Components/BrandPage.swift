import SwiftUI
import TenseigoUI

/// Brand — 크기 md · sm, 이름 뒤 작은 글, 로고 칸만, 다른 앱의 한 글자
struct BrandPage: View {
  @Environment(\.tenseigo) private var ts

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "크기", note: "md 는 사이트 · 문서 사이트 머리 · 바닥(로고 칸 28), sm 은 앱 · 백오피스 머리(로고 칸 24)입니다. 오른쪽 아래 점은 계절 색입니다.") {
        TBrand()
        TBrand(size: .sm, suffix: "백오피스")
      }
      CatalogSection(title: "로고 칸만", note: "이름은 읽어 주기만 합니다. responsive 는 좁은 칸에서만 이름을 숨깁니다.") {
        HStack(spacing: TenseigoSpace.s4) {
          TBrand(wordmark: .hidden)
          TBrandMark(size: .sm)
        }
        TBrand(wordmark: .responsive).frame(maxWidth: TenseigoSpace.s16)
      }
      CatalogSection(title: "다른 앱", note: "틀은 모든 앱이 같고 한 글자만 앱마다 정합니다. 로고 칸 글자는 일본어 글꼴로 그립니다.") {
        TBrand(mark: "A", size: .sm, suffix: "사이트 A")
        TBrand(mark: "B", size: .sm, suffix: "사이트 B")
      }
    }
  }
}
