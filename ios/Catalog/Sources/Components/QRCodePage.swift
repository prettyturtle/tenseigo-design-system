import SwiftUI
import TenseigoUI

/// QRCode — 기본 · 오류 정정 수준 · 크기 · 담을 수 없음
struct QRCodePage: View {
  @Environment(\.tenseigo) private var ts

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "기본", note: "둘레에 빈 칸 4칸을 두고, 어두운 화면에서도 밝은 바탕에 검은 칸으로 그립니다. 화면 읽기 사용자를 위해 같은 주소를 링크로 함께 둡니다.") {
        TQRCode(value: "https://tenseigo.app/download", label: "앱 내려받기 QR 코드")
        TLink("tenseigo.app/download", href: "https://tenseigo.app/download", variant: .standalone, external: true)
      }
      CatalogSection(title: "오류 정정 수준", note: "높을수록 더러워져도 읽히지만 칸이 촘촘합니다.") {
        HStack(spacing: TenseigoSpace.s3) {
          ForEach(TQRCode.Level.allCases, id: \.self) { level in
            VStack(spacing: TenseigoSpace.s1) {
              TQRCode(value: "https://tenseigo.app/scenes/sc-2026-0412", level: level, size: TenseigoSpace.s16 + TenseigoSpace.s4)
              TokenLabel(name: ".\(level.rawValue)")
            }
          }
        }
      }
      CatalogSection(title: "담을 수 없음", note: "수준별 상한보다 길면 같은 크기의 칸에 안내를 보입니다.") {
        TQRCode(value: String(repeating: "가", count: 1000))
      }
    }
  }
}
