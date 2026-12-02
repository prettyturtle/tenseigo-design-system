import SwiftUI
import TenseigoUI

/// Pagination — 번호(칸 수 고정) · 압축 · 끝에서 이전 · 다음 꺼짐
struct PaginationPage: View {
  @Environment(\.tenseigo) private var ts
  @State private var few = 1
  @State private var many = 5
  @State private var compact = 3

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "번호", note: "처음 · 끝은 늘 보이고 가운데를 「…」로 줄이되 칸 수가 언제나 같아, 쪽을 옮겨도 버튼들이 제자리에 있습니다. 끝에서는 이전 · 다음이 꺼집니다.") {
        TPagination(page: $few, pageCount: 5, label: "단어 목록 쪽")
        ScrollView(.horizontal) { TPagination(page: $many, pageCount: 20) }.scrollIndicators(.hidden)
        Text("지금 \(many)쪽 — siblings 1 이면 칸 7개").tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted)
      }
      CatalogSection(title: "양옆 번호 2개", note: "siblings: 2 면 지금 쪽 양옆에 번호를 둘씩 둡니다 — 칸은 9개로 늘 같습니다.") {
        ScrollView(.horizontal) { TPagination(page: $many, pageCount: 20, siblings: 2) }.scrollIndicators(.hidden)
      }
      CatalogSection(title: "압축", note: "좁은 곳은 「3 / 12」로 줄입니다. 앱 목록은 보통 무한 스크롤이라 쪽 넘기기가 필요할 때 이 모양을 먼저 씁니다.") {
        TPagination(page: $compact, pageCount: 12, variant: .compact)
      }
    }
  }
}
