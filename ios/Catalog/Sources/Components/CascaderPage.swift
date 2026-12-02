import SwiftUI
import TenseigoUI

/// Cascader — 단계 고르기 · 찾기 · 중간 단계 고르기
struct CascaderPage: View {
  @State private var path: [String] = []
  @State private var searched: [String] = []
  @State private var range: [String] = []
  private let levels = ["급", "단원", "장면"]

  static let curriculum = [
    TCascaderOption(value: "n5", label: "N5", children: [
      TCascaderOption(value: "n5-1", label: "인사", children: [TCascaderOption(value: "s1", label: "아침 인사"), TCascaderOption(value: "s2", label: "저녁 인사")], keywords: ["greeting"]),
      TCascaderOption(value: "n5-2", label: "학교", children: [TCascaderOption(value: "s3", label: "교실"), TCascaderOption(value: "s4", label: "동아리", disabled: true)]),
    ]),
    TCascaderOption(value: "n4", label: "N4", children: [TCascaderOption(value: "n4-1", label: "편의점", children: [TCascaderOption(value: "s5", label: "계산하기")])]),
  ]

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "단계 고르기", note: "시트에서 한 단계씩 들어가 끝 칸을 고르면 닫힙니다. 단계마다 이름을 읽어 줍니다.") {
        TCascader("장면", options: Self.curriculum, levels: levels, path: $path)
      }
      CatalogSection(title: "찾기", note: "모든 단계를 한 번에 찾습니다. 「greeting」 처럼 숨은 낱말로도 찾습니다.") {
        TCascader("장면", options: Self.curriculum, levels: levels, path: $searched, searchable: true)
      }
      CatalogSection(title: "중간 단계 고르기", note: "changeOnSelect 면 급이나 단원도 고를 수 있습니다.") {
        TCascader("범위", options: Self.curriculum, levels: levels, path: $range, changeOnSelect: true)
        TokenLabel(name: "path", value: range.joined(separator: " / "))
      }
    }
  }
}
