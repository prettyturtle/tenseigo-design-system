import SwiftUI
import TenseigoUI

/// 트리 — 펼치기 · 고르기, 세 갈래 체크 상자, 비활성, 줄 끝 글자
struct TreePage: View {
  @Environment(\.tenseigo) private var ts
  @State private var expanded: Set<String> = ["middle"]
  @State private var selected: String?
  @State private var checkExpanded: Set<String> = ["middle", "m1"]
  @State private var checked: Set<String> = ["s1"]

  private let curriculum = [
    TTreeNode(id: "kinder", label: "유치원", children: [TTreeNode(id: "k1", label: "유치원 1학기", trailing: "3")]),
    TTreeNode(id: "middle", label: "중학교", children: [
      TTreeNode(id: "m1", label: "1학기", children: [
        TTreeNode(id: "s1", label: "初めての登校", language: .ja),
        TTreeNode(id: "s2", label: "部活見学", language: .ja),
        TTreeNode(id: "s3", label: "文化祭 (준비 중)", disabled: true, language: .ja),
      ]),
      TTreeNode(id: "m2", label: "2학기", trailing: "0"),
    ]),
  ]

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "펼치기 · 고르기", note: "화살표를 누르면 펼치고 접습니다. 줄을 누르면 그 줄을 고릅니다(옅은 포인트 바탕 + 굵은 글자). 비활성 줄은 고를 수 없습니다.") {
        TTree("교육 과정", nodes: curriculum, expanded: $expanded, selection: $selected)
        Text("고른 줄: \(selected ?? "없음")").tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted)
      }
      CatalogSection(title: "체크 상자", note: "체크는 잎만 들고, 부모는 잎이 다 켜지면 켜짐 · 일부면 ― 입니다. 부모를 누르면 아래 잎을 다 켜거나 다 끕니다. 체크가 바뀌면 선택 진동이 울립니다.") {
        TTree("배포할 장면", nodes: curriculum, expanded: $checkExpanded, checked: $checked)
        Text("체크한 잎: \(checked.sorted().joined(separator: ", "))").tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted)
      }
    }
  }
}
