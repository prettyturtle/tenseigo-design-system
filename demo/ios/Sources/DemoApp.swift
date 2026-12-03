import SwiftUI
import TenseigoUI

/// 데모 앱 — 맨 위에서 모드(밝기 · 계절 · 화면 종류 · 언어)를 앱 설정대로 정하고(정하지 않은 값은 기기),
/// 처음 켜면 스플래시 → 온보딩 → 로그인 → 탭 화면으로 간다
@main
struct DemoApp: App {
  @State private var store = DemoStore()

  var body: some Scene {
    WindowGroup {
      RootView()
        .environment(store)
        .tToaster()
        .tenseigo(theme: store.settings.theme, season: store.settings.season, density: store.settings.density, language: store.settings.language)
    }
  }
}

/// 스플래시가 끝나면 온보딩(처음 한 번) · 로그인 · 탭 화면으로
struct RootView: View {
  @Environment(\.tenseigo) private var ts
  @Environment(DemoStore.self) private var store
  @AppStorage("demo.onboarded") private var onboarded = false
  @State private var splashDone = false

  var body: some View {
    ZStack {
      ts.colors.bg.ignoresSafeArea()
      if !splashDone {
        SplashScreen { splashDone = true }.transition(.opacity)
      } else if !onboarded {
        OnboardingScreen { onboarded = true }.transition(.opacity)
      } else if !store.signedIn {
        NavigationStack { LoginScreen() }.transition(.opacity)
      } else {
        MainTabs().transition(.opacity)
      }
    }
    .animation(TenseigoEase.standard(TenseigoDuration.base), value: splashDone)
    .animation(TenseigoEase.standard(TenseigoDuration.base), value: onboarded)
    .animation(TenseigoEase.standard(TenseigoDuration.base), value: store.signedIn)
  }
}
