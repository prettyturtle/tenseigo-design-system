import SwiftUI
import TenseigoUI

/// 캐러셀 — 다음 장 보이기 · 꽉 채움 · 자동 재생 · 장 하나
struct CarouselPage: View {
  @Environment(\.tenseigo) private var ts
  @State private var index = 0

  private let scenes = [
    ("편의점에서", "계산대에서 봉투가 필요한지 묻는 말을 알아듣습니다."),
    ("동아리 첫날", "처음 만난 선배에게 인사하고 자기소개를 합니다."),
    ("하나미 약속", "친구와 꽃구경 갈 날짜와 장소를 정합니다."),
    ("병원 접수", "증상을 말하고 보험증을 건넵니다."),
  ]

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "다음 장 보이기", note: "다음 장 가장자리가 보여 밀어 넘길 수 있음을 알립니다. 장마다 멈추고, 아래 점이 지금 장을 보여 줍니다. 트랙패드 · 마우스가 있으면 이전 · 다음 단추가 생깁니다.") {
        TCarousel("이번 주 장면", index: $index) {
          ForEach(scenes, id: \.0) { s in
            TCard(variant: .filled, title: s.0, description: s.1)
          }
        }
        Text("지금 장: \(index + 1)").tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted)
      }
      CatalogSection(title: "꽉 채움", note: "peek 을 끄면 장이 너비를 꽉 채웁니다.") {
        TCarousel("소식", peek: false) {
          ForEach(scenes.prefix(3), id: \.0) { s in
            TCard(variant: .outline, title: s.0, description: s.1)
          }
        }
      }
      CatalogSection(title: "자동 재생", note: "간격마다 넘기고, 마지막 다음은 첫 장입니다. 멈춤 단추를 함께 둡니다. 동작 줄이기 · VoiceOver 중이거나 포인터를 올리면 멈춥니다.") {
        TCarousel("오늘의 표현", autoplay: .seconds(5), peek: false) {
          ForEach(scenes.prefix(3), id: \.0) { s in
            TCard(variant: .accent, title: s.0, description: s.1)
          }
        }
      }
      CatalogSection(title: "장 하나", note: "장이 하나면 점과 단추를 그리지 않습니다.") {
        TCarousel("공지") {
          TCard(variant: .outline, title: "점검 안내", description: "오늘 밤 2시부터 30분 동안 쉽니다.")
        }
      }
    }
  }
}
