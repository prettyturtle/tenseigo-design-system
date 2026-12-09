import SwiftUI
import TenseigoUI

/// 아이패드 · 맥 — 시스템 사이드바, 늘 세 칸.
/// 왼쪽: 찾기 칸 · 기초 주제 · 부품 분류, 가운데: 기초를 고르면 기초 주제 목록 · 분류를 고르면 그 분류의 부품 · 찾는 중이면 찾은 부품, 오른쪽: 페이지(모드 막대 포함).
/// 고름 표시 · 바탕은 시스템이 그린다 — 줄 바탕을 칠하지 않는다
struct CatalogSplitView: View {
  enum Pick: Hashable {
    case foundation(FoundationTopic)
    case category(String)
  }

  /// 고른 것 — 한 군데에 둔다. 사이드바(pick)가 바뀌면 가운데 칸의 부품 고름을 비운다
  struct Selection: Equatable {
    var pick: Pick?
    var component: String?

    /// 오른쪽 칸에 띄울 페이지 — 부품을 골랐으면 그 부품, 아니면 고른 기초 주제
    var page: Route? {
      if let component { return .component(component) }
      if case .foundation(let f) = pick { return .foundation(f) }
      return nil
    }
  }

  /// 실험 화면 — 나눈 칸 밖, 화면 전체로
  struct Lab: Identifiable {
    let id: String
  }

  @Environment(\.tenseigo) private var ts
  @State private var selection = Selection()
  @State private var query = ""
  @State private var columns = NavigationSplitViewVisibility.all
  @State private var lab: Lab?
  /// 실행 인자는 한 번만 — 화면 전체 덮개가 닫힐 때 onAppear 가 다시 불려 실험이 또 열리지 않게
  @State private var launched = false
  private let index = CatalogIndex.shared

  var body: some View {
    NavigationSplitView(columnVisibility: $columns) { sidebar } content: { middle } detail: { detail }
      .onAppear(perform: openLaunchRoute)
      .fullScreenCover(item: $lab) { LabCover(name: $0.id) }
  }

  /// 사이드바 고름 — 값이 바뀔 때만 부품 고름 · 찾기를 비운다
  private var pick: Binding<Pick?> {
    Binding(get: { selection.pick }, set: { now in
      guard now != selection.pick else { return }
      selection = Selection(pick: now, component: nil)
      query = ""
    })
  }

  private var sidebar: some View {
    List(selection: pick) {
      Section {
        ForEach(FoundationTopic.allCases) { f in
          CatalogRow(title: f.title, icon: f.icon).tag(Pick.foundation(f))
        }
      } header: { SectionTitle("기초") }
      Section {
        if let error = index.loadError {
          Text(error).tenseigoText(ts.type.body).foregroundStyle(ts.colors.danger)
        }
        ForEach(index.categories) { c in
          CategoryRow(category: c).tag(Pick.category(c.id)).accessibilityValue(CategoryRow.spoken(c))
        }
      } header: { SectionTitle("부품") }
    }
    .listStyle(.sidebar)
    // 고른 줄 바탕은 tint 로 그려진다 — 앱 tint(primary)는 어둡게에서 흰색이라 글이 사라진다. TSidebar 처럼 accentSoft
    .tint(ts.colors.accentSoft)
    .searchable(text: $query, placement: .sidebar, prompt: "부품 이름 · 설명")
    .navigationTitle("Tenseigo UI")
  }

  @ViewBuilder private var middle: some View {
    if !query.isEmpty {
      FoundColumn(query: query, selection: $selection.component)
    } else {
      switch selection.pick {
      case .foundation:
        FoundationColumn(selection: Binding(
          get: { if case .foundation(let f) = selection.pick { f } else { nil } },
          set: { if let f = $0 { pick.wrappedValue = .foundation(f) } }
        ))
      case .category(let id):
        ComponentColumn(id: id, selection: $selection.component)
      case nil:
        Hint(text: "기초나 분류를 선택해 주세요.")
      }
    }
  }

  private var detail: some View {
    // 페이지 안 이동(화면 쌓기 · 단계 예제)을 위해 칸마다 이동 기록을 둔다 — 페이지가 바뀌면 새 기록
    NavigationStack {
      if let page = selection.page {
        RouteDestination(route: page)
      } else {
        Hint(text: selection.pick == nil && query.isEmpty ? "기초나 분류를 선택해 주세요." : "부품을 선택해 주세요.")
          .catalogPage()
      }
    }
    .id(selection.page)
  }

  /// 개발 빌드의 `-route` — 사이드바 · 가운데 고름이 그 페이지를 가리키게
  private func openLaunchRoute() {
    guard !launched else { return }
    launched = true
    guard let start = Route.launchArgument else { return }
    switch start {
    case .foundation(let f): selection = Selection(pick: .foundation(f))
    case .category(let id): selection = Selection(pick: .category(id))
    case .component(let name):
      // -route 는 catalog.json 에 있는 부품만 받으므로 분류가 늘 있다
      selection = Selection(pick: index.category(containing: name).map { .category($0.id) }, component: name)
    case .lab(let name): lab = Lab(id: name)
    }
  }
}

/// 가운데 칸 — 한 분류의 부품(문서 사이트 옆 메뉴와 같은 묶음 · 순서)
private struct ComponentColumn: View {
  let id: String
  @Binding var selection: String?
  @Environment(\.tenseigo) private var ts

  var body: some View {
    let category = CatalogIndex.shared.category(id)
    List(selection: $selection) {
      ForEach(category?.groups ?? [], id: \.label) { g in
        Section {
          ForEach(g.components) { c in ComponentRow(component: c).tag(c.name) }
        } header: {
          if !g.label.isEmpty { SectionTitle(g.label) }
        }
      }
    }
    .tint(ts.colors.accentSoft)
    .navigationTitle(category?.title ?? id)
  }
}

/// 가운데 칸 — 기초 주제(사이드바와 같은 주제, 고른 주제 표시)
private struct FoundationColumn: View {
  @Binding var selection: FoundationTopic?
  @Environment(\.tenseigo) private var ts

  var body: some View {
    List(selection: $selection) {
      ForEach(FoundationTopic.allCases) { f in
        CatalogRow(title: f.title, icon: f.icon).tag(f)
      }
    }
    .tint(ts.colors.accentSoft)
    .navigationTitle("기초")
  }
}

/// 가운데 칸 — 찾은 부품
private struct FoundColumn: View {
  let query: String
  @Binding var selection: String?
  @Environment(\.tenseigo) private var ts

  var body: some View {
    let found = CatalogIndex.shared.search(query)
    List(selection: $selection) {
      if found.isEmpty { NotFound(query: query) }
      ForEach(found) { c in ComponentRow(component: c).tag(c.name) }
    }
    .tint(ts.colors.accentSoft)
    .navigationTitle("찾은 부품")
  }
}

/// 빈 칸 안내 한 줄
private struct Hint: View {
  let text: String
  @Environment(\.tenseigo) private var ts

  var body: some View {
    Text(text)
      .tenseigoText(ts.type.body)
      .foregroundStyle(ts.colors.textMuted)
      .frame(maxWidth: .infinity, maxHeight: .infinity)
  }
}

/// 실험 화면을 화면 전체로 — 실험은 이동 기록의 둘째 화면이어야 하므로(밀어서 뒤로) 닫기 화면 위에 밀어 넣어 연다
private struct LabCover: View {
  let name: String
  @Environment(\.dismiss) private var dismiss
  @State private var path: [Route]

  init(name: String) {
    self.name = name
    _path = State(initialValue: [.lab(name)])
  }

  var body: some View {
    NavigationStack(path: $path) {
      TButton("실험 닫기", variant: .secondary, size: .sm) { dismiss() }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .catalogPage()
        .navigationDestination(for: Route.self) { RouteDestination(route: $0) }
    }
  }
}
