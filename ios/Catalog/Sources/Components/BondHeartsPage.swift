import SwiftUI
import TenseigoUI

/// BondHearts — sm · md, 인연 +1(차오름 · 고리 · 성공 진동)
struct BondHeartsPage: View {
  @Environment(\.tenseigo) private var ts
  @State private var bond = 2

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "인연 하트", note: "인연이 깊어지면 새 하트가 안에서부터 차오르고 고리가 한 번 퍼집니다. 빈 하트는 선만 그립니다.") {
        TBondHearts(value: bond)
        TBondHearts(value: bond, size: .sm)
        HStack(spacing: TenseigoSpace.s2) {
          TButton("인연 +1", variant: .secondary, size: .sm) { bond = min(5, bond + 1) }
          TButton("처음으로", variant: .ghost, size: .sm) { bond = 2 }
        }
      }
    }
  }
}
