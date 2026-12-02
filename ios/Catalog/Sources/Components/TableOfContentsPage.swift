import SwiftUI
import TenseigoUI

/// TableOfContents — inline · sidebar, 지금 절 표시, 누르면 그 제목으로
struct TableOfContentsPage: View {
  @Environment(\.tenseigo) private var ts
  @State private var current: String? = "greet"
  private let items = [
    TTableOfContents.Item(id: "greet", label: "인사하기"),
    TTableOfContents.Item(id: "polite", label: "존댓말", level: 3),
    TTableOfContents.Item(id: "casual", label: "반말", level: 3),
    TTableOfContents.Item(id: "thanks", label: "고마움 전하기"),
  ]

  var body: some View {
    ScrollViewReader { proxy in
      ScrollView {
        VStack(alignment: .leading, spacing: TenseigoSpace.s4) {
          Text("읽고 있는 절은 옅은 강조 바탕 + 강조 글자로 표시하고, 누르면 그 제목으로 옮겨 갑니다. 이 페이지는 inline 상자 하나와 sidebar 모양을 함께 보입니다.")
            .tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted)
          TTableOfContents(items: items, current: current, variant: .inline) { go($0, proxy) }
          TTableOfContents(items: items, current: current) { go($0, proxy) }
          ForEach(items) { item in
            VStack(alignment: .leading, spacing: TenseigoSpace.s2) {
              Text(item.label).tenseigoText(item.level > 2 ? ts.type.label : ts.type.headline).foregroundStyle(ts.colors.text)
                .accessibilityAddTraits(.isHeader)
              ForEach(1...6, id: \.self) { _ in
                Text("문법 메모 본문입니다. 긴 글에만 목차를 둡니다.").tenseigoText(ts.type.body).foregroundStyle(ts.colors.textMuted)
              }
            }
            .id(item.id)
            .onScrollVisibilityChange(threshold: 0.5) { visible in if visible { current = item.id } }
          }
        }
        .padding(TenseigoSpace.s4)
      }
    }
  }

  private func go(_ id: String, _ proxy: ScrollViewProxy) {
    current = id
    withAnimation(ts.reduceMotion ? nil : ts.springs.gentle) { proxy.scrollTo(id, anchor: .top) }
  }
}
