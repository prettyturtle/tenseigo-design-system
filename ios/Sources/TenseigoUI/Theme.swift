import SwiftUI
import UIKit

/// 화면 언어 — 부품의 기본 문구가 이 언어로 나온다(내장은 한국어 · 일본어).
public enum TenseigoLanguage: String, CaseIterable, Sendable {
  case ko, ja

  /// 앱이 실행 중인 언어에서 고른다 — 일본어면 ja, 그 밖은 ko(쓰는 앱에 일본어 현지화가 없으면 일본어 기기에서도 ko).
  public init(locale: Locale) {
    self = locale.language.languageCode == .japanese ? .ja : .ko
  }
}

extension TenseigoSeason {
  /// 양력 3–5월 봄, 6–8월 여름, 9–11월 가을, 12–2월 겨울 — 웹 `seasonOfMonth` 와 같다(web/ui/test/libHelpers.test.ts 가 대조).
  public static func of(month: Int) -> TenseigoSeason {
    switch month {
    case 3...5: .spring
    case 6...8: .summer
    case 9...11: .autumn
    default: .winter
    }
  }
}

/// 화면 코드가 읽는 모드와, 그 모드로 풀린 토큰. `@Environment(\.tenseigo) private var ts` 로 읽는다.
public struct TenseigoEnvironment: Sendable, Equatable {
  public let theme: TenseigoTheme
  public let season: TenseigoSeason
  public let density: TenseigoDensity
  /// 앱 설정이나 기기의 「동작 줄이기」. 켜지면 이동 · 확대 대신 투명도만 바꾼다.
  public let reduceMotion: Bool
  public let language: TenseigoLanguage
  public let colors: TenseigoColors
  public let type: TenseigoTypeScale
  public let springs: TenseigoSprings
  /// 그림자 1 · 2 · 3 단계 — 번호는 단계보다 하나 작다(shadow-1 = elevation[0]).
  public let elevation: [TenseigoElevation]

  /// 토큰 확인 · 미리보기 · 테스트용. 화면 트리의 모드는 `.tenseigo(...)` 로 정한다 — `.environment(\.tenseigo, …)` 로 직접 넣으면 안쪽 `.tenseigo(...)` 가 그 값을 무시한다.
  public init(
    theme: TenseigoTheme = .light,
    season: TenseigoSeason = .spring,
    density: TenseigoDensity = .app,
    reduceMotion: Bool = false,
    language: TenseigoLanguage = .ko
  ) {
    self.theme = theme
    self.season = season
    self.density = density
    self.reduceMotion = reduceMotion
    self.language = language
    // 화면이 그려질 때마다 풀지 않게 모드가 정해질 때 한 번 풀어 둔다
    colors = TenseigoColors.resolve(theme, season, density)
    type = TenseigoTypeScale.resolve(density)
    springs = TenseigoSprings.resolve(density)
    elevation = TenseigoElevation.levels(theme)
  }

  /// 부품의 기본 문구 — 화면 언어의 내장 사전(언어마다 하나를 두고 가리키기만 한다)
  public var messages: TenseigoMessages { .builtin(language) }

  /// 풀린 토큰은 모드에서 정해지므로 모드만 비교한다 — 같은 모드로 다시 풀려도 읽는 화면이 다시 그려지지 않게
  public static func == (a: TenseigoEnvironment, b: TenseigoEnvironment) -> Bool {
    a.theme == b.theme && a.season == b.season && a.density == b.density && a.reduceMotion == b.reduceMotion && a.language == b.language
  }
}

/// `.tenseigo(...)` 로 직접 정한 값. 정하지 않은 칸(nil)은 바깥 `.tenseigo(...)` 를, 그것도 없으면 기기를 따른다.
struct TenseigoPins: Sendable, Equatable {
  var theme: TenseigoTheme?
  var season: TenseigoSeason?
  var density: TenseigoDensity?
  var reduceMotion: Bool?
  var language: TenseigoLanguage?

  /// 안쪽에서 정한 칸이 바깥 것을 덮는다
  func overridden(by inner: TenseigoPins) -> TenseigoPins {
    TenseigoPins(
      theme: inner.theme ?? theme,
      season: inner.season ?? season,
      density: inner.density ?? density,
      reduceMotion: inner.reduceMotion ?? reduceMotion,
      language: inner.language ?? language
    )
  }
}

extension TenseigoEnvironment {
  /// 정한 값과 기기 설정으로 모드를 푼다. 화면 수식어와 테스트가 같은 규칙을 쓰게 따로 둔다.
  static func resolve(_ pins: TenseigoPins, scheme: ColorScheme, month: Int, systemReduceMotion: Bool, locale: Locale) -> TenseigoEnvironment {
    TenseigoEnvironment(
      theme: pins.theme ?? (scheme == .dark ? .dark : .light),
      season: pins.season ?? .of(month: month),
      density: pins.density ?? .app,
      reduceMotion: pins.reduceMotion ?? systemReduceMotion,
      language: pins.language ?? TenseigoLanguage(locale: locale)
    )
  }
}

extension TenseigoEnvironment {
  /// 기기 달력이 음력 · 이슬람력이어도 계절은 웹처럼 양력 달로 — 시간대만 기기를 따른다
  static func gregorianMonth(_ date: Date, in timeZone: TimeZone) -> Int {
    var calendar = Calendar(identifier: .gregorian)
    calendar.timeZone = timeZone
    return calendar.component(.month, from: date)
  }
}

extension EnvironmentValues {
  /// 모드에 맞춰 풀린 토큰. 앱 맨 위의 `.tenseigo()` 가 정한다 — 없으면 밝게 · 봄 · 앱.
  @Entry public var tenseigo = TenseigoEnvironment()
  /// nil 이면 바깥에 `.tenseigo(...)` 가 없다 — 맨 바깥만 창(상태 표시줄 · 알림창)의 밝기를 정한다
  @Entry var tenseigoPins: TenseigoPins? = nil
  /// 바깥 `.tenseigo` 가 정한 바깥 누름 키보드 내림 — 안쪽은 인자를 안 주면 이 값을 따른다
  @Entry var tenseigoDismissesKeyboard: Bool? = nil
}

extension View {
  /// 앱 맨 위(또는 모드를 바꿀 영역)에서 모드를 정한다.
  /// 정하지 않은 값은 바깥 `.tenseigo(...)` 를, 그것도 없으면 기기를 따른다 — 밝기는 기기의 다크 모드,
  /// 계절은 오늘이 속한 달, 동작 줄이기 · 언어는 기기 설정, 화면 종류는 앱(`.app`).
  /// `reduceMotion` 은 사용자가 앱 안에서 직접 고른 값을 저장했을 때만 넘긴다 — `false` 로 고정하면 기기의 동작 줄이기가 꺼진다.
  /// 시트처럼 따로 뜨는 화면의 바탕까지 밝기를 맞추려면 그 내용에 `.preferredColorScheme` 을 직접 건다(창 밝기는 맨 바깥 `.tenseigo` 만 정한다).
  /// 안쪽 시스템 부품(Toggle · ProgressView · 글 속 링크 등)의 tint 를 accentStrong 으로 바꾼다 — 앱 색을 쓰려면 그 부품 쪽(안쪽)에서 `.tint(...)` 를 건다.
  /// `dismissesKeyboardOnTapOutside` — 입력 중 입력칸 밖을 누르면 초점을 빼고 키보드를 내린다(iOS, 기본 켜짐). 맨 바깥 `.tenseigo` 가 창 전체를 정하고, 안쪽은 값을 주지 않으면 바깥 값을 따르며 `false` 를 주면 그 영역만 눌러도 키보드가 그대로다.
  /// 눌러도 키보드를 남길 영역은 `.tenseigoKeepsKeyboard()` 로 표시한다(부품의 보기 단추 · 지우기 · 제안 목록은 이미 표시되어 있다)
  public func tenseigo(
    theme: TenseigoTheme? = nil,
    season: TenseigoSeason? = nil,
    density: TenseigoDensity? = nil,
    reduceMotion: Bool? = nil,
    language: TenseigoLanguage? = nil,
    dismissesKeyboardOnTapOutside: Bool? = nil
  ) -> some View {
    modifier(TenseigoRoot(pins: TenseigoPins(theme: theme, season: season, density: density, reduceMotion: reduceMotion, language: language), dismissesKeyboard: dismissesKeyboardOnTapOutside))
  }
}

private struct TenseigoRoot: ViewModifier {
  let pins: TenseigoPins
  let dismissesKeyboard: Bool?
  @Environment(\.tenseigoPins) private var outer
  @Environment(\.tenseigoDismissesKeyboard) private var outerDismissesKeyboard
  @Environment(\.colorScheme) private var scheme
  @Environment(\.accessibilityReduceMotion) private var systemReduceMotion
  @Environment(\.locale) private var locale
  @Environment(\.timeZone) private var timeZone
  /// 날짜가 바뀌면(자정 · 시간대 변경 · 앱이 다시 열림) 다시 읽어 계절이 달 경계를 넘게 한다
  @State private var now = Date.now

  func body(content: Content) -> some View {
    let merged = (outer ?? TenseigoPins()).overridden(by: pins)
    let env = TenseigoEnvironment.resolve(merged, scheme: scheme, month: TenseigoEnvironment.gregorianMonth(now, in: timeZone), systemReduceMotion: systemReduceMotion, locale: locale)
    let pinned: ColorScheme? = merged.theme.map { $0 == .dark ? .dark : .light }
    let isOutermost = outer == nil
    let dismiss = KeyboardDismissRules.resolved(own: dismissesKeyboard, outer: outerDismissesKeyboard)
    return content
      // 인식기는 창에 하나라 안쪽에서 끄면 그 영역을 유지 구역으로 — 그 안을 눌러도 키보드가 그대로
      .tenseigoKeepsKeyboard(!isOutermost && !dismiss)
      .environment(\.tenseigoPins, merged)
      .environment(\.tenseigoDismissesKeyboard, dismiss)
      .environment(\.tenseigo, env)
      // 밝기를 정했으면 그 아래 시스템 부품(목록 · 시트 · 입력칸)도 같은 밝기로 — 정하지 않았으면 기기 그대로
      .environment(\.colorScheme, pinned ?? scheme)
      // 글 속 링크(Text 의 Markdown · TLink 보간)와 시스템 부품의 강조색을 웹 링크 색(accentStrong)으로 — 계절 따라 바뀐다
      .tint(env.colors.accentStrong)
      .onReceive(NotificationCenter.default.publisher(for: UIApplication.significantTimeChangeNotification)) { _ in now = .now }
      // 창 단위(상태 표시줄 · 알림창) 밝기는 맨 바깥에서, 밝기를 정했을 때만 — 안쪽에서 걸면 창 전체가 뒤집히고,
      // 정하지 않았는데 nil 을 걸면 앱이 안쪽에 건 .preferredColorScheme 을 지운다(바깥 값이 안쪽 값을 대신한다)
      .transformPreference(PreferredColorSchemeKey.self) { value in
        if isOutermost, let pinned { value = pinned }
      }
      #if os(iOS)
      // 바깥 누르면 키보드 내림 — 창에 하나, 맨 바깥에서만
      .background { if isOutermost { KeyboardDismissInstaller(enabled: dismiss).accessibilityHidden(true) } }
      #endif
  }
}
