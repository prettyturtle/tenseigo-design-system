import SwiftUI
import TenseigoUI

/// 첫 화면 — 기초 페이지와 분류. 찾기는 부품 이름 · 한 줄 설명에서
struct HomeView: View {
  @Environment(\.tenseigo) private var ts
  @State private var query = ""
  private let index = CatalogIndex.shared

  var body: some View {
    List {
      if query.isEmpty {
        Section {
          ForEach(FoundationTopic.allCases) { f in
            NavigationLink(value: Route.foundation(f)) { CatalogRow(title: f.title, icon: f.icon) }
              .listRowBackground(ts.colors.surface)
          }
        } header: { SectionTitle("기초") }
        Section {
          if let error = index.loadError {
            Text(error).tenseigoText(ts.type.body).foregroundStyle(ts.colors.danger)
              .listRowBackground(ts.colors.surface)
          }
          ForEach(index.categories) { c in
            NavigationLink(value: Route.category(c.id)) { CategoryRow(category: c) }
              .listRowBackground(ts.colors.surface)
              .accessibilityValue(CategoryRow.spoken(c))
          }
        } header: { SectionTitle("부품") }
      } else {
        let found = index.search(query)
        if found.isEmpty { NotFound(query: query) }
        ForEach(found) { c in ComponentLink(component: c) }
      }
    }
    // 찾기 칸을 제목 아래에 — 아래에 떠 있으면 목록을 가려 그 밑 글의 대비가 깨진다
    .searchable(text: $query, placement: .navigationBarDrawer(displayMode: .always), prompt: "부품 이름 · 설명")
    .navigationTitle("Tenseigo UI")
  }
}

/// 한 분류의 부품 — 문서 사이트 옆 메뉴와 같은 묶음 · 순서(catalog.json 이 그 순서로 만들어진다)
struct CategoryView: View {
  let id: String

  var body: some View {
    let category = CatalogIndex.shared.category(id)
    List {
      ForEach(category?.groups ?? [], id: \.label) { g in
        Section {
          ForEach(g.components) { c in ComponentLink(component: c) }
        } header: {
          if !g.label.isEmpty { SectionTitle(g.label) }
        }
      }
    }
    .navigationTitle(category?.title ?? id)
  }
}

struct ComponentLink: View {
  @Environment(\.tenseigo) private var ts
  let component: CatalogIndex.Component

  var body: some View {
    NavigationLink(value: Route.component(component.name)) { ComponentRow(component: component) }
      .listRowBackground(ts.colors.surface)
  }
}

/// 부품 한 줄 — 이름 · 상태 · 한 줄 설명
struct ComponentRow: View {
  @Environment(\.tenseigo) private var ts
  let component: CatalogIndex.Component

  var body: some View {
    VStack(alignment: .leading, spacing: TenseigoSpace.s1) {
      // 큰 글자에서 이름과 상태가 한 줄에 안 들어가면 위아래로 — 잘리지 않게
      ViewThatFits(in: .horizontal) {
        HStack(spacing: TenseigoSpace.s2) {
          Text(component.name).tenseigoText(ts.type.body).foregroundStyle(ts.colors.text).fixedSize()
          Spacer(minLength: TenseigoSpace.s2)
          StatusLabel(component: component).fixedSize()
        }
        VStack(alignment: .leading, spacing: 0) {
          Text(component.name).tenseigoText(ts.type.body).foregroundStyle(ts.colors.text)
          StatusLabel(component: component)
        }
      }
      // 줄 수를 자르지 않는다 — 잘린 설명은 읽어 주는 글도 잘린다
      Text(component.summary).tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted)
    }
  }
}

/// 분류 한 줄 — 만든 수 / 전체 수. 읽어 주는 값(spoken)은 줄 바깥(링크 · 선택 줄)에 단다
struct CategoryRow: View {
  let category: CatalogIndex.Category

  var body: some View {
    CatalogRow(title: category.title, detail: "\(Self.built(category)) / \(category.components.count)")
  }

  static func built(_ c: CatalogIndex.Category) -> Int { c.components.filter(\.isBuilt).count }
  static func spoken(_ c: CatalogIndex.Category) -> String { "\(c.components.count)개 중 \(built(c))개 있음" }
}

/// 찾기 결과가 없을 때
struct NotFound: View {
  @Environment(\.tenseigo) private var ts
  let query: String

  var body: some View {
    Text("‘\(query)’ 에 맞는 부품이 없습니다. 영문 이름이나 다른 말로 찾아 보세요.").tenseigoText(ts.type.body).foregroundStyle(ts.colors.textMuted)
  }
}

/// 만들었는지 — 아직이면 단계(D1 …)도
struct StatusLabel: View {
  @Environment(\.tenseigo) private var ts
  let component: CatalogIndex.Component

  var body: some View {
    let text = component.status == "아직" ? "아직 · \(component.step)" : component.status
    Text(text)
      .tenseigoText(ts.type.caption)
      .foregroundStyle(component.isBuilt ? ts.colors.success : ts.colors.textMuted)
  }
}

struct CatalogRow: View {
  @Environment(\.tenseigo) private var ts
  let title: String
  var icon: TIcon.Name?
  var detail: String?

  var body: some View {
    HStack(spacing: TenseigoSpace.s3) {
      if let icon { TIcon(icon).foregroundStyle(ts.colors.textMuted) }
      Text(title).tenseigoText(ts.type.body).foregroundStyle(ts.colors.text)
      Spacer(minLength: TenseigoSpace.s2)
      if let detail { Text(detail).tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted) }
    }
  }
}

struct SectionTitle: View {
  @Environment(\.tenseigo) private var ts
  let text: String
  init(_ text: String) { self.text = text }

  var body: some View {
    Text(text).tenseigoText(ts.type.label).foregroundStyle(ts.colors.textMuted)
  }
}
