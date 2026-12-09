import SwiftUI
import TenseigoUI

/// 데모 앱 — 맨 위에서 모드(화면 모드 · 계절 · 언어)를 앱 설정대로 정하고(정하지 않은 값은 기기),
/// 처음 켜면 스플래시 → 온보딩 → 로그인 → 탭 화면으로 간다
@main
struct DemoApp: App {
  private let launch: DemoLaunch
  @State private var store: DemoStore

  init() {
    let launch = DemoLaunch.current
    launch.prepare()
    self.launch = launch
    _store = State(initialValue: DemoStore(signedIn: launch.start == .home, settings: launch.settings))
  }

  var body: some Scene {
    WindowGroup {
      RootView(skipSplash: launch.start.map { $0 != .fresh } ?? false)
        .environment(store)
        .tToaster()
        .tenseigo(theme: store.settings.theme, season: store.settings.season, density: .app, language: store.settings.language)
    }
  }
}

/// 스플래시가 끝나면 온보딩(처음 한 번) · 로그인 · 탭 화면으로
struct RootView: View {
  @Environment(\.tenseigo) private var ts
  @Environment(DemoStore.self) private var store
  @AppStorage(DemoLaunch.onboardedKey) private var onboarded = false
  @State private var splashDone: Bool

  init(skipSplash: Bool = false) {
    _splashDone = State(initialValue: skipSplash)
  }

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

/// 개발 빌드의 실행 인자 — UI 테스트가 시작 화면과 모드를 고정한다. 출시 빌드에서는 늘 비어 있어 평소처럼 스플래시부터, 모드는 기기를 따른다.
/// `-demo.start fresh|login|home`(처음 켠 상태 · 로그인 화면 · 로그인한 홈) · `-demo.theme light|dark` · `-demo.season spring|…` · `-demo.language ko|ja`
/// `home` 으로 로그인을 건너뛰는 길은 데모 · 테스트 전용이다 — 쓰는 앱에 옮기지 않는다
struct DemoLaunch {
  enum Start: String { case fresh, login, home }

  static let onboardedKey = "demo.onboarded"

  var start: Start?
  var settings = DemoSettings()

  static var current: DemoLaunch {
    #if DEBUG
      let args = UserDefaults.standard
      var launch = DemoLaunch(start: args.string(forKey: "demo.start").flatMap(Start.init(rawValue:)))
      launch.settings.theme = args.string(forKey: "demo.theme").flatMap(TenseigoTheme.init(rawValue:))
      launch.settings.season = args.string(forKey: "demo.season").flatMap(TenseigoSeason.init(rawValue:))
      launch.settings.language = args.string(forKey: "demo.language").flatMap(TenseigoLanguage.init(rawValue:))
      return launch
    #else
      return DemoLaunch()
    #endif
  }

  /// 저장된 온보딩 기록을 시작 화면에 맞춘다 — 실행 인자로 덮지 않고 값을 바꿔 둔다(덮으면 온보딩을 끝내도 기록이 바뀌지 않는다)
  func prepare() {
    switch start {
    case .fresh: UserDefaults.standard.removeObject(forKey: Self.onboardedKey)
    case .login, .home: UserDefaults.standard.set(true, forKey: Self.onboardedKey)
    case nil: break
    }
  }
}
