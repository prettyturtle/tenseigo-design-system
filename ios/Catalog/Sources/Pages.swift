import SwiftUI
import TenseigoUI

/// 기초 페이지 — 내용은 C3 에서 채운다
enum FoundationTopic: String, CaseIterable, Identifiable, Hashable {
  case color, typography, spacing, radius, elevation, motion, icons, seasons
  var id: String { rawValue }

  var title: String {
    switch self {
    case .color: "색"
    case .typography: "글자"
    case .spacing: "간격"
    case .radius: "모서리"
    case .elevation: "그림자"
    case .motion: "움직임"
    case .icons: "아이콘"
    case .seasons: "계절"
    }
  }

  var icon: TIcon.Name {
    switch self {
    case .color: .palette
    case .typography: .type
    case .spacing: .moveHorizontal
    case .radius: .squareRoundCorner
    case .elevation: .layers
    case .motion: .activity
    case .icons: .shapes
    case .seasons: .leaf
    }
  }
}

struct FoundationPage: View {
  let foundation: FoundationTopic

  var body: some View {
    NotReady(title: foundation.title, message: "준비 중입니다.")
  }
}

/// 부품 페이지 — 만든 부품은 ComponentPages 에 등록하고, 아직이면 단계와 계약의 한 줄 설명을 보인다
struct ComponentPage: View {
  let name: String

  var body: some View {
    if let page = ComponentPages.view(for: name) {
      page.navigationTitle(name)
    } else {
      let c = CatalogIndex.shared.component(name)
      NotReady(title: name, message: message(c))
    }
  }

  private func message(_ c: CatalogIndex.Component?) -> String {
    guard let c else { return "목록에 없는 부품입니다." }
    let state =
      if c.isNotApplicable { "앱에서는 쓰지 않습니다 — \(c.note)" }
      // 진행표는 「있음」인데 페이지를 등록하지 않았다 — ios-catalog 테스트도 잡는다
      else if c.isBuilt { "카탈로그 페이지가 아직 없습니다 — Pages.swift 의 ComponentPages 에 더하세요." }
      else { "아직 SwiftUI 로 만들지 않았습니다(\(c.step) 단계)." }
    return "\(c.summary)\n\n\(state)"
  }
}

/// 부품마다 카탈로그 페이지 — D 단계에서 부품을 만들 때 여기에 `case "<이름>":` 한 줄씩 더한다(진행표 「있음」과 ios-catalog 테스트가 대조)
enum ComponentPages {
  @MainActor static func view(for name: String) -> AnyView? {
    switch name {
    default: nil
    }
  }
}

private struct NotReady: View {
  @Environment(\.tenseigo) private var ts
  let title: String
  let message: String

  var body: some View {
    ScrollView {
      Text(message)
        .tenseigoText(ts.type.body)
        .foregroundStyle(ts.colors.textMuted)
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding(TenseigoSpace.s4)
    }
    .navigationTitle(title)
  }
}
