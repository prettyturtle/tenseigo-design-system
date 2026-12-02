import SwiftUI
import TenseigoUI

/// SeasonParticles — 네 계절, 빽빽함 셋. 동작 줄이기면 그리지 않는다
struct SeasonParticlesPage: View {
  @Environment(\.tenseigo) private var ts

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "계절", note: "봄 꽃잎 · 여름 반딧불 · 가을 단풍 · 겨울 눈입니다. 누름을 가로막지 않고 읽어 주지 않습니다. 동작 줄이기를 켜면 그리지 않습니다.") {
        ForEach(TenseigoSeason.allCases, id: \.self) { season in
          stage(season: season, density: .normal)
        }
      }
      CatalogSection(title: "빽빽함", note: "칸 넓이에 비례해 조각 수가 정해집니다.") {
        ForEach(TSeasonParticles.Density.allCases, id: \.self) { density in
          stage(season: nil, density: density)
        }
      }
    }
  }

  private func stage(season: TenseigoSeason?, density: TSeasonParticles.Density) -> some View {
    ZStack(alignment: .topLeading) {
      ts.colors.surface
      TokenLabel(name: season.map { "\($0)" } ?? "\(density)")
        .padding(TenseigoSpace.s3)
      TSeasonParticles(season: season, density: density)
    }
    .frame(height: TenseigoSpace.s16 * 3)
    .clipShape(RoundedRectangle(cornerRadius: TenseigoRadius.lg))
  }
}
