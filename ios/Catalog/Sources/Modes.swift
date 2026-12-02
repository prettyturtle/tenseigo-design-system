import SwiftUI
import TenseigoUI

/// 위 전환 막대가 고르는 값 — 앱을 다시 열어도 남게 @AppStorage 에 이름(rawValue)으로 둔다.
/// 처음 값(initial)을 한 곳에 두어 막대와 앱 맨 위가 같은 값으로 시작하게 한다
protocol ModeChoice: RawRepresentable<String>, CaseIterable, Hashable where AllCases == [Self] {
  var title: String { get }
  static var initial: Self { get }
}

enum ThemeChoice: String, ModeChoice {
  case device, light, dark
  static let initial = ThemeChoice.device
  var title: String {
    switch self {
    case .device: "기기"
    case .light: "밝게"
    case .dark: "어둡게"
    }
  }
  var value: TenseigoTheme? { TenseigoTheme(rawValue: rawValue) }
}

enum SeasonChoice: String, ModeChoice {
  case today, spring, summer, autumn, winter
  static let initial = SeasonChoice.today
  var title: String { value?.title ?? "오늘" }
  var value: TenseigoSeason? { TenseigoSeason(rawValue: rawValue) }
}

enum DensityChoice: String, ModeChoice {
  case app, site, admin
  static let initial = DensityChoice.app
  // 문서 사이트 모드 막대와 같은 이름
  var title: String {
    switch self {
    case .app: "앱"
    case .site: "사이트"
    case .admin: "관리"
    }
  }
  var value: TenseigoDensity {
    switch self {
    case .app: .app
    case .site: .site
    case .admin: .admin
    }
  }
}

enum TextSizeChoice: String, ModeChoice {
  case device, small, large, xxxLarge, accessibility3
  static let initial = TextSizeChoice.device
  var title: String {
    switch self {
    case .device: "기기"
    case .small: "작게"
    case .large: "보통"
    case .xxxLarge: "크게"
    case .accessibility3: "아주 크게"
    }
  }
  /// 기기를 따를 때는 범위 전체 — 시스템 설정을 그대로 둔다
  var range: ClosedRange<DynamicTypeSize> {
    switch self {
    case .device: .xSmall ... .accessibility5
    case .small: .small ... .small
    case .large: .large ... .large
    case .xxxLarge: .xxxLarge ... .xxxLarge
    case .accessibility3: .accessibility3 ... .accessibility3
    }
  }
}

enum MotionChoice: String, ModeChoice {
  case device, reduce, full
  static let initial = MotionChoice.device
  var title: String {
    switch self {
    case .device: "기기"
    case .reduce: "줄이기"
    case .full: "그대로"
    }
  }
  /// 기기를 따를 때는 nil — false 로 고정하면 기기의 동작 줄이기가 꺼진다
  var value: Bool? {
    switch self {
    case .device: nil
    case .reduce: true
    case .full: false
    }
  }
}

enum LanguageChoice: String, ModeChoice {
  case device, ko, ja
  static let initial = LanguageChoice.device
  var title: String {
    switch self {
    case .device: "기기"
    case .ko: "한국어"
    case .ja: "日本語"
    }
  }
  var value: TenseigoLanguage? { TenseigoLanguage(rawValue: rawValue) }
}

/// 저장 이름 — 막대와 앱 맨 위가 같은 값을 읽는다
enum ModeKey {
  static let theme = "mode.theme", season = "mode.season", density = "mode.density"
  static let textSize = "mode.textSize", motion = "mode.motion", language = "mode.language"
}

/// 앱 맨 위 — 고른 모드를 `.tenseigo` 와 글자 크기로 건다
struct ModeRoot<Content: View>: View {
  @AppStorage(ModeKey.theme) private var theme = ThemeChoice.initial
  @AppStorage(ModeKey.season) private var season = SeasonChoice.initial
  @AppStorage(ModeKey.density) private var density = DensityChoice.initial
  @AppStorage(ModeKey.textSize) private var textSize = TextSizeChoice.initial
  @AppStorage(ModeKey.motion) private var motion = MotionChoice.initial
  @AppStorage(ModeKey.language) private var language = LanguageChoice.initial
  @ViewBuilder let content: Content

  var body: some View {
    content
      .dynamicTypeSize(textSize.range)
      .tenseigo(theme: theme.value, season: season.value, density: density.value, reduceMotion: motion.value, language: language.value)
  }
}

/// 위 전환 막대 — 밝기 · 계절 · 화면 종류 · 글자 크기 · 동작 줄이기 · 언어. 어느 화면에서 바꿔도 앱 전체에 바로 걸린다
struct ModeBar: View {
  @Environment(\.tenseigo) private var ts
  @AppStorage(ModeKey.theme) private var theme = ThemeChoice.initial
  @AppStorage(ModeKey.season) private var season = SeasonChoice.initial
  @AppStorage(ModeKey.density) private var density = DensityChoice.initial
  @AppStorage(ModeKey.textSize) private var textSize = TextSizeChoice.initial
  @AppStorage(ModeKey.motion) private var motion = MotionChoice.initial
  @AppStorage(ModeKey.language) private var language = LanguageChoice.initial

  var body: some View {
    ScrollView(.horizontal, showsIndicators: false) {
      HStack(spacing: TenseigoSpace.s2) {
        pill("밝기", $theme)
        pill("계절", $season)
        pill("화면 종류", $density)
        pill("글자 크기", $textSize)
        pill("동작 줄이기", $motion)
        pill("언어", $language)
      }
      .padding(.horizontal, TenseigoSpace.s4)
      .padding(.vertical, TenseigoSpace.s2)
    }
    // 넓은 폭에서는 본문과 같은 열 — 바탕은 칸 전체
    .catalogColumn()
    .background(ts.colors.bg)
  }

  private func pill<C: ModeChoice>(_ name: String, _ value: Binding<C>) -> some View {
    // 모드는 움직임 없이 바꾼다 — 메뉴가 닫히는 움직임에 실려 페이지 전체(색 · 글자 크기 · 배치)가 함께 움직이지 않게
    var plain = Transaction()
    plain.disablesAnimations = true
    let selection = value.transaction(plain)
    return Menu {
      Picker(name, selection: selection) {
        ForEach(C.allCases, id: \.self) { Text($0.title).tag($0) }
      }
    } label: {
      HStack(spacing: TenseigoSpace.s1) {
        Text(name).tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted)
        Text(value.wrappedValue.title).tenseigoText(ts.type.caption).foregroundStyle(ts.colors.text)
        TIcon(.chevronDown, size: .sm).foregroundStyle(ts.colors.textMuted)
      }
      .padding(.horizontal, TenseigoSpace.s3)
      .padding(.vertical, TenseigoSpace.s2)
      .background(ts.colors.surface, in: Capsule())
      .overlay(Capsule().strokeBorder(ts.colors.border))
    }
    // 메뉴 자체의 누르는 영역을 44 까지 — 안쪽 label 에 걸면 Menu 가 넓힌 영역을 받지 않을 수 있다
    .tenseigoHitArea()
    .accessibilityLabel("\(name), \(value.wrappedValue.title)")
  }
}
