import SwiftUI
import TenseigoUI

/// ThemeToggle — 앱 설정의 밝기를 바꾸는 버튼. 이 페이지 안에서만 밝기를 바꿔 보인다
struct ThemeTogglePage: View {
  @Environment(\.tenseigo) private var ts
  @State private var dark = false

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
