import SwiftUI
import TenseigoUI

/// 여러 개 고르기 — 태그 · 개수 줄임 · 찾기 · 최대 · 줄 바꿈 · 시트
struct MultiSelectPage: View {
  @State private var status: [String] = ["review"]
  @State private var speakers: [String] = []
  @State private var cast: [String] = ["me", "dai", "sakura"]
  @State private var words: [String] = ["先輩", "後輩", "部活", "挨拶"]
  @State private var missing: [String] = []
  @State private var saved: [String] = ["published"]

  private let statusOptions = [
    TSelectOption(value: "draft", label: "초안"),
    TSelectOption(value: "review", label: "검수 중"),
    TSelectOption(value: "published", label: "배포됨"),
    TSelectOption(value: "failed", label: "실패"),
  ]

  private let people = [
    TSelectOption(value: "me", label: "하루", avatar: "하루"),
    TSelectOption(value: "dai", label: "다이치", avatar: "다이치"),
    TSelectOption(value: "sakura", label: "사쿠라", avatar: "사쿠라"),
    TSelectOption(value: "ken", label: "켄", avatar: "켄"),
  ]

  private var wordOptions: [TSelectOption] {
    ["先輩", "後輩", "部活", "挨拶", "授業", "放課後", "宿題", "友達"].map { TSelectOption(value: $0, label: $0, lang: "ja") }
  }

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "기본", note: "칸을 고를 때마다 ✓ 가 켜지고 꺼지며, 목록은 열린 채입니다. 고른 것은 칸 안의 태그로 보이고 × 로 지웁니다.") {
        TMultiSelect("상태", options: statusOptions, selection: $status, leadingIcon: .filter)
      }
      CatalogSection(title: "찾기 · 최대 3개", note: "글자를 쳐서 목록을 좁힙니다. 셋을 고르면 나머지는 흐려지고 도움말 줄에 알립니다. 둘을 넘으면 「N개 선택됨」으로 줄입니다.") {
        TMultiSelect("말하는 사람", options: people, selection: $speakers, searchable: true, max: 3, placeholder: "이름으로 검색")
      }
      CatalogSection(title: "휴대폰에서는 시트로 · 강조 태그", note: "presentation 을 auto 로 주면 좁은 화면에서 아래 시트로 엽니다.") {
        TMultiSelect("함께 등장하는 인물", options: people, selection: $cast, presentation: .auto, maxTags: 3, tagTone: .accent)
      }
      CatalogSection(title: "줄 바꿈", note: "wrapTags 면 줄이지 않고 칸이 여러 줄로 자랍니다.") {
        TMultiSelect("사용 어휘", options: wordOptions, selection: $words, searchable: true, max: 20, wrapTags: true)
      }
      CatalogSection(title: "오류 · 성공", note: "도움말 줄과 칸 테두리가 상태 색이 됩니다.") {
        TMultiSelect("상태", options: statusOptions, selection: $missing, help: missing.isEmpty ? "하나 이상 골라 주세요" : nil, status: missing.isEmpty ? .error : .default)
        TMultiSelect("상태", options: statusOptions, selection: $saved, help: "저장했어요", status: .success)
      }
      CatalogSection(title: "비활성", note: "태그는 보이고 × 만 없습니다.") {
        TMultiSelect("상태", options: statusOptions, selection: .constant(["draft", "review"]), wrapTags: true).disabled(true)
      }
    }
  }
}
