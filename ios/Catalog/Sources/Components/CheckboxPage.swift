import SwiftUI
import TenseigoUI

/// Checkbox — 꺼짐 · 켜짐 · 일부 · 오류 · 비활성 · 설명, 카드
struct CheckboxPage: View {
  @State private var picked: Set<String> = ["인사"]
  @State private var agreed = false
  private let words = ["인사", "음식", "교통"]

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "모두 고르기", note: "일부만 고르면 위 상자가 ― 로 바뀝니다. 그 상태에서 누르면 모두 켜집니다. 라벨 글자를 눌러도 바뀝니다.") {
        let all = picked.count == words.count
        TCheckbox("모두 고르기", checked: Binding(get: { all }, set: { picked = $0 ? Set(words) : [] }), indeterminate: !all && !picked.isEmpty)
        ForEach(words, id: \.self) { w in
          TCheckbox(w, checked: Binding(get: { picked.contains(w) }, set: { on in if on { picked.insert(w) } else { picked.remove(w) } }))
        }
      }
      CatalogSection(title: "상태", note: "꺼짐 · 켜짐 · 일부 · 오류 · 비활성입니다.") {
        TCheckbox("꺼짐")
        TCheckbox("켜짐", defaultChecked: true)
        TCheckbox("일부", indeterminate: true)
        TCheckbox("오류 — 꼭 골라야 해요", invalid: true)
        TCheckbox("비활성", disabled: true)
        TCheckbox("켜진 채 비활성", defaultChecked: true, disabled: true)
      }
      CatalogSection(title: "설명", note: "라벨 아래 한 줄 설명은 라벨 다음에 읽습니다. 글자가 커져도 상자는 첫 줄 가운데에 있습니다.") {
        TCheckbox("알림 받기", checked: $agreed, description: "새 레슨이 열리면 알려 드려요")
      }
      CatalogSection(title: "카드", note: "카드 전체가 누르는 곳입니다. 고르면 옅은 강조 바탕과 고리가 생깁니다.") {
        TCheckbox("선물 포장", description: "받는 분께 가격이 보이지 않아요", variant: .card)
        TCheckbox("선물 포장", defaultChecked: true, description: "받는 분께 가격이 보이지 않아요", variant: .card)
        TCheckbox("선물 포장 — 오류", description: "꼭 골라야 하면 테두리가 오류 색이 됩니다", invalid: true, variant: .card)
        TCheckbox("선물 포장 — 비활성", description: "흐리게 두고 누를 수 없습니다", disabled: true, variant: .card)
      }
    }
  }
}
