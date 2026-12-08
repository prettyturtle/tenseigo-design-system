import SwiftUI
import TenseigoUI

/// CharacterCard — 잠김 · 해금(톡 · 진동) · 새 인물 · 고름 · 실루엣 · 받는 중
struct CharacterCardPage: View {
  @Environment(\.tenseigo) private var ts
  @State private var unlocked = false
  @State private var selected = "a"
  @State private var opened = ""
  // 카탈로그용 그림(앱 안에서 그린 data: 주소 — 바깥 서버에 접속하지 않고 CI 에서도 바로 뜬다). 앱은 투명 배경 인물 그림 주소를 넘긴다
  private var art: URL? { URL(string: SamplePicture.face) }

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "잠김 · 해금", note: "잠긴 인물은 그림의 실루엣과 「？？？」 · 안내, 해금되면 그림 · 이름 · 인연 하트가 나타나고 성공 진동이 울립니다. 칸 크기는 그대로입니다. 풀린 칸을 누르면 그 인물 소개로 들어갑니다.") {
        HStack(alignment: .top, spacing: TenseigoSpace.s3) {
          TCharacterCard(name: "다이치", nameJa: "大地", role: "배구부 2학년", image: art, unlocked: unlocked, hint: "부활동 견학에서 만나요", bond: 1, isNew: unlocked) { opened = "다이치 소개" }
          TCharacterCard(name: "미사키", image: art, unlocked: true, bond: 3) { opened = "미사키 소개" }
        }
        HStack(spacing: TenseigoSpace.s3) {
          TButton(unlocked ? "다시 잠그기" : "해금", variant: .secondary, size: .sm) { unlocked.toggle() }
          if !opened.isEmpty { Text(opened).tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted) }
        }
      }
      CatalogSection(title: "고름 · 실루엣 · 받는 중", note: "하나를 고르는 도감 목록은 옅은 강조 바탕과 2pt 테두리로 고른 칸을 나타냅니다.") {
        HStack(alignment: .top, spacing: TenseigoSpace.s3) {
          TCharacterCard(name: "사쿠라", image: art, unlocked: true, selected: selected == "a") { selected = "a" }
          TCharacterCard(name: "켄타", image: art, unlocked: true, selected: selected == "b", silhouette: true) { selected = "b" }
          TCharacterCard(name: "하루", image: art, unlocked: true, loading: true)
        }
      }
    }
  }
}
