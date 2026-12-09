import SwiftUI
import TenseigoUI

/// 설정 — 알림 스위치 · 화면 모드 · 계절 · 언어. 바꾸면 앱 맨 위 `.tenseigo(...)` 로 바로 반영된다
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
        TSegmentedControl("화면 모드", options: [
          TSegmentOption(value: "auto", label: "시스템 설정"),
          TSegmentOption(value: "light", label: "라이트"),
          TSegmentOption(value: "dark", label: "다크"),
        ], value: Binding(get: { store.settings.theme?.rawValue ?? "auto" }, set: { store.settings.theme = TenseigoTheme(rawValue: $0) }), block: true)
        TSelect("계절", options: [TSelectOption(value: "auto", label: "오늘 날짜에 맞추기")] + TenseigoSeason.allCases.map { TSelectOption(value: $0.rawValue, label: Self.seasonName($0)) },
          value: Binding(get: { store.settings.season?.rawValue ?? "auto" }, set: { store.settings.season = TenseigoSeason(rawValue: $0) }), reserveHelp: false)
        TSelect("언어", options: [
          TSelectOption(value: "auto", label: "시스템 설정"),
          TSelectOption(value: "ko", label: "한국어", lang: "ko"),
          TSelectOption(value: "ja", label: "日本語", lang: "ja"),
        ], value: Binding(get: { store.settings.language?.rawValue ?? "auto" }, set: { store.settings.language = TenseigoLanguage(rawValue: $0) }), help: "「취소」 「닫기」 같은 기본 문구가 이 언어로 바뀌어요.")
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
