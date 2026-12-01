import SwiftUI
import TenseigoTokens
import TenseigoUI

@main
struct CatalogApp: App {
  var body: some Scene {
    WindowGroup {
      HomeView()
        .tenseigo()
    }
  }
}

/// 첫 화면 — 카탈로그 틀(C2)이 들어오기 전까지 패키지가 연결됐는지 보이는 자리
struct HomeView: View {
  @Environment(\.tenseigo) private var ts

  var body: some View {
    VStack(spacing: TenseigoSpace.s4) {
      TIcon(.palette, size: .lg)
        .foregroundStyle(ts.colors.primary)
      Text("Tenseigo")
        .tenseigoText(ts.type.title)
        .foregroundStyle(ts.colors.text)
    }
    .padding(TenseigoSpace.s6)
    .frame(maxWidth: .infinity, maxHeight: .infinity)
    .background(ts.colors.bg)
  }
}
