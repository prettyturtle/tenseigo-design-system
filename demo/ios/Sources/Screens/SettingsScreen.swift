import SwiftUI
import TenseigoUI

/// 설정 — 알림 스위치 · 화면 밝기 · 계절 · 화면 종류(밀도) · 언어. 바꾸면 앱 맨 위 `.tenseigo(...)` 로 바로 반영된다
struct SettingsScreen: View {
  @Environment(DemoStore.self) private var store
  @Environment(\.dismiss) private var dismiss

  var body: some View {
    @Bindable var store = store
    TAppScreen {
      TTopBar(title: "설정", onBack: { dismiss() })
    } content: {
      VStack(alignment: .leading, spacing: TenseigoSpace.s6) {
        VStack(alignment: .leading, spacing: TenseigoSpace.s4) {
          TSwitch("알림 받기", checked: $store.settings.pushOn, description: "복습 시간 · 새 클래스 소식", block: true)
          TSwitch("복습 알림", checked: $store.settings.reviewReminder, description: "매일 저녁 8시", block: true, disabled: !store.settings.pushOn)
        }
        TSegmentedControl("화면 밝기", options: [
          TSegmentOption(value: "auto", label: "기기 설정"),
          TSegmentOption(value: "light", label: "밝게"),
          TSegmentOption(value: "dark", label: "어둡게"),
        ], value: Binding(get: { store.settings.theme?.rawValue ?? "auto" }, set: { store.settings.theme = TenseigoTheme(rawValue: $0) }), block: true)
        TSelect("계절", options: [TSelectOption(value: "auto", label: "오늘 날짜에 맞추기")] + TenseigoSeason.allCases.map { TSelectOption(value: $0.rawValue, label: Self.seasonName($0)) },
          value: Binding(get: { store.settings.season?.rawValue ?? "auto" }, set: { store.settings.season = TenseigoSeason(rawValue: $0) }), reserveHelp: false)
        TSegmentedControl("화면 종류", options: [
          TSegmentOption(value: TenseigoDensity.app.rawValue, label: "앱"),
          TSegmentOption(value: TenseigoDensity.site.rawValue, label: "사이트"),
          TSegmentOption(value: TenseigoDensity.admin.rawValue, label: "관리 화면"),
        ], value: Binding(get: { store.settings.density.rawValue }, set: { store.settings.density = TenseigoDensity(rawValue: $0) ?? .app }), block: true)
        TSelect("언어", options: [
          TSelectOption(value: "auto", label: "기기 설정"),
          TSelectOption(value: "ko", label: "한국어", lang: "ko"),
          TSelectOption(value: "ja", label: "日本語", lang: "ja"),
        ], value: Binding(get: { store.settings.language?.rawValue ?? "auto" }, set: { store.settings.language = TenseigoLanguage(rawValue: $0) }), help: "부품의 기본 문구(취소 · 닫기 …)가 이 언어로 바뀌어요.")
      }
    }
  }

  static func seasonName(_ s: TenseigoSeason) -> String {
    switch s {
    case .spring: "봄"
    case .summer: "여름"
    case .autumn: "가을"
    case .winter: "겨울"
    }
  }
}
