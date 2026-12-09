import SwiftUI
import TenseigoUI

/// TableOfContents — inline · sidebar, 지금 절 표시, 누르면 그 제목으로
struct TableOfContentsPage: View {
  @Environment(\.tenseigo) private var ts
  @Environment(\.dynamicTypeSize) private var dynamicTypeSize
  @State private var current: String? = "greet"
  /// 지금 절반 넘게 보이는 절 — 그중 맨 위가 지금 절이다
  @State private var visible: Set<String> = []
  /// 목차를 눌러 옮겨 가는 중인 절 — 도착하기 전에는 지나가는 절로 지금 절을 바꾸지 않는다(표시가 중간 절들을 거쳐 깜빡이지 않게)
  @State private var heading: String?
  private let items = [
    TTableOfContents.Item(id: "greet", label: "인사하기"),
    TTableOfContents.Item(id: "polite", label: "존댓말", level: 3),
    TTableOfContents.Item(id: "casual", label: "반말", level: 3),
    TTableOfContents.Item(id: "thanks", label: "고마움 전하기"),
  ]

  var body: some View {
    // sidebar 모양은 글 위에 붙여 둔다 — 내려가는 동안에도 지금 절 표시가 보이게(웹은 글 옆에 붙어 따라온다).
    // 아주 큰 글자에서는 목차가 화면을 다 차지해 글이 안 보이므로 글 안에 둔다
    let pinned = !dynamicTypeSize.isAccessibilitySize
    ScrollViewReader { proxy in
      VStack(spacing: 0) {
        if pinned {
          TTableOfContents(items: items, current: current) { go($0, proxy) }
            .padding(TenseigoSpace.s4)
            .catalogColumn()
          Rectangle().fill(ts.colors.border).frame(height: 1)
        }
        ScrollView {
          VStack(alignment: .leading, spacing: TenseigoSpace.s4) {
            Text("읽고 있는 절은 옅은 강조 바탕 + 강조 글자로 표시하고, 누르면 그 제목으로 옮겨 갑니다. sidebar 모양은 글 위에 붙어 내려가는 동안 지금 절을 따라가고(아주 큰 글자에서는 글 안에), inline 상자는 글 맨 앞에 둡니다.")
              .tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted)
            if !pinned { TTableOfContents(items: items, current: current) { go($0, proxy) } }
            TTableOfContents(items: items, current: current, variant: .inline) { go($0, proxy) }
            ForEach(items) { item in
              VStack(alignment: .leading, spacing: TenseigoSpace.s2) {
                Text(item.label).tenseigoText(item.level > 2 ? ts.type.label : ts.type.headline).foregroundStyle(ts.colors.text)
                  .accessibilityAddTraits(.isHeader)
                ForEach(1...6, id: \.self) { _ in
                  Text("문법 메모 본문입니다. 긴 글에만 목차를 둡니다.").tenseigoText(ts.type.body).foregroundStyle(ts.colors.textMuted)
                }
              }
              .id(item.id)
              .onScrollVisibilityChange(threshold: 0.5) { shown in
                if shown { visible.insert(item.id) } else { visible.remove(item.id) }
                guard let top = items.first(where: { visible.contains($0.id) }) else { return }
                if let target = heading {
                  guard top.id == target else { return }
                  heading = nil
                }
                current = top.id
              }
            }
            // 글 끝 여백 — 마지막 절도 맨 위까지 올라올 수 있게
            Color.clear.containerRelativeFrame(.vertical)
          }
          .padding(TenseigoSpace.s4)
          .catalogColumn()
        }
        // 옮겨 가는 도중에 손으로 굴리면 다시 보이는 절을 따른다
        .onScrollPhaseChange { _, phase in
          if phase == .interacting { heading = nil }
        }
      }
    }
  }

  private func go(_ id: String, _ proxy: ScrollViewProxy) {
    current = id
    heading = id
    withAnimation(ts.reduceMotion ? nil : ts.springs.gentle) { proxy.scrollTo(id, anchor: .top) }
  }
}
