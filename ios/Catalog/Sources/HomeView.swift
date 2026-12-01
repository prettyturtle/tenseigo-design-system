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
            let built = c.components.filter(\.isBuilt).count
            NavigationLink(value: Route.category(c.id)) {
              CatalogRow(title: c.title, detail: "\(built) / \(c.components.count)")
            }
            .listRowBackground(ts.colors.surface)
            .accessibilityValue("\(c.components.count)개 중 \(built)개 있음")
          }
        } header: { SectionTitle("부품") }
      } else {
        let found = index.categories.flatMap(\.components).filter { $0.name.localizedCaseInsensitiveContains(query) || $0.summary.localizedCaseInsensitiveContains(query) }
        ForEach(found) { c in ComponentLink(component: c) }
      }
    }
    .searchable(text: $query, prompt: "부품 이름 · 설명")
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
    NavigationLink(value: Route.component(component.name)) {
      VStack(alignment: .leading, spacing: TenseigoSpace.s1) {
        HStack(spacing: TenseigoSpace.s2) {
          Text(component.name).tenseigoText(ts.type.body).foregroundStyle(ts.colors.text)
          Spacer(minLength: TenseigoSpace.s2)
          StatusLabel(component: component)
        }
        Text(component.summary).tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted).lineLimit(2)
      }
    }
    .listRowBackground(ts.colors.surface)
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
