import SwiftUI
import TenseigoUI

/// 찾아 고르기 — 기본 · 묶음 · 시트 · 직접 입력(지울 수 있는 최근 검색어)
struct ComboboxPage: View {
  @Environment(\.tenseigo) private var ts
  @State private var word = ""
  @State private var who = ""
  @State private var query = ""
  @State private var searched = ""
  @State private var recent = ["先輩", "おはよう", "部活"]
  @State private var missing = ""
  @State private var saved = "kouhai"

  private let words = [
    TSelectOption(value: "senpai", label: "선배", prefix: "先輩", keywords: ["せんぱい", "senpai"]),
    TSelectOption(value: "kouhai", label: "후배", prefix: "後輩", keywords: ["こうはい", "kouhai"]),
    TSelectOption(value: "bukatsu", label: "동아리 활동", prefix: "部活", keywords: ["ぶかつ"]),
    TSelectOption(value: "aisatsu", label: "인사", prefix: "挨拶", keywords: ["あいさつ"]),
  ]

  private let people = [
    TSelectOption(value: "me", label: "하루 (주인공)", group: "이 장면 등장인물"),
    TSelectOption(value: "dai", label: "다이치", group: "이 장면 등장인물"),
    TSelectOption(value: "sakura", label: "사쿠라", group: "다른 인물"),
  ]

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "기본", note: "글자를 치면 목록이 좁혀집니다. 일본어 입력기로 조합하는 동안에는 좁히지 않고, 조합이 끝난 글자로 좁힙니다. 읽는 법으로도 찾습니다.") {
        TCombobox("단어 고르기", options: words, value: $word, placeholder: "선배, せんぱい")
      }
      // 칸 아래로 떨어지는 목록이 다음 칸(형제 묶음)에 덮이지 않게 — 위 묶음일수록 앞에 그린다
      .zIndex(3)
      CatalogSection(title: "묶음 · 휴대폰에서는 시트로", note: "presentation 을 auto 로 주면 좁은 화면에서 찾기 칸이 붙은 아래 시트로 엽니다.") {
        TCombobox("인물 찾기", options: people, value: $who, presentation: .auto, placeholder: "이름으로 찾기")
      }
      .zIndex(2)
      CatalogSection(title: "직접 입력 · 최근 검색어", note: "목록에 없는 글자도 값이 됩니다. 최근 검색어는 × 로 지웁니다.") {
        TCombobox(
          "검색",
          hideLabel: true,
          freeText: true,
          options: recent.map { TSelectOption(value: $0, label: $0, group: "최근 검색어", lang: "ja", removable: true) },
          value: $query,
          placeholder: "검색어를 입력해 주세요",
          onSubmit: { searched = $0 },
          onRemoveOption: { v in recent.removeAll { $0 == v } }
        )
        Text(searched.isEmpty ? "아직 찾지 않았습니다." : "찾은 글자: \(searched)").tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted)
      }
      .zIndex(1)
      CatalogSection(title: "상태", note: "오류 · 성공 · 비활성입니다.") {
        TCombobox("단어 고르기", options: words, value: $missing, help: missing.isEmpty ? "단어를 골라 주세요." : nil, status: missing.isEmpty ? .error : .default)
        TCombobox("단어 고르기", options: words, value: $saved, help: "오늘의 단어로 정했어요.", status: .success)
        TCombobox("단어 고르기", options: words, value: .constant("senpai")).disabled(true)
      }
    }
  }
}
