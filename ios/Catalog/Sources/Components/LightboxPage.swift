import SwiftUI
import TenseigoUI

/// 그림 크게 보기 — 여러 장 넘기기 · 한 장 · 설명, 아래로 밀어 닫기
struct LightboxPage: View {
  @Environment(\.tenseigo) private var ts
  @State private var open = false
  @State private var index = 0
  @State private var single = false
  @State private var last = ""

  private var photos: [TLightboxImage] {
    [
      TLightboxImage(src: SamplePicture.spring, alt: "봄 교정", caption: "4월 · 입학식 날 교정"),
      TLightboxImage(src: SamplePicture.summer, alt: "여름 바다", caption: "7월 · 수학여행"),
      TLightboxImage(src: SamplePicture.autumn, alt: "가을 단풍", caption: "10월 · 문화제 준비"),
      TLightboxImage(src: SamplePicture.winter, alt: "겨울 눈길"),
    ]
  }

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "여러 장", note: "그림을 누르면 화면 가득 크게 봅니다. 이전 · 다음 버튼이나 옆으로 밀어 넘기고, 끝에서는 처음으로 돕니다. 아래로 밀거나 닫기 버튼으로 닫습니다. 넘길 때마다 「4개 중 2번째 이미지」와 대체 글을 읽어 줍니다.") {
        LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: TenseigoSpace.s2), count: 4), spacing: TenseigoSpace.s2) {
          ForEach(photos.indices, id: \.self) { i in
            TImage(src: photos[i].src, alt: photos[i].alt, ratio: 3.0 / 4.0) {
              index = i
              open = true
            }
          }
        }
        .tLightbox(isPresented: $open, images: photos, index: $index) { last = String(describing: $0) }
        Text(last.isEmpty ? "아직 닫지 않았습니다." : "닫은 까닭: \(last)").tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted)
      }
      CatalogSection(title: "한 장", note: "한 장이면 순서와 넘기기 버튼이 없습니다. 설명이 없으면 아래 막대도 없습니다.") {
        TImage(src: SamplePicture.tall, alt: "세로 그림", ratio: 3.0 / 4.0, radius: .lg) { single = true }
          .frame(width: TenseigoSpace.s16 * 2)
          .tLightbox(isPresented: $single, images: [TLightboxImage(src: SamplePicture.tall, alt: "세로 그림")])
      }
    }
  }
}
