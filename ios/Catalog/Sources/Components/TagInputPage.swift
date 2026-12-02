import SwiftUI
import TenseigoUI

/// TagInput — 자유 입력 · 추천과 최대 개수 · 오류 · 비활성
struct TagInputPage: View {
  @State private var tags = ["배구부", "봄"]
  @State private var events = ["봄"]
  @State private var empty: [String] = []

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "태그 넣기", note: "글자를 치고 완료나 쉼표를 누르면 태그가 됩니다. 겹치는 태그는 넣지 않고, 쉼표로 이은 글은 나눠 넣습니다.") {
        TTagInput("장면 태그", tags: $tags)
      }
      CatalogSection(title: "추천 · 최대 개수", note: "글자를 치면 아래 추천이 좁혀집니다. 네 개에 닿으면 더 넣지 않고 안내합니다.") {
        TTagInput("계절 이벤트", tags: $events, suggestions: ["봄", "여름", "가을", "겨울"], max: 4)
      }
      CatalogSection(title: "상태", note: "오류 · 비활성입니다.") {
        TTagInput("관심 단어", tags: $empty, help: "하나 이상 넣어 주세요", status: .error, leadingIcon: TIcon(.tag))
        TTagInput("고정 태그", tags: .constant(["공지", "필수"])).disabled(true)
      }
    }
  }
}
