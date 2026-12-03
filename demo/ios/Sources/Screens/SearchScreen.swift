import SwiftUI
import TenseigoUI

/// 검색 — 최근 검색어 · 수준 · 주제 필터 칩 · 결과(없으면 빈 상태)
struct SearchScreen: View {
  @Environment(DemoStore.self) private var store
  @Environment(\.tenseigo) private var ts
  @State private var query = ""
  @State private var levels: Set<String> = []
  @State private var topics: Set<String> = []

  private let levelNames = ["입문", "초급", "중급"]
  private let topicNames = ["회화", "생활", "듣기", "존댓말", "반말"]

  var body: some View {
    let hits = DemoStore.search(store.catalog, query: query, levels: levels, tags: topics)
    let filtering = !query.isEmpty || !levels.isEmpty || !topics.isEmpty
    TAppScreen {
      TTopBar(title: "검색", align: .start, actions: { CartButton() })
    } content: {
      VStack(alignment: .leading, spacing: TenseigoSpace.s5) {
        TTextField("검색", variant: .search, value: $query, placeholder: "클래스 · 선생님 · 주제", reserveHelp: false, clearable: true, hideLabel: true, onSubmit: { store.remember(search: $0) })
        if query.isEmpty && !store.recentSearches.isEmpty {
          VStack(alignment: .leading, spacing: TenseigoSpace.s2) {
            HStack {
              Text("최근 검색").tenseigoText(ts.type.label).foregroundStyle(ts.colors.text).accessibilityAddTraits(.isHeader)
              Spacer()
              TButton("모두 지우기", variant: .ghost, size: .sm) { store.recentSearches = [] }
            }
            TFlowLayout(spacing: TenseigoSpace.s2) {
              ForEach(store.recentSearches, id: \.self) { term in
                TChip(term, toggle: false) { query = term }
              }
            }
          }
        }
        chips("수준", levelNames, $levels)
        chips("주제", topicNames, $topics)
        if !filtering {
          Text("추천 클래스").tenseigoText(ts.type.headline).foregroundStyle(ts.colors.text).accessibilityAddTraits(.isHeader)
        }
        if hits.isEmpty {
          TEmptyState(icon: .searchX, title: "찾는 클래스가 없어요", description: "다른 낱말로 찾아보거나 필터를 바꿔 보세요.") {
            TButton("필터 지우기", variant: .secondary) {
              levels = []
              topics = []
              query = ""
            }
          }
        } else {
          ForEach(hits) { ClassCard(item: $0) }
        }
      }
    }
  }

  private func chips(_ title: String, _ names: [String], _ selection: Binding<Set<String>>) -> some View {
    TScrollFog(hideScrollbar: true) {
      HStack(spacing: TenseigoSpace.s2) {
        ForEach(names, id: \.self) { n in
          TChip(n, variant: .filter, selected: Binding(get: { selection.wrappedValue.contains(n) }, set: { on in
            if on { selection.wrappedValue.insert(n) } else { selection.wrappedValue.remove(n) }
          }))
        }
      }
    }
    .accessibilityElement(children: .contain)
    .accessibilityLabel(title)
  }
}
