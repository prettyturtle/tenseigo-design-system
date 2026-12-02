import SwiftUI
import TenseigoUI

/// 길게 누름 메뉴 — 같은 행동을 늘 보이는 메뉴 버튼에도 둔다
struct ContextMenuPage: View {
  @Environment(\.tenseigo) private var ts
  @State private var last = ""

  private var items: [TMenuEntry] {
    [
      .item(value: "copy", label: "대사 복사", icon: .copy),
      .item(value: "replay", label: "다시 듣기", icon: .volume2),
      .separator,
      .item(value: "report", label: "잘못된 번역 알리기", icon: .flag, danger: true),
    ]
  }

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "대사 카드", note: "카드를 길게 누르면 메뉴가 열립니다. 지름길일 뿐이라 같은 행동을 오른쪽 더 보기 버튼으로도 할 수 있습니다.") {
        TCard(title: "お疲れさまです", description: "다이치 선배 · 수고하셨습니다") {
          HStack {
            Spacer(minLength: 0)
            TMenu(label: "대사 메뉴", items: items, onSelect: { last = $0 }) { toggle in
              TIconButton("더 보기", icon: .ellipsis, size: .sm, action: toggle)
            }
          }
        }
        .tContextMenu(label: "대사 메뉴", items: items, onSelect: { last = $0 })
        Text(last.isEmpty ? "아직 고르지 않았습니다." : "고른 항목: \(last)").tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted)
      }
    }
  }
}
