import SwiftUI
import TenseigoUI

/// FeatureCard — 아이콘 · 제목 · 설명 · 바닥 그림, 차례로 떠오름
struct FeatureCardPage: View {
  @Environment(\.tenseigo) private var ts
  @State private var round = 0

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "기능 카드", note: "화면에 들어오면 차례로 떠오릅니다. 누를 수 없는 카드라 누름 반응이 없습니다. 그림 자리는 늘 바닥에 붙습니다.") {
        // 다시 보기는 세 카드를 새로 그려 등장을 처음부터 — 칸 간격은 CatalogSection 과 같게
        VStack(alignment: .leading, spacing: TenseigoSpace.s3) {
          TFeatureCard(icon: .stamp, title: "일본 학교식으로 채점해요", description: "맞으면 빨간 ○, 틀리면 조용한 ✓ — 혼나는 느낌 없이 고칩니다.", art: {
            HStack(spacing: TenseigoSpace.s2) {
              ForEach(["○", "✓", "◎"], id: \.self) { mark in
                Text(mark).tenseigoText(ts.type.headline).foregroundStyle(ts.colors.danger)
              }
            }
          }, index: 0)
          TFeatureCard(icon: .audioLines, title: "원어민 목소리로 들어요", description: "장면마다 성우가 읽은 대사를 듣고 따라 말합니다.", index: 1)
          TFeatureCard(icon: .leaf, title: "계절 따라 바뀌어요", description: "봄에는 벚꽃, 여름에는 축제 — 그때 쓰는 말을 배웁니다.", index: 2)
        }
        .id(round)
        TButton("다시 보기", variant: .secondary, size: .sm) { round += 1 }
      }
    }
  }
}
