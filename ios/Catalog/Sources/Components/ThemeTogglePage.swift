import SwiftUI
import TenseigoUI

/// ThemeToggle — 앱 설정의 밝기를 바꾸는 버튼. 이 페이지 안에서만 밝기를 바꿔 보인다
struct ThemeTogglePage: View {
  @Environment(\.tenseigo) private var ts
  @State private var dark = false
  /// 카탈로그 전체의 밝기 — 위 막대의 「밝기」와 같은 값
  @AppStorage(ModeKey.theme) private var mode = ThemeChoice.initial

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "전환", note: "누르면 해가 돌며 사라지고 달이 나타납니다. 앱은 이 값을 .tenseigo(theme:) 에 넘깁니다. 아래 칸이 그 밝기로 바뀝니다.") {
        HStack(spacing: TenseigoSpace.s3) {
          TThemeToggle(isDark: $dark)
          Text(dark ? "다크 모드" : "밝은 화면").tenseigoText(ts.type.body).foregroundStyle(ts.colors.text)
        }
        Preview()
          .tenseigo(theme: dark ? .dark : .light)
          .animation(TenseigoEase.standard(TenseigoDuration.deliberate), value: dark)
      }
      CatalogSection(title: "화면 모드 — 시스템 설정 · 라이트 · 다크", note: "설정 화면의 「화면 모드」는 새 부품 없이 SegmentedControl 로 만듭니다. 시스템 설정은 .tenseigo(theme: nil) — 기기의 다크 모드를 따라갑니다. 테마 버튼은 지금 보이는 밝기를 보여 주고, 누르면 그 반대로 고정합니다. 이 칸은 카탈로그 전체의 밝기를 바꿉니다.") {
        TSegmentedControl("화면 모드", options: [
          TSegmentOption(value: ThemeChoice.device, label: "시스템 설정"),
          TSegmentOption(value: .light, label: "라이트"),
          TSegmentOption(value: .dark, label: "다크"),
        ], value: $mode)
        HStack(spacing: TenseigoSpace.s3) {
          TThemeToggle(isDark: Binding(get: { ts.theme == .dark }, set: { mode = $0 ? .dark : .light }), label: "다크 모드 — 앱 전체")
          Text((ts.theme == .dark ? "다크 모드" : "라이트 모드") + (mode == .device ? " (시스템 설정)" : ""))
            .tenseigoText(ts.type.body).foregroundStyle(ts.colors.text)
        }
      }
      CatalogSection(title: "종류 · 크기", note: "기본은 테두리 버튼, 크기는 sm · md · lg 입니다.") {
        HStack(spacing: TenseigoSpace.s3) {
          ForEach(TIconButton.Variant.allCases, id: \.self) { v in TThemeToggle(isDark: $dark, variant: v) }
        }
        HStack(spacing: TenseigoSpace.s3) {
          ForEach(TIconButton.Size.allCases, id: \.self) { s in TThemeToggle(isDark: $dark, size: s) }
        }
      }
    }
  }

  private struct Preview: View {
    @Environment(\.tenseigo) private var ts
    var body: some View {
      Text("오늘의 장면").tenseigoText(ts.type.headline).foregroundStyle(ts.colors.text)
        .padding(TenseigoSpace.s4)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(ts.colors.surface, in: RoundedRectangle(cornerRadius: TenseigoRadius.lg))
    }
  }
}
