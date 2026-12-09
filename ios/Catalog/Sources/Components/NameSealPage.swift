import SwiftUI
import TenseigoUI

/// 이름 인감 — 1 · 2 · 3 · 4자 배치, 둥근 · 네모 테두리, 다시 찍기
struct NameSealPage: View {
  @Environment(\.tenseigo) private var ts
  @State private var round = 0

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "글자 수에 따라", note: "1자는 가운데, 2·3자는 세로 한 줄, 4자는 오른쪽 줄부터 2×2 로 새깁니다. 공백은 빼고 4자까지입니다. 테두리가 거의 닫힐 즈음 이름이 잉크가 배듯 진해집니다.") {
        HStack(spacing: TenseigoSpace.s3) {
          TNameSeal(name: "桜", size: TenseigoSpace.s16 + TenseigoSpace.s4)
          TNameSeal(name: "山田", size: TenseigoSpace.s16 + TenseigoSpace.s4, delay: TenseigoDuration.slow * 1000)
          TNameSeal(name: "さくら", size: TenseigoSpace.s16 + TenseigoSpace.s4, delay: TenseigoDuration.slow * 2000)
          TNameSeal(name: "山田太郎", size: TenseigoSpace.s16 + TenseigoSpace.s4, delay: TenseigoDuration.slow * 3000)
        }
        .id(round)
        TButton("다시 찍기", variant: .secondary, size: .sm, leadingIcon: TIcon(.rotateCcw)) { round += 1 }
      }
      CatalogSection(title: "네모 테두리 · 색", note: "shape 로 둥근 · 네모 테두리를 고르고, tone 으로 색을 바꿉니다.") {
        HStack(spacing: TenseigoSpace.s4) {
          TNameSeal(name: "山田太郎", shape: .square, size: TenseigoSpace.s16 * 2, animate: false)
          TNameSeal(name: "はると", tone: .winter, animate: false)
        }
      }
    }
  }
}
