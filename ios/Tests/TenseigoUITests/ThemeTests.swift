import SwiftUI
import Testing
@testable import TenseigoUI

@Suite struct Theme {
  @Test func defaultsAreLightSpringApp() {
    let ts = EnvironmentValues().tenseigo
    #expect(ts.theme == .light && ts.season == .spring && ts.density == .app && !ts.reduceMotion && ts.language == .ko)
  }

  @Test func seasonFollowsMonthLikeWeb() {
    let byMonth = (1...12).map { TenseigoSeason.of(month: $0) }
    #expect(byMonth == [.winter, .winter, .spring, .spring, .spring, .summer, .summer, .summer, .autumn, .autumn, .autumn, .winter])
  }

  @Test func languageFromLocale() {
    #expect(TenseigoLanguage(locale: Locale(identifier: "ja_JP")) == .ja)
    #expect(TenseigoLanguage(locale: Locale(identifier: "ko_KR")) == .ko)
    #expect(TenseigoLanguage(locale: Locale(identifier: "en_US")) == .ko)
  }

  @Test func unpinnedValuesFollowTheDevice() {
    let ts = TenseigoEnvironment.resolve(TenseigoPins(), scheme: .dark, month: 10, systemReduceMotion: true, locale: Locale(identifier: "ja_JP"))
    #expect(ts.theme == .dark && ts.season == .autumn && ts.density == .app && ts.reduceMotion && ts.language == .ja)
  }

  @Test func pinnedValuesWinOverTheDevice() {
    let pins = TenseigoPins(theme: .light, season: .winter, density: .admin, reduceMotion: false, language: .ko)
    let ts = TenseigoEnvironment.resolve(pins, scheme: .dark, month: 7, systemReduceMotion: true, locale: Locale(identifier: "ja_JP"))
    #expect(ts.theme == .light && ts.season == .winter && ts.density == .admin && !ts.reduceMotion && ts.language == .ko)
  }

  @Test func monthIsGregorianWhateverTheDeviceCalendar() {
    // 2026-12-01 09:00 서울 — 이슬람력 · 히브리력 · 음력으로는 다른 달이지만 계절은 양력 12월(겨울)
    let date = Date(timeIntervalSince1970: 1_796_083_200)
    let seoul = TimeZone(identifier: "Asia/Seoul")!
    #expect(TenseigoEnvironment.gregorianMonth(date, in: seoul) == 12)
    // 같은 순간이라도 시간대에 따라 달이 갈린다(로스앤젤레스는 아직 11월 30일)
    #expect(TenseigoEnvironment.gregorianMonth(date, in: TimeZone(identifier: "America/Los_Angeles")!) == 11)
  }

  @Test func equalityComparesEveryMode() {
    let base = TenseigoEnvironment()
    #expect(base == TenseigoEnvironment())
    // 모드가 하나만 달라도 다르다 — 모드를 더하면서 == 를 고치지 않으면 화면이 다시 그려지지 않는다
    for other in [
      TenseigoEnvironment(theme: .dark), TenseigoEnvironment(season: .autumn), TenseigoEnvironment(density: .admin),
      TenseigoEnvironment(reduceMotion: true), TenseigoEnvironment(language: .ja),
    ] { #expect(base != other) }
  }

  @Test func innerPinsOverrideOnlyWhatTheySet() {
    let outer = TenseigoPins(theme: .dark, season: .spring, density: .site)
    let merged = outer.overridden(by: TenseigoPins(season: .autumn))
    #expect(merged == TenseigoPins(theme: .dark, season: .autumn, density: .site))
  }

  @Test func tokensAreResolvedForTheMode() {
    let ts = TenseigoEnvironment(theme: .dark, season: .autumn, density: .admin)
    let expected = TenseigoColors.resolve(.dark, .autumn, .admin)
    #expect(ts.colors.accent == expected.accent && ts.colors.text == expected.text)
    #expect(ts.type.body.size == TenseigoTypeScale.resolve(.admin).body.size)
    #expect(ts.elevation.count == 3)
  }

  /// 실제 화면 트리에서 — 바깥에서 정한 어둡게가 안쪽 `.tenseigo(season:)` 에서도 유지되고 시스템 밝기도 맞춰진다
  @MainActor @Test func modifierPassesModesDownTheTree() {
    let probe = Probe()
    let view = ProbeView(probe: probe)
      .tenseigo(season: .autumn)
      .tenseigo(theme: .dark, season: .spring, density: .site)
    _ = ImageRenderer(content: view).uiImage
    #expect(probe.ts?.theme == .dark)
    #expect(probe.ts?.season == .autumn)
    #expect(probe.ts?.density == .site)
    #expect(probe.scheme == .dark)
  }

  /// 아무것도 정하지 않으면 수식어를 거쳐서도 기기 밝기를 따르고, 안쪽에서 밝기만 정하면 그 영역만 바뀐다
  @MainActor @Test func modifierFollowsDeviceWhenUnpinned() {
    let follows = Probe()
    _ = ImageRenderer(content: ProbeView(probe: follows).tenseigo().environment(\.colorScheme, .dark)).uiImage
    #expect(follows.ts?.theme == .dark)

    let inner = Probe()
    _ = ImageRenderer(content: ProbeView(probe: inner).tenseigo(theme: .light).tenseigo(theme: .dark, season: .winter)).uiImage
    #expect(inner.ts?.theme == .light && inner.ts?.season == .winter && inner.scheme == .light)
  }
}

@Suite struct WindowColorScheme {
  /// 창 밝기(preferredColorScheme)는 맨 바깥 .tenseigo 가 밝기를 정했을 때만 걸고, 앱이 건 값은 지우지 않는다
  @MainActor @Test func outermostPinsOnlyWhenThemeIsSet() {
    #expect(windowScheme(Color.clear.preferredColorScheme(.dark).tenseigo()) == .dark)
    #expect(windowScheme(Color.clear.tenseigo(theme: .dark)) == .dark)
    #expect(windowScheme(Color.clear.tenseigo(theme: .dark).tenseigo()) == nil)
    #expect(windowScheme(Color.clear.tenseigo()) == nil)
  }

  @MainActor private func windowScheme(_ view: some View) -> ColorScheme? {
    let box = SchemeBox()
    _ = ImageRenderer(content: view.overlayPreferenceValue(PreferredColorSchemeKey.self) { value in
      box.value = value
      return Color.clear
    }).uiImage
    return box.value
  }
}

@MainActor private final class SchemeBox {
  var value: ColorScheme?
}

@MainActor private final class Probe {
  var ts: TenseigoEnvironment?
  var scheme: ColorScheme?
}

private struct ProbeView: View {
  let probe: Probe
  @Environment(\.tenseigo) private var ts
  @Environment(\.colorScheme) private var scheme

  var body: some View {
    probe.ts = ts
    probe.scheme = scheme
    return Color.clear.frame(width: 1, height: 1)
  }
}
