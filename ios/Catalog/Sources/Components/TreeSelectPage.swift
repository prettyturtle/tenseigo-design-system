import SwiftUI
import TenseigoUI

/// TreeSelect — 하나 고르기 · 여럿 고르기 · 찾기
struct TreeSelectPage: View {
  @State private var scene = ""
  @State private var ids: [String] = ["s1"]
  @State private var missing = ""

  static let course = [
    TTreeNode(id: "n5", label: "N5", children: [
      TTreeNode(id: "u1", label: "인사", children: [TTreeNode(id: "s1", label: "아침 인사"), TTreeNode(id: "s2", label: "저녁 인사"), TTreeNode(id: "s4", label: "작별 인사", disabled: true)]),
      TTreeNode(id: "u2", label: "학교", children: [TTreeNode(id: "s3", label: "교실"), TTreeNode(id: "s5", label: "동아리")]),
    ]),
    TTreeNode(id: "n4", label: "N4", children: [TTreeNode(id: "u3", label: "편의점", children: [TTreeNode(id: "s6", label: "계산하기")])]),
  ]

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "하나 고르기", note: "칸을 누르면 아래 시트에 나무가 열립니다. 잎을 누르면 고르고 닫힙니다. 찾기 칸은 이름으로 좁히고 맞는 길을 펼칩니다.") {
        TTreeSelect("장면", nodes: Self.course, value: $scene, searchable: true, placeholder: "장면을 선택해 주세요")
      }
      CatalogSection(title: "여럿 고르기", note: "잎을 체크합니다. 부모는 잎에서 계산해 모두 · 일부 · 없음으로 보입니다.") {
        TTreeSelect("복습할 장면", nodes: Self.course, multiple: true, value: $ids, searchable: true)
        TokenLabel(name: "value", value: ids.joined(separator: ", "))
      }
      CatalogSection(title: "오류 · 비활성", note: "꼭 골라야 하면 테두리와 도움말이 오류 색이 됩니다. 꺼진 칸은 흐리게 두고 열리지 않습니다.") {
        TTreeSelect("장면", nodes: Self.course, value: $missing, placeholder: "장면을 선택해 주세요", help: missing.isEmpty ? "장면을 하나 골라 주세요" : nil, status: missing.isEmpty ? .error : .default)
        TTreeSelect("장면", nodes: Self.course, value: .constant("s1")).disabled(true)
      }
    }
  }
}
