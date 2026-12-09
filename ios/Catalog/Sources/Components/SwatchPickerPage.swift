import SwiftUI
import TenseigoUI

/// SwatchPicker — 색 칸 고르기 · 꺼진 칸 · 비활성
struct SwatchPickerPage: View {
  @Environment(\.tenseigo) private var ts
  @State private var tone = "accent"

  private var options: [TSwatchPicker.Option] {
    [
      .init(value: "accent", label: "계절색", color: ts.colors.accent),
      .init(value: "strong", label: "진한 계절색", color: ts.colors.accentStrong),
      .init(value: "success", label: "초록", color: ts.colors.success),
      .init(value: "warning", label: "노랑", color: ts.colors.warning),
      .init(value: "danger", label: "빨강", color: ts.colors.danger),
      .init(value: "ink", label: "먹색", color: ts.colors.text, disabled: true),
    ]
  }

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "색 고르기", note: "칸 색은 자료에서 옵니다(여기서는 토큰 색). 고른 칸은 한 겹 띄운 고리로 보이고, 화면 읽기는 색 이름을 읽습니다. 먹색은 고를 수 없습니다.") {
        TSwatchPicker(label: "이름표 색", options: options, selection: $tone)
        TokenLabel(name: "selection", value: tone)
      }
      CatalogSection(title: "비활성", note: "묶음 전체를 끌 수 있습니다.") {
        TSwatchPicker(label: "이름표 색", options: options, selection: .constant("success")).disabled(true)
      }
    }
  }
}
