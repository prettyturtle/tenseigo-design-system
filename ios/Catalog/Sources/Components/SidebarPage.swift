import SwiftUI
import TenseigoUI

/// Sidebar — 묶음 · 개수 · 주의 개수 · 쓸 수 없는 메뉴 · 접힘
struct SidebarPage: View {
  @Environment(\.tenseigo) private var ts
  @State private var value = "scenes"
  @State private var collapsed = false

  private let sections = [
    TSidebarSection(id: "main", items: [TSidebarItem(id: "home", label: "홈", icon: .house)]),
    TSidebarSection(id: "content", label: "콘텐츠", items: [
      TSidebarItem(id: "scenes", label: "장면", icon: .clapperboard, count: 128),
      TSidebarItem(id: "audio", label: "음성", icon: .fileAudio, count: 12),
      TSidebarItem(id: "jobs", label: "작업", icon: .listChecks, count: "실패 2", countTone: .danger),
    ]),
    TSidebarSection(id: "later", label: "운영", badge: "출시 전", items: [
      TSidebarItem(id: "billing", label: "결제", icon: .creditCard, disabled: true, hint: "출시 뒤에 열려요"),
    ]),
  ]

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "옆 메뉴", note: "고른 항목은 옅은 강조 바탕 + 강조 글자입니다. 굵기를 바꾸지 않아 글자 폭이 그대로입니다. 고를 때 선택 진동이 울립니다.") {
        TSidebar(
          sections: sections,
          value: $value,
          collapsed: collapsed,
          // 접힌 64 폭에서만 한 줄로 자른다 — 펼친 막대는 큰 글자에서 줄을 바꿔 이름이 잘리지 않게
          header: { Text("Tenseigo").tenseigoText(ts.type.headline).foregroundStyle(ts.colors.text).lineLimit(collapsed ? 1 : nil) },
          footer: { TButton(collapsed ? "펼치기" : "접기", variant: .ghost, size: .sm, leadingIcon: collapsed ? .panelLeftOpen : .panelLeftClose) {
            // 바깥 틀(모서리 자르기 · 테두리)도 막대 폭과 같은 움직임으로 — 부품 안 움직임만으로는 틀이 먼저 새 폭으로 튄다
            withAnimation(ts.reduceMotion ? nil : TenseigoEase.emphasized(TenseigoDuration.slow)) { collapsed.toggle() }
          } }
        )
        .frame(height: TenseigoBreakpoint.sm * 3 / 4)
        .clipShape(RoundedRectangle(cornerRadius: TenseigoRadius.lg))
        .overlay(RoundedRectangle(cornerRadius: TenseigoRadius.lg).strokeBorder(ts.colors.border, lineWidth: 1))
        Text("지금: \(value)").tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted)
      }
      CatalogSection(title: "접힘", note: "아이콘만 보이는 64 폭 막대입니다. 이름은 읽기용으로 남습니다.") {
        TSidebar(sections: sections, defaultValue: "home", collapsed: true)
          .frame(height: TenseigoBreakpoint.sm / 2)
          .clipShape(RoundedRectangle(cornerRadius: TenseigoRadius.lg))
      }
    }
  }
}
